import type { FastifyInstance } from "fastify";
import { postCategory } from "./category.controller.js";

export async function categoryRoutes(app: FastifyInstance) {
  app.post(
    "/categories",
    { onRequest: [app.authenticate, app.requireAdmin] },
    postCategory,
  );
}
