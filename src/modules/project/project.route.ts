import type { FastifyInstance } from "fastify";
import {
  deleteProject,
  getProjectBySlug,
  getProjects,
  postProject,
  updateProjectById,
} from "./project.controller.js";

export async function projectRoutes(app: FastifyInstance) {
  // Post Project Route //
  app.post(
    "/projects",
    { onRequest: [app.authenticate, app.requireAdmin] },
    postProject,
  );

  // GET PROJECT ROUTE, where published field is optional but safeParsed through zodSchema //
  app.get("/projects", getProjects);

  // GET PROJECT ROUTE through :slug //
  app.get("/projects/:slug", getProjectBySlug);

  // PATCH PROJECT ROUTE //
  app.patch(
    "/projects/:id",
    { onRequest: [app.authenticate, app.requireAdmin] },
    updateProjectById,
  );

  // DELETE PROJECT ROUTE //
  app.delete(
    "/projects/:id",
    { onRequest: [app.authenticate, app.requireAdmin] },
    deleteProject,
  );
}
