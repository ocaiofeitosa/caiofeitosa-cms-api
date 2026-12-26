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
  app.post(
    "/projects",
    { onRequest: [app.authenticate, app.requireAdmin] },
    postProject,
  );

  app.get("/projects", getProjectsPublic);

  app.get("/projects/:slug", getProjectBySlug);

  app.patch(
    "/projects/:id",
    { onRequest: [app.authenticate, app.requireAdmin] },
    updateProjectById,
  );

  app.delete(
    "/projects/:id",
    { onRequest: [app.authenticate, app.requireAdmin] },
    deleteProject,
  );

  // ADMIN ROUTES: REQUIRED ROLE EQUAL ADMIN OR VIEWER //
  app.get(
    "/admin/projects",
    { onRequest: [app.authenticate, app.requireStaff] },
    getAdminProjects,
  );

  app.get(
    "/admin/projects/:id",
    { onRequest: [app.authenticate, app.requireStaff] },
    getProjectById,
  );
}
