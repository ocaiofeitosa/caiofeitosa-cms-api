import type { FastifyInstance } from "fastify";
import {
  getCategories,
  postCategory,
  editCategory,
  deleteCategory,
  getAdminCategories,
} from "./category.controller.js";

export async function categoryRoutes(app: FastifyInstance) {
  app.post(
    "/categories",
    { onRequest: [app.authenticate, app.requireAdmin] },
    postCategory,
  );

  app.get("/categories", getCategories);

  app.patch(
    "/categories/:id",
    {
      onRequest: [app.authenticate, app.requireAdmin],
    },
    editCategory,
  );

  app.delete(
    "/categories/:id",
    {
      onRequest: [app.authenticate, app.requireAdmin],
    },
    deleteCategory,
  );

  //** ROTA ADMIN DE GET CATEGORIES */
  app.get(
    "/admin/categories",
    { onRequest: [app.authenticate, app.requireStaff] },
    getAdminCategories,
  );
}
