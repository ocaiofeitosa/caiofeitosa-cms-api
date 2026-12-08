import { type FastifyReply, type FastifyRequest } from "fastify";
import bcrypt from "bcrypt";
import { prisma } from "../../lib/prisma.js";
import { Prisma } from "../../generated/prisma/client.js";
import { CreateUserSchema, LoginUserSchema } from "./user.schema.js";
import { env } from "../../env.js";

const SALT_ROUNDS = 10;

// REGISTER USER ROUTE //
export async function createUser(req: FastifyRequest, res: FastifyReply) {
  const userParse = CreateUserSchema.safeParse(req.body);
  if (!userParse.success)
    return res.status(400).send({
      error: userParse.error.issues,
    });
  const existingUser = await prisma.user.findUnique({
    where: {
      email: userParse.data.email,
    },
  });
  if (existingUser) {
    return res
      .status(409)
      .send({ error: "Já existe um usuário com esse e-mail" });
  }
  try {
    const hash = await bcrypt.hash(userParse.data.password, SALT_ROUNDS);
    const user = await prisma.user.create({
      data: {
        name: userParse.data.name,
        email: userParse.data.email,
        passwordHash: hash,
      },
      select: { id: true, name: true, email: true },
    });
    return res.status(201).send(user);
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return res
        .status(409)
        .send({ error: "Já existe um usuário com esse e-mail" });
    }
    req.log.error(error);
    return res
      .status(500)
      .send({ error: "Ocorreu um erro interno ao criar o usuário" });
  }
}

// USER LOGIN ROUTE //
export async function userLogin(req: FastifyRequest, res: FastifyReply) {
  const parseLogin = LoginUserSchema.safeParse(req.body);
  if (!parseLogin.success)
    return res.status(400).send({
      error: parseLogin.error.issues,
    });

  const user = await prisma.user.findUnique({
    where: {
      email: parseLogin.data.email,
    },
  });
  if (!user) {
    return res.status(401).send({ error: "E-mail ou senha inválido" });
  }

  try {
    const isMatch = await bcrypt.compare(
      parseLogin.data.password,
      user.passwordHash,
    );
    if (!isMatch) {
      return res.status(401).send({ error: "E-mail ou senha inválido" });
    }

    const tokenPayload = {
      id: user.id,
      email: user.email,
    };
    const token = await res.jwtSign(tokenPayload, { expiresIn: "1h" });

    res.setCookie("access_token", token, {
      path: "/",
      httpOnly: true,
      secure: env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 3600,
    });

    return res.status(200).send({
      message: `Bem-vindo, ${user.name}`,
    });
  } catch (error) {
    req.log.error(error);
    return res.status(500).send({ error: "Erro interno ao realizar o login" });
  }
}

// USER DETAILS ROUTE //
export async function userDetails(req: FastifyRequest, res: FastifyReply) {
  try {
    const { id } = req.user;
    const user = await prisma.user.findUnique({
      where: {
        id,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
      },
    });
    if (!user) return res.status(401).send({ error: "Usuário não encontrado" });
    return res.status(200).send(user);
  } catch (error) {
    req.log.error(error);
    return res
      .status(500)
      .send({ error: "Erro interno ao buscar dados de usuário" });
  }
}

// USER LOGOUT ROUTE //
export async function userLogout(_req: FastifyRequest, res: FastifyReply) {
  res.clearCookie("access_token", { path: "/" });
  return res.status(200).send({ message: "Logout realizado com sucesso" });
}
