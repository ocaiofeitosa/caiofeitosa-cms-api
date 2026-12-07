import type { FastifyInstance } from "fastify";
import {
  deleteProject,
  getProjectBySlug,
  getProjects,
  postProject,
  updateProjectById,
} from "./projects.controller.js";

export async function projectsRoutes(app: FastifyInstance) {
  // Post Project Route //
  app.post("/projects", postProject);

  // GET PROJECT ROUTE, where published field is optional but safeParsed through zodSchema //
  app.get("/projects", getProjects);

  // GET PROJECT ROUTE through :slug //
  app.get("/projects/:slug", getProjectBySlug);

  // PATCH PROJECT ROUTE //
  app.patch("/projects/:id", updateProjectById);

  // DELETE PROJECT ROUTE //
  app.delete("/projects/:id", deleteProject);
}
