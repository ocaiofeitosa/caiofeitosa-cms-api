import { z } from "zod";

export const CreateUserSchema = z.object({
  name: z
    .string({ error: "Nome é um campo obrigatório" })
    .min(3, { error: "O campo precisa ter pelo menos 3 caracteres" }),
  email: z
    .string({ error: "O e-mail é um campo obrigatório" })
    .trim()
    .toLowerCase()
    .pipe(
      z.email({
        error: "E-mail inválido",
      }),
    ),
  password: z
    .string({ error: "A senha é um campo obrigatório" })
    .min(6, { error: "A senha deve conter pelo menos 6 caracteres" }),
});

export const LoginUserSchema = z.object({
  email: z
    .string({ error: "O e-mail é um campo obrigatório" })
    .trim()
    .toLowerCase()
    .pipe(
      z.email({
        error: "E-mail inválido",
      }),
    ),
  password: z
    .string({ error: "A senha é um campo obrigatório" })
    .min(6, { error: "A senha deve conter pelo menos 6 caracteres" }),
});
