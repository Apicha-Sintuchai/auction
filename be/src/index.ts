import { OpenAPIHono } from "@hono/zod-openapi";
import { swaggerUI } from "@hono/swagger-ui";
import { AuthController } from "./module/auth/authController";
import { CategoryController } from "./module/admin/category/catagory.Controller";
import { ProductController } from "./module/product/product.Controller";
import { WalletController } from "./module/wallet/wallet.Controller";
import { AuctionController } from "./module/auction/auction.Controller";
import { BidController } from "./module/bid/bid.Controller";
import { BidWsController, websocket } from "./module/bid/bid.ws";
import { UserController } from "./module/user/user.Controller";
import { OrderController } from "./module/order/order.Controller";
import { ShippingController } from "./module/shipping/shipping.Controller";
import { CommissionController } from "./module/commission/commission.Controller";
import { TicketController } from "./module/ticket/ticket.Controller";
import { NotificationController } from "./module/notification/notification.Controller";
import { ReportController } from "./module/admin/report/report.Controller";
import { startScheduler } from "./scheduler";

const app = new OpenAPIHono().basePath("/api");

startScheduler();

app.get("/", (c) => c.text("Hello Hono"));
app.route("/auth", AuthController);
app.route("/admin/categories", CategoryController);
app.route("/products", ProductController);
app.route("/wallet", WalletController);
app.route("/auctions", AuctionController);
app.route("/bids", BidController);
app.route("/ws", BidWsController);
app.route("/users", UserController);
app.route("/orders", OrderController);
app.route("/shipping", ShippingController);
app.route("/admin/commission", CommissionController);
app.route("/tickets", TicketController);
app.route("/notifications", NotificationController);
app.route("/admin/reports", ReportController);

app.doc("/doc", {
    openapi: "3.0.0",
    info: {
        version: "1.0.0",
        title: "Auction API",
    },
});

app.get("/swagger", swaggerUI({ url: "/api/doc" }));

app.onError((err, c) => {
    return c.json({ message: err.message }, 500);
});

export default {
    port: 5000,
    hostname: "127.0.0.1",
    fetch: app.fetch,
    websocket,
};
