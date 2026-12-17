import type { FastifyInstance } from "fastify";
import { signUpload } from "./upload.controller.js";

export async function uploadRoute(app: FastifyInstance) {
  app.post(
    "/upload/sign",
    { onRequest: [app.authenticate, app.requireAdmin] },
    signUpload,
  );
}
