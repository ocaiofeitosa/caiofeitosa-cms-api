import type { FastifyInstance } from "fastify";
import {
  ProjectIdParamsSchema,
  ProjectPostSchema,
  ProjectQuerySchema,
  ProjectSlugParamsSchema,
} from "../modules/projects/schemas.js";
import { Prisma } from "../generated/prisma/client.js";
import { prisma } from "../lib/prisma.js";
import { slugify } from "../lib/slugify.js";

export async function projectsRoutes(app: FastifyInstance) {
  // Post Project Route //
  app.post("/projects", async (req, res) => {
    try {
      const parsed = ProjectPostSchema.safeParse(req.body);
      if (!parsed.success) return res.status(400).send(parsed.error.issues);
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
            .status(400)
            .send({ error: "Já existe um projeto com este slug" });
        if (error.code === "P2003")
          return res
            .status(400)
            .send({ error: "Categoria informada não encontrada" });
      }
      req.log.error(error);
      return res.status(500).send({ error: "Erro interno ao criar projeto" });
    }
  });

  // GET PROJECT ROUTE, where published field is optional but safeParsed through zodSchema //
  app.get("/projects", async (req, res) => {
    try {
      const parsedQuery = ProjectQuerySchema.safeParse(req.query);
      if (!parsedQuery.success) {
        return res.status(400).send(parsedQuery.error?.issues);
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
  });

  // GET PROJECT ROUTE through :slug //
  app.get("/projects/:slug", async (req, res) => {
    try {
      const parsedSlug = ProjectSlugParamsSchema.safeParse(req.params);
      if (!parsedSlug.success)
        return res.status(400).send(parsedSlug.error.issues);
      const getProject = await prisma.project.findUnique({
        where: { slug: parsedSlug.data.slug },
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
  });

  // PATCH PROJECT ROUTE //
  app.patch("/projects/:id", async (req, res) => {
    try {
      const parsedId = ProjectIdParamsSchema.safeParse(req.params);
      if (!parsedId.success) return res.status(400).send(parsedId.error.issues);

      const parsedBody = ProjectPostSchema.partial().safeParse(req.body);
      if (!parsedBody.success)
        return res.status(400).send(parsedBody.error.issues);
      if (Object.keys(parsedBody.data).length === 0)
        return res.status(400).send({
          error:
            "Ao atualizar um projeto, é obrigatório editar pelo menos um campo",
        });

      const updateProject = await prisma.project.update({
        where: { id: parsedId.data.id },
        data: {
          ...parsedBody.data,
          slug:
            parsedBody.data.title && slugify(parsedBody.data.title as string),
        },
        include: { category: true },
      });

      return res.status(200).send(updateProject);
    } catch (error) {
      req.log.error(error);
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

      return res
        .status(500)
        .send({ error: "Erro interno ao atualizar projeto" });
    }
  });

  // DELETE PROJECT ROUTE //
  app.delete("/projects/:id", async (req, res) => {
    try {
      const parsedId = ProjectIdParamsSchema.safeParse(req.params);
      if (!parsedId.success) return res.status(400).send(parsedId.error.issues);

      await prisma.project.delete({
        where: { id: parsedId.data.id },
      });

      return res.status(204).send();
    } catch (error) {
      req.log.error(error);

      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === "P2025")
          return res.status(404).send({ error: "O id informado não existe" });
        if (error.code === "P2003")
          return res.status(400).send({
            error:
              "Não é possível excluir o projeto pois ele possui vínculos relacionados",
          });
      }

      return res.status(500).send({ error: "Erro interno ao deletar projeto" });
    }
  });
}
