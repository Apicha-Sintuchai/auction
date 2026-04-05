import { OpenAPIHono, createRoute, z } from "@hono/zod-openapi";
import { commissionService } from "./commission.Service";
import { setCommissionModel } from "./commission.Model";
import { authMiddleware, Variables } from "../auth/authController";
import { errorSchema } from "../../../libs/messageanderror";

const commissionSchema = z.object({
    id: z.string(), percentage: z.number(),
    isActive: z.boolean(), effectiveFrom: z.string(),
});

const getCurrentRoute = createRoute({
    method: "get", path: "/", tags: ["Commission"], summary: "Get current commission rate (Admin)",
    responses: {
        200: { description: "Rate", content: { "application/json": { schema: commissionSchema } } },
        500: { description: "Error", content: { "application/json": { schema: errorSchema } } },
    },
});

const setRateRoute = createRoute({
    method: "post", path: "/", tags: ["Commission"], summary: "Set new commission rate (Admin)",
    request: { body: { content: { "application/json": { schema: setCommissionModel } }, required: true } },
    responses: {
        201: { description: "Created", content: { "application/json": { schema: commissionSchema } } },
        500: { description: "Error", content: { "application/json": { schema: errorSchema } } },
    },
});

export const CommissionController = new OpenAPIHono<{ Variables: Variables }>();
CommissionController.use("/*", authMiddleware);

CommissionController.openapi(getCurrentRoute, async (c) => {
    return c.json(await commissionService.getCurrent(), 200);
});

CommissionController.openapi(setRateRoute, async (c) => {
    const body = c.req.valid("json");
    return c.json(await commissionService.setRate(body), 201);
});
