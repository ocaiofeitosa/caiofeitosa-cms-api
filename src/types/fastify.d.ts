import type { FastifyReply, FastifyRequest } from "fastify";
import "@fastify/jwt";

type JwtUser = {
  id: number;
  email: string;
};

declare module "fastify" {
  interface FastifyInstance {
    authenticate: (req: FastifyRequest, res: FastifyReply) => Promise<void>;
    requireAdmin: (req: FastifyRequest, res: FastifyReply) => Promise<void>;
    requireStaff: (req: FastifyRequest, res: FastifyReply) => Promise<void>;
  }
}

declare module "@fastify/jwt" {
  interface FastifyJWT {
    payload: JwtUser;
    user: JwtUser;
  }
}
