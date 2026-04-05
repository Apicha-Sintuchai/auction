import { Hono } from "hono";
import { upgradeWebSocket, websocket } from "hono/bun";

export { websocket };
import { verify } from "hono/jwt";


type JWTPayload = { id: string; username: string };

interface WSContext {
    send: (data: string) => void;
    close: () => void;
}

class WsManager {
    // auctionId -> Map<userId, WSContext>
    private rooms = new Map<string, Map<string, WSContext>>();

    join(auctionId: string, userId: string, ws: WSContext) {
        if (!this.rooms.has(auctionId)) {
            this.rooms.set(auctionId, new Map());
        }
        this.rooms.get(auctionId)!.set(userId, ws);
    }

    leave(auctionId: string, userId: string) {
        this.rooms.get(auctionId)?.delete(userId);
        if (this.rooms.get(auctionId)?.size === 0) {
            this.rooms.delete(auctionId);
        }
    }

    broadcast(auctionId: string, data: object) {
        const room = this.rooms.get(auctionId);
        if (!room) return;
        const msg = JSON.stringify(data);
        for (const ws of room.values()) {
            try { ws.send(msg); } catch {}
        }
    }

    notifyUser(auctionId: string, userId: string, data: object) {
        const ws = this.rooms.get(auctionId)?.get(userId);
        if (ws) {
            try { ws.send(JSON.stringify(data)); } catch {}
        }
    }

    getRoomSize(auctionId: string) {
        return this.rooms.get(auctionId)?.size ?? 0;
    }
}

export const wsManager = new WsManager();

export const BidWsController = new Hono();

BidWsController.get(
    "/auction/:auctionId",
    upgradeWebSocket(async (c) => {
        const auctionId = c.req.param("auctionId");
        const token = c.req.query("token");

        let userId = "";
        let username = "";

        if (token) {
            try {
                const payload = await verify(
                    token,
                    process.env.JWT_SECRET!,
                    "HS256"
                ) as JWTPayload;
                userId = payload.id;
                username = payload.username;
            } catch {}
        }

        // ถ้าไม่มี token ให้ใช้ random id แทน (anonymous viewer — รับ broadcast ได้แต่ไม่ bid)
        const viewerId = userId || `anon_${crypto.randomUUID()}`;

        return {
            onOpen(_, ws) {
                wsManager.join(auctionId, viewerId, ws as unknown as WSContext);

                // แจ้งตัวเองว่าเข้าห้องสำเร็จ
                ws.send(JSON.stringify({
                    event: "JOINED",
                    auctionId,
                    viewers: wsManager.getRoomSize(auctionId),
                }));
            },

            onMessage(event, ws) {
                try {
                    const msg = JSON.parse(event.data.toString());
                    if (msg.type === "PING") {
                        ws.send(JSON.stringify({ event: "PONG" }));
                    }
                } catch {}
            },

            onClose() {
                wsManager.leave(auctionId, viewerId);
            },
        };
    })
);
