import { OpenAPIHono, createRoute, z } from "@hono/zod-openapi";
import { reportService } from "./report.Service";
import { authMiddleware, Variables } from "../../auth/authController";
import { errorSchema } from "../../../../libs/messageanderror";

const revenueRoute = createRoute({
    method: "get", path: "/revenue", tags: ["Report"], summary: "Revenue by month (Admin)",
    responses: {
        200: { description: "Revenue report", content: { "application/json": { schema: z.array(z.any()) } } },
        500: { description: "Error", content: { "application/json": { schema: errorSchema } } },
    },
});

const categoriesRoute = createRoute({
    method: "get", path: "/categories", tags: ["Report"], summary: "Popular categories (Admin)",
    responses: {
        200: { description: "Category stats", content: { "application/json": { schema: z.array(z.any()) } } },
        500: { description: "Error", content: { "application/json": { schema: errorSchema } } },
    },
});

const shippingRoute = createRoute({
    method: "get", path: "/shipping-issues", tags: ["Report"], summary: "Shipping issues report (Admin)",
    responses: {
        200: { description: "Shipping issues", content: { "application/json": { schema: z.array(z.any()) } } },
        500: { description: "Error", content: { "application/json": { schema: errorSchema } } },
    },
});

const depositRoute = createRoute({
    method: "get", path: "/deposits", tags: ["Report"], summary: "Daily deposit/withdrawal summary (Admin)",
    responses: {
        200: { description: "Deposit summary", content: { "application/json": { schema: z.array(z.any()) } } },
        500: { description: "Error", content: { "application/json": { schema: errorSchema } } },
    },
});

export const ReportController = new OpenAPIHono<{ Variables: Variables }>();
ReportController.use("/*", authMiddleware);

ReportController.openapi(revenueRoute, async (c) => {
    return c.json(await reportService.revenueReport(), 200);
});

ReportController.openapi(categoriesRoute, async (c) => {
    return c.json(await reportService.popularCategoriesReport(), 200);
});

ReportController.openapi(shippingRoute, async (c) => {
    return c.json(await reportService.shippingIssuesReport(), 200);
});

ReportController.openapi(depositRoute, async (c) => {
    return c.json(await reportService.depositSummaryReport(), 200);
});
