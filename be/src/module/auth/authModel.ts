import { z } from "@hono/zod-openapi";

export const RegisterSchema = z.object({
    username: z.string().min(3).max(20).openapi({ example: "johndoe" }),
    email: z.string().email().openapi({ example: "john@example.com" }),
    password: z.string().min(6).openapi({ example: "password123" }),
    phonenumber: z.string().min(9).max(15).openapi({ example: "0812345678" }),
});

export const LoginSchema = z.object({
    username: z.string().openapi({ example: "johndoe" }),
    password: z.string().openapi({ example: "password123" }),
});

export type LoginBodyType = z.infer<typeof LoginSchema>;
