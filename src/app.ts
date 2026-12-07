import fastify from "fastify";
import { env } from "./env.js";
import fastifyHelmet from "@fastify/helmet";
import fastifyCors from "@fastify/cors";
import { projectsRoutes } from "./modules/projects/projects.route.js";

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

  await server.register(projectsRoutes);

  server.get("/health", async () => {
    return { status: "ok" };
  });
  return server;
}
