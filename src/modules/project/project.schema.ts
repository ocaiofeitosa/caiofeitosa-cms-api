import { z } from "zod";
import { slugify } from "../../lib/slugify.js";
import { env } from "../../env.js";

// Aceita apenas imagens enviadas para a nossa conta do Cloudinary
const cloudinaryImageUrl = z
  .url({
    protocol: /^https$/,
    hostname: /^res\.cloudinary\.com$/,
    error: "A imagem precisa ser uma URL do Cloudinary",
  })
  .refine(
    (url) =>
      URL.parse(url)?.pathname.startsWith(
        `/${env.CLOUDINARY_CLOUD_NAME}/image/upload/`,
      ) ?? false,
    { error: "A imagem não pertence à conta do Cloudinary configurada" },
  );

export const THUMBNAIL_IN_IMAGES_MESSAGE =
  "A thumbnail não pode estar entre as imagens do projeto";

const projectSchema = z.strictObject({
  title: z
    .string()
    .trim()
    .min(2)
    .max(255)
    .refine((t) => slugify(t) !== "", {
      message:
        "Por favor, insira um título que contenha pelo menos 2 caracteres",
    }),
  description: z.string().trim().min(50),
  categoryId: z
    .number({ error: "O id precisa ser um número" })
    .int({ error: "O id precisa ser um número inteiro" })
    .positive({
      error:
        "O id da categoria deve ser um número inteiro positivo e acima de 0",
    }),
  thumbnail: cloudinaryImageUrl,
  published: z.boolean().optional(),
  images: cloudinaryImageUrl
    .array()
    .min(1, { error: "Envie pelo menos 1 imagem além da thumbnail" })
    .max(5, { error: "Envie no máximo 5 imagens" })
    .refine((urls) => new Set(urls).size === urls.length, {
      error: "Não envie imagens repetidas",
    }),
  platform: z.string().min(2),
  tools: z.string().array().min(1),
});

export const ProjectPostSchema = projectSchema.refine(
  ({ thumbnail, images }) => !images.includes(thumbnail),
  { error: THUMBNAIL_IN_IMAGES_MESSAGE, path: ["images"] },
);

export const ProjectPatchSchema = projectSchema.partial();

export const ProjectQuerySchema = z.object({
  published: z
    .enum(["true", "false"])
    .transform((v) => v === "true")
    .optional(),
});

export const ProjectSlugParamsSchema = z.object({
  slug: z.string().trim().min(1),
});

export const ProjectIdParamsSchema = z.object({
  id: z.coerce.number().int().min(1),
});
