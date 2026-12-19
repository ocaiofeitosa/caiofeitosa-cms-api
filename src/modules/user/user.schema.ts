import { z } from "zod";

export const CreateUserSchema = z.object({
  name: z
    .string({ error: "Nome é um campo obrigatório" })
    .trim()
    .min(3, { error: "O campo deve conter pelo menos 3 caracteres" })
    .max(50, { error: "O nome deve conter no máximo 50 caracteres" }),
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
    .min(8, { error: "A senha deve conter pelo menos 8 caracteres" })
    .max(72, { error: "A senha deve conter no máximo 72 caracteres" }),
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
    .min(1, { error: "Informe a senha" }),
});
