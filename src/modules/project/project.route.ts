import type { FastifyInstance } from "fastify";
import {
  deleteProject,
  getAdminProjects,
  getProjectById,
  getProjectBySlug,
  getProjectsPublic,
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

  // GET PROJECT PUBLIC ROUTE //
  app.get("/projects", getProjectsPublic);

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

  // ADMIN ROUTES: REQUIRED ROLE EQUAL ADMIN OR VIEWER //

  // GET PROJECT ADMIN ROUTE, where published field is optional but safeParsed through zodSchema //
  app.get(
    "/admin/projects",
    { onRequest: [app.authenticate, app.requireStaff] },
    getAdminProjects,
  );

  // GET PROJECT ROUTE through :id //
  app.get(
    "/admin/projects/:id",
    { onRequest: [app.authenticate, app.requireStaff] },
    getProjectById,
  );
}
