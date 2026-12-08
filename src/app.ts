import fastify, { type FastifyReply, type FastifyRequest } from "fastify";
import { env } from "./env.js";
import fastifyHelmet from "@fastify/helmet";
import fastifyCors from "@fastify/cors";
import { projectRoutes } from "./modules/project/project.route.js";
import { userRoute } from "./modules/user/user.route.js";
import fastifyJwt from "@fastify/jwt";
import fastifyCookie from "@fastify/cookie";

export async function buildApp() {
  const enableLogger = env.NODE_ENV !== "test";

  const server = fastify({ logger: enableLogger });

  await server.register(fastifyCors, {
    origin: env.CORS_ORIGIN,
    methods: ["GET", "POST", "DELETE", "PUT", "PATCH"],
    credentials: true,
  });

  await server.register(fastifyHelmet, {
    crossOriginResourcePolicy: { policy: "cross-origin" },
  });

  await server.register(fastifyCookie, { hook: "preHandler" });

  await server.register(fastifyJwt, {
    secret: env.JWT_SECRET,
    cookie: { cookieName: "access_token", signed: false },
  });

  server.decorate(
    "authenticate",
    async function (req: FastifyRequest, res: FastifyReply) {
      try {
        await req.jwtVerify();
      } catch (error) {
        res.status(401).send({ error: "Token inválido ou ausente" });
      }
    },
  );

  await server.register(projectRoutes);
  await server.register(userRoute);
  server.get("/health", async () => {
    return { status: "ok" };
  });
  return server;
}
