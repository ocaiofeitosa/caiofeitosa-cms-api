import type { FastifyReply, FastifyRequest } from "fastify";
import { env } from "../../env.js";
import { cloudinary } from "../../lib/cloudinary.js";

export function signUpload(req: FastifyRequest, res: FastifyReply) {
  const cloudName = env.CLOUDINARY_CLOUD_NAME;
  const apiKey = env.CLOUDINARY_API_KEY;
  const timestamp = Math.round(Date.now() / 1000);
  const folder = "portfolio";
  try {
    const signature = cloudinary.utils.api_sign_request(
      {
        timestamp,
        folder,
      },
      env.CLOUDINARY_SECRET_KEY,
    );
    return res.status(200).send({
      signature,
      cloudName,
      timestamp,
      folder,
      apiKey,
    });
  } catch (error) {
    req.log.error(error);
    return res.status(500).send({
      error: "Ocorreu um erro no servidor ao realizar a assinatura da imagem",
    });
  }
}
