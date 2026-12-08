import { type FastifyInstance } from "fastify";
import {
  createUser,
  userDetails,
  userLogin,
  userLogout,
} from "./user.controller.js";

export async function userRoute(app: FastifyInstance) {
  app.post("/register", createUser);
  app.post("/login", userLogin);
  app.get("/me", { onRequest: [app.authenticate] }, userDetails);
  app.post("/logout", userLogout);
}
