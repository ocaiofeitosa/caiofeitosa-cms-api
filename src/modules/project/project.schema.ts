import { z } from "zod";
import { slugify } from "../../lib/slugify.js";

export const ProjectPostSchema = z.strictObject({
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
  thumbnail: z.url(),
  published: z.boolean().optional(),
  images: z.url().array().min(1).max(5),
  platform: z.string().min(2),
  tools: z.string().array().min(1),
});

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
