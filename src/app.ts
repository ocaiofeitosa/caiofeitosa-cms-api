import fastify, { type FastifyReply, type FastifyRequest } from "fastify";
import { env } from "./env.js";
import fastifyHelmet from "@fastify/helmet";
import fastifyRateLimit from "@fastify/rate-limit";
import fastifyCors from "@fastify/cors";
import { projectRoutes } from "./modules/project/project.route.js";
import { userRoute } from "./modules/user/user.route.js";
import fastifyJwt from "@fastify/jwt";
import fastifyCookie from "@fastify/cookie";
import { prisma } from "./lib/prisma.js";
import { Role } from "./generated/prisma/enums.js";
import { categoryRoutes } from "./modules/category/category.route.js";
import { uploadRoute } from "./modules/upload/upload.route.js";

export async function buildApp() {
  const enableLogger = env.NODE_ENV !== "test";

  const server = fastify({
    logger: enableLogger,
    trustProxy: (_address, hop) => hop < 1,
  });

  await server.register(fastifyCors, {
    origin: env.CORS_ORIGIN,
    methods: ["GET", "POST", "DELETE", "PUT", "PATCH"],
    credentials: true,
  });

  await server.register(fastifyHelmet, {
    crossOriginResourcePolicy: { policy: "cross-origin" },
  });

  await server.register(fastifyCookie);

  await server.register(fastifyJwt, {
    secret: env.JWT_SECRET,
    cookie: { cookieName: "access_token", signed: false },
  });

  await server.register(fastifyRateLimit, {
    errorResponseBuilder: (_req, context) => ({
      statusCode: 429,
      error: "Muitas tentativas. Tente novamente em instantes.",
      retryAfter: context.after,
    }),
  });

  server.decorate(
    "authenticate",
    async function (req: FastifyRequest, res: FastifyReply) {
      try {
        await req.jwtVerify();
      } catch (error) {
        return res.status(401).send({ error: "Token inválido ou ausente" });
      }
    },
  );

  server.decorate(
    "requireAdmin",
    async function (req: FastifyRequest, res: FastifyReply) {
      try {
        const { id } = req.user;
        const existingUser = await prisma.user.findUnique({
          where: { id },
          select: { role: true },
        });
        if (!existingUser)
          return res.status(401).send({ error: "Usuário não encontrado" });
        if (existingUser.role !== Role.ADMIN)
          return res
            .status(403)
            .send({ error: "Você não tem permissão de acesso" });
      } catch (error) {
        req.log.error(error);
        return res
          .status(500)
          .send({ error: "Erro interno ao verificar permissões" });
      }
    },
  );

  server.decorate(
    "requireStaff",
    async function (req: FastifyRequest, res: FastifyReply) {
      try {
        const { id } = req.user;
        const existingUser = await prisma.user.findUnique({
          where: {
            id,
          },
          select: {
            role: true,
          },
        });
        if (!existingUser)
          return res.status(401).send({ error: "Usuário não encontrado" });
        if (
          existingUser.role !== Role.ADMIN &&
          existingUser.role !== Role.VIEWER
        )
          return res
            .status(403)
            .send({ error: "Você não tem permissão de acesso" });
      } catch (error) {
        req.log.error(error);
        return res
          .status(500)
          .send({ error: "Erro interno ao verificar permissões" });
      }
    },
  );

  await server.register(projectRoutes);
  await server.register(userRoute);
  await server.register(categoryRoutes);
  await server.register(uploadRoute);

  server.get("/health", async () => {
    return { status: "ok" };
  });
  return server;
}
