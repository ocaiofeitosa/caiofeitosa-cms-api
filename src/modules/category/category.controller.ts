import type { FastifyReply, FastifyRequest } from "fastify";
import { Prisma } from "../../generated/prisma/client.js";
import { prisma } from "../../lib/prisma.js";
import {
  CategoryIdParamsSchema,
  CategoryPostSchema,
} from "./category.schema.js";
import { slugify } from "../../lib/slugify.js";

export async function postCategory(req: FastifyRequest, res: FastifyReply) {
  try {
    const parsed = CategoryPostSchema.safeParse(req.body);
    if (!parsed.success)
      return res.status(400).send({
        error: parsed.error.issues[0]?.message ?? "Dados inválidos",
      });

    const { title } = parsed.data;
    const existingCategory = await prisma.category.findUnique({
      where: { slug: slugify(title) },
    });
    if (existingCategory)
      return res.status(409).send({ error: "Essa categoria já existe" });

    const category = await prisma.category.create({
      data: {
        title,
        slug: slugify(title),
      },
      select: {
        id: true,
        title: true,
        slug: true,
      },
    });

    return res.status(201).send(category);
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2002")
        return res
          .status(409)
          .send({ error: "Já existe uma categoria com esse nome" });
    }
    req.log.error(error);
    return res.status(500).send({ error: "Erro interno ao criar categoria" });
  }
}

export async function getCategories(req: FastifyRequest, res: FastifyReply) {
  try {
    const categories = await prisma.category.findMany({
      orderBy: { title: "asc" },
      where: { projects: { some: { published: true } } },
      select: {
        _count: {
          select: {
            projects: { where: { published: true } },
          },
        },
        id: true,
        title: true,
        slug: true,
      },
    });
    return res.status(200).send(categories);
  } catch (error) {
    req.log.error(error);
    return res.status(500).send({ error: "Erro interno ao buscar categorias" });
  }
}

export async function getAdminCategories(
  req: FastifyRequest,
  res: FastifyReply,
) {
  try {
    const categories = await prisma.category.findMany({
      orderBy: { title: "asc" },
      select: {
        _count: {
          select: {
            projects: true,
          },
        },
        id: true,
        title: true,
        slug: true,
      },
    });
    return res.status(200).send(categories);
  } catch (error) {
    req.log.error(error);
    return res.status(500).send({ error: "Erro interno ao buscar categorias" });
  }
}

export async function editCategory(req: FastifyRequest, res: FastifyReply) {
  try {
    const safeParseId = CategoryIdParamsSchema.safeParse(req.params);
    if (!safeParseId.success)
      return res.status(400).send({
        error: safeParseId.error.issues[0]?.message ?? "Dados inválidos",
      });

    const safeParseTitle = CategoryPostSchema.safeParse(req.body);
    if (!safeParseTitle.success)
      return res.status(400).send({
        error: safeParseTitle.error.issues[0]?.message ?? "Dados inválidos",
      });

    const updateCategory = await prisma.category.update({
      where: { id: safeParseId.data.id },
      data: {
        title: safeParseTitle.data.title,
        slug: slugify(safeParseTitle.data.title),
      },
      select: {
        id: true,
        title: true,
        slug: true,
      },
    });
    return res.status(200).send(updateCategory);
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2025")
        return res.status(404).send({ error: "O id informado não existe" });
      if (error.code === "P2002")
        return res
          .status(409)
          .send({ error: "Já existe uma categoria com este nome" });
    }
    req.log.error(error);
    return res
      .status(500)
      .send({ error: "Erro interno ao atualizar categoria" });
  }
}

export async function deleteCategory(req: FastifyRequest, res: FastifyReply) {
  try {
    const safeParseId = CategoryIdParamsSchema.safeParse(req.params);
    if (!safeParseId.success)
      return res.status(400).send({
        error: safeParseId.error.issues[0]?.message ?? "Dados inválidos",
      });

    await prisma.category.delete({
      where: { id: safeParseId.data.id },
    });

    return res.status(204).send();
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2025")
        return res.status(404).send({ error: "O id informado não existe" });
      if (error.code === "P2003")
        return res.status(409).send({
          error:
            "Esta categoria possui projetos; mova-os para outra categoria antes de apagá-la",
        });
    }

    req.log.error(error);

    return res.status(500).send({ error: "Erro interno ao deletar categoria" });
  }
}
