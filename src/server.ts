import { buildApp } from "./app.js";
import { env } from "./env.js";
try {
  const server = await buildApp();
  const address = await server.listen({ port: env.PORT, host: env.HOST });
  console.log(address);
} catch (error) {
  console.error(error);
  process.exit(1);
}
