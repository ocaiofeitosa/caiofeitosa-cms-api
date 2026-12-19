import type { FastifyReply, FastifyRequest } from "fastify";
import {
  ProjectIdParamsSchema,
  ProjectPatchSchema,
  ProjectPostSchema,
  ProjectQuerySchema,
  ProjectSlugParamsSchema,
  THUMBNAIL_IN_IMAGES_MESSAGE,
} from "./project.schema.js";
import { prisma } from "../../lib/prisma.js";
import { slugify } from "../../lib/slugify.js";
import { Prisma } from "../../generated/prisma/client.js";

export async function postProject(req: FastifyRequest, res: FastifyReply) {
  try {
    const parsed = ProjectPostSchema.safeParse(req.body);
    if (!parsed.success)
      return res.status(400).send({
        error: parsed.error.issues[0]?.message ?? "Dados inválidos",
      });
    const {
      title,
      description,
      categoryId,
      thumbnail,
      images,
      platform,
      tools,
    } = parsed.data;
    const createProject = await prisma.project.create({
      data: {
        title,
        description,
        categoryId,
        thumbnail,
        images,
        published: parsed.data.published ?? false,
        slug: slugify(title),
        platform,
        tools,
      },
      include: { category: true },
    });
    return res.status(201).send(createProject);
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2002")
        return res
          .status(409)
          .send({ error: "Já existe um projeto com este título" });
      if (error.code === "P2003")
        return res
          .status(400)
          .send({ error: "Categoria informada não encontrada" });
    }
    req.log.error(error);
    return res.status(500).send({ error: "Erro interno ao criar projeto" });
  }
}

export async function getProjectsPublic(
  req: FastifyRequest,
  res: FastifyReply,
) {
  try {
    const projects = await prisma.project.findMany({
      orderBy: { createdAt: "desc" },
      include: { category: true },
      where: { published: true },
    });
    return res.status(200).send(projects);
  } catch (error) {
    req.log.error(error);
    return res.status(500).send({ error: "Erro interno ao buscar projetos" });
  }
}

export async function getAdminProjects(req: FastifyRequest, res: FastifyReply) {
  try {
    const parsedQuery = ProjectQuerySchema.safeParse(req.query);
    if (!parsedQuery.success) {
      return res.status(400).send({
        error: parsedQuery.error.issues[0]?.message ?? "Dados inválidos",
      });
    }
    const projects = await prisma.project.findMany({
      orderBy: { createdAt: "desc" },
      include: { category: true },
      where:
        parsedQuery.data.published !== undefined
          ? { published: parsedQuery.data.published }
          : undefined,
    });
    return res.status(200).send(projects);
  } catch (error) {
    req.log.error(error);
    return res.status(500).send({ error: "Erro interno ao buscar projetos" });
  }
}

export async function getProjectBySlug(req: FastifyRequest, res: FastifyReply) {
  try {
    const parsedSlug = ProjectSlugParamsSchema.safeParse(req.params);
    if (!parsedSlug.success)
      return res.status(400).send({
        error: parsedSlug.error.issues[0]?.message ?? "Dados inválidos",
      });
    const getProject = await prisma.project.findUnique({
      where: { slug: parsedSlug.data.slug, published: true },
      include: { category: true },
    });
    if (!getProject) {
      return res.status(404).send({ error: "Projeto não encontrado!" });
    }
    return res.status(200).send(getProject);
  } catch (error) {
    req.log.error(error);
    return res.status(500).send({ error: "Erro interno ao buscar projeto" });
  }
}

export async function getProjectById(req: FastifyRequest, res: FastifyReply) {
  try {
    const parsedId = ProjectIdParamsSchema.safeParse(req.params);
    if (!parsedId.success)
      return res.status(400).send({
        error: parsedId.error.issues[0]?.message ?? "Dados inválidos",
      });
    const getProject = await prisma.project.findUnique({
      where: { id: parsedId.data.id },
      include: { category: true },
    });
    if (!getProject) {
      return res.status(404).send({ error: "Projeto não encontrado!" });
    }
    return res.status(200).send(getProject);
  } catch (error) {
    req.log.error(error);
    return res.status(500).send({ error: "Erro interno ao buscar projeto" });
  }
}

export async function updateProjectById(
  req: FastifyRequest,
  res: FastifyReply,
) {
  try {
    const parsedId = ProjectIdParamsSchema.safeParse(req.params);
    if (!parsedId.success)
      return res.status(400).send({
        error: parsedId.error.issues[0]?.message ?? "Dados inválidos",
      });

    const parsedBody = ProjectPatchSchema.safeParse(req.body);
    if (!parsedBody.success)
      return res.status(400).send({
        error: parsedBody.error.issues[0]?.message ?? "Dados inválidos",
      });
    if (Object.keys(parsedBody.data).length === 0)
      return res.status(400).send({
        error:
          "Ao atualizar um projeto, é obrigatório editar pelo menos um campo",
      });

    const { thumbnail, images } = parsedBody.data;
    if (thumbnail !== undefined || images !== undefined) {
      // Compara com o que já está salvo quando só um dos campos é enviado
      const current = await prisma.project.findUnique({
        where: { id: parsedId.data.id },
        select: { thumbnail: true, images: true },
      });
      if (!current)
        return res.status(404).send({ error: "O id informado não existe" });
      if ((images ?? current.images).includes(thumbnail ?? current.thumbnail))
        return res.status(400).send({ error: THUMBNAIL_IN_IMAGES_MESSAGE });
    }

    const updateProject = await prisma.project.update({
      where: { id: parsedId.data.id },
      data: {
        ...parsedBody.data,
      },
      include: { category: true },
    });

    return res.status(200).send(updateProject);
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2025")
        return res.status(404).send({ error: "O id informado não existe" });
      if (error.code === "P2002")
        return res
          .status(400)
          .send({ error: "Já existe um projeto com este slug" });
      if (error.code === "P2003")
        return res
          .status(400)
          .send({ error: "Categoria informada não encontrada" });
    }
    req.log.error(error);
    return res.status(500).send({ error: "Erro interno ao atualizar projeto" });
  }
}

export async function deleteProject(req: FastifyRequest, res: FastifyReply) {
  try {
    const parsedId = ProjectIdParamsSchema.safeParse(req.params);
    if (!parsedId.success)
      return res.status(400).send({
        error: parsedId.error.issues[0]?.message ?? "Dados inválidos",
      });

    await prisma.project.delete({
      where: { id: parsedId.data.id },
    });

    return res.status(204).send();
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2025")
        return res.status(404).send({ error: "O id informado não existe" });
    }
    req.log.error(error);
    return res.status(500).send({ error: "Erro interno ao deletar projeto" });
  }
}
