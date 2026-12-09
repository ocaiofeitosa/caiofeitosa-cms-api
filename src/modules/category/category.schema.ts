import { z } from "zod";
import { slugify } from "../../lib/slugify.js";

export const CategoryPostSchema = z.object({
  title: z
    .string({ error: "O título é um campo obrigatório" })
    .trim()
    .min(2, { error: "O título precisa ter pelo menos 2 caracteres" })
    .max(255, { error: "O título deve conter no máximo 255 caracteres" })
    .refine((t) => slugify(t) !== "", {
      error: "O título precisa conter pelo menos uma letra ou um número",
    }),
});

export const CategoryIdParamsSchema = z.object({
  id: z.coerce.number().int().min(1),
});
