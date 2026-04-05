import { OpenAPIHono, createRoute, z } from "@hono/zod-openapi";
import { sign, verify } from "hono/jwt";
import { getCookie, setCookie } from "hono/cookie";
import { createMiddleware } from "hono/factory";
import { AuthService } from "./authService";
import { LoginSchema, RegisterSchema } from "./authModel";

type JWTPayload = { id: string; username: string };
export type Variables = { user: JWTPayload };

export const authMiddleware = createMiddleware<{ Variables: Variables }>(async (c, next) => {
    const token = getCookie(c, "auth");

    if (!token) return c.json({ message: "Unauthorized" }, 401);

    try {
        const payload = await verify(token, process.env.JWT_SECRET!, "HS256") as JWTPayload;
        c.set("user", payload);
        await next();
    } catch {
        return c.json({ message: "Invalid or expired token" }, 401);
    }
});

const registerRoute = createRoute({
    method: "post",
    path: "/register",
    tags: ["Auth"],
    summary: "Register a new user",
    request: {
        body: {
            content: { "application/json": { schema: RegisterSchema } },
            required: true,
        },
    },
    responses: {
        201: {
            description: "User registered successfully",
            content: {
                "application/json": {
                    schema: z.object({
                        message: z.string(),
                        user: z.object({
                            id: z.string(),
                            username: z.string(),
                            email: z.string(),
                            phonenumber: z.string(),
                            role: z.string(),
                            kycStatus: z.string(),
                            createdAt: z.string(),
                        }),
                    }),
                },
            },
        },
        500: {
            description: "Username, email, or phone number already exists",
            content: {
                "application/json": {
                    schema: z.object({ message: z.string() }),
                },
            },
        },
    },
});

const loginRoute = createRoute({
    method: "post",
    path: "/login",
    tags: ["Auth"],
    summary: "Login with username and password",
    request: {
        body: {
            content: { "application/json": { schema: LoginSchema } },
            required: true,
        },
    },
    responses: {
        200: {
            description: "Login successful, sets auth cookie",
            content: {
                "application/json": {
                    schema: z.object({ message: z.string() }),
                },
            },
        },
        500: {
            description: "Invalid credentials",
            content: {
                "application/json": {
                    schema: z.object({ message: z.string() }),
                },
            },
        },
    },
});

export const AuthController = new OpenAPIHono<{ Variables: Variables }>()
    .openapi(registerRoute, async (c) => {
        const body = c.req.valid("json");
        const user = await AuthService.register(body);
        return c.json({ message: "Registered successfully", user }, 201);
    })
    .openapi(loginRoute, async (c) => {
        const body = c.req.valid("json");
        const user = await AuthService.login(body);
        const token = await sign({ id: user.id, username: user.username }, process.env.JWT_SECRET!);
        setCookie(c, "auth", token, { httpOnly: true, maxAge: 7 * 86400 });
        return c.json({ message: "Login successful" });
    })
    .get("/jwttest", authMiddleware, (c) => {
        const user = c.get("user");
        return c.json({ user });
    })
    // คืน raw token จาก cookie เพื่อใช้ต่อ WebSocket (ซึ่งส่ง cookie ไม่ได้)
    .get("/ws-token", authMiddleware, (c) => {
        const token = getCookie(c, "auth");
        return c.json({ token });
    });
