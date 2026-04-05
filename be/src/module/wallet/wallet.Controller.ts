import { OpenAPIHono, createRoute, z } from "@hono/zod-openapi";
import { walletService } from "./wallet.Service";
import { depositModel, withdrawModel } from "./wallet.Model";
import { authMiddleware, Variables } from "../auth/authController";
import { messageSchema, errorSchema } from "../../../libs/messageanderror";

const walletSchema = z.object({
    id: z.string(),
    balance: z.number(),
    userId: z.string(),
});

const transactionSchema = z.object({
    id: z.string(),
    type: z.string(),
    amount: z.number(),
    balanceAfter: z.number(),
    status: z.string(),
    note: z.string().nullable(),
    slipUrl: z.string().nullable(),
    createdAt: z.string(),
});

// GET /wallet
const getWalletRoute = createRoute({
    method: "get",
    path: "/",
    tags: ["Wallet"],
    summary: "Get my wallet",
    responses: {
        200: { description: "Wallet info", content: { "application/json": { schema: walletSchema } } },
        500: { description: "Error", content: { "application/json": { schema: errorSchema } } },
    },
});

// GET /wallet/transactions
const getTransactionsRoute = createRoute({
    method: "get",
    path: "/transactions",
    tags: ["Wallet"],
    summary: "Get transaction history",
    responses: {
        200: { description: "Transactions", content: { "application/json": { schema: z.array(transactionSchema) } } },
        500: { description: "Error", content: { "application/json": { schema: errorSchema } } },
    },
});

// POST /wallet/deposit
const depositRoute = createRoute({
    method: "post",
    path: "/deposit",
    tags: ["Wallet"],
    summary: "Request deposit (attach slip)",
    request: {
        body: { content: { "application/json": { schema: depositModel } }, required: true },
    },
    responses: {
        201: { description: "Deposit requested", content: { "application/json": { schema: transactionSchema } } },
        500: { description: "Error", content: { "application/json": { schema: errorSchema } } },
    },
});

// POST /wallet/withdraw
const withdrawRoute = createRoute({
    method: "post",
    path: "/withdraw",
    tags: ["Wallet"],
    summary: "Request withdrawal",
    request: {
        body: { content: { "application/json": { schema: withdrawModel } }, required: true },
    },
    responses: {
        201: { description: "Withdrawal requested", content: { "application/json": { schema: transactionSchema } } },
        500: { description: "Error", content: { "application/json": { schema: errorSchema } } },
    },
});

// GET /wallet/admin/transactions — ดึง pending transactions ทั้งหมด (Admin)
const getPendingTransactionsRoute = createRoute({
    method: "get",
    path: "/admin/transactions",
    tags: ["Wallet"],
    summary: "Get all pending transactions (Admin)",
    responses: {
        200: { description: "Pending transactions", content: { "application/json": { schema: z.array(z.any()) } } },
        500: { description: "Error", content: { "application/json": { schema: errorSchema } } },
    },
});

// PATCH /admin/wallet/transactions/:id
const approveTransactionRoute = createRoute({
    method: "patch",
    path: "/admin/transactions/:id",
    tags: ["Wallet"],
    summary: "Approve or reject deposit (Admin)",
    request: {
        params: z.object({ id: z.string() }),
        body: {
            content: { "application/json": { schema: z.object({ approve: z.boolean() }) } },
            required: true,
        },
    },
    responses: {
        200: { description: "Transaction updated", content: { "application/json": { schema: transactionSchema } } },
        500: { description: "Error", content: { "application/json": { schema: errorSchema } } },
    },
});

export const WalletController = new OpenAPIHono<{ Variables: Variables }>();

WalletController.use("/*", authMiddleware);

WalletController.openapi(getWalletRoute, async (c) => {
    const user = c.get("user");
    const wallet = await walletService.getWallet(user.id);
    return c.json(wallet, 200);
});

WalletController.openapi(getTransactionsRoute, async (c) => {
    const user = c.get("user");
    const txs = await walletService.getTransactions(user.id);
    return c.json(txs, 200);
});

WalletController.openapi(depositRoute, async (c) => {
    const user = c.get("user");
    const body = c.req.valid("json");
    const tx = await walletService.deposit(user.id, body);
    return c.json(tx, 201);
});

WalletController.openapi(withdrawRoute, async (c) => {
    const user = c.get("user");
    const body = c.req.valid("json");
    const tx = await walletService.withdraw(user.id, body);
    return c.json(tx, 201);
});

WalletController.openapi(getPendingTransactionsRoute, async (c) => {
    const txs = await walletService.getPendingTransactions();
    return c.json(txs, 200);
});

WalletController.openapi(approveTransactionRoute, async (c) => {
    const user = c.get("user");
    const { id } = c.req.valid("param");
    const { approve } = c.req.valid("json");
    const tx = await walletService.approveTransaction(id, user.id, approve);
    return c.json(tx, 200);
});
