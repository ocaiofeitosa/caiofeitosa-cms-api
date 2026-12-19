import { type FastifyInstance } from "fastify";
import {
  createUser,
  userDetails,
  userLogin,
  userLogout,
} from "./user.controller.js";

export async function userRoute(app: FastifyInstance) {
  app.post(
    "/register",
    {
      config: {
        rateLimit: {
          max: 3,
          timeWindow: "1 minute",
        },
      },
    },
    createUser,
  );
  app.post(
    "/login",
    {
      config: {
        rateLimit: {
          max: 5,
          timeWindow: "1 minute",
        },
      },
    },
    userLogin,
  );
  app.get("/me", { onRequest: [app.authenticate] }, userDetails);
  app.post("/logout", userLogout);
}
