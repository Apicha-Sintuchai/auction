import { db } from "../../db";
import { addCarrierType, addRateType } from "./shipping.Model";

export abstract class shippingService {

    static async getCarriers() {
        return db.shippingCarrier.findMany({ orderBy: { name: "asc" } });
    }

    static async getRatesByCarrier(carrierId: string) {
        const carrier = await db.shippingCarrier.findUnique({ where: { id: carrierId } });
        if (!carrier) throw new Error("ไม่พบบริษัทขนส่ง");
        return db.shippingRate.findMany({ where: { carrierId }, orderBy: { minWeightKg: "asc" } });
    }

    static async addCarrier(body: addCarrierType) {
        return db.shippingCarrier.create({ data: body });
    }

    static async addRate(body: addRateType) {
        const carrier = await db.shippingCarrier.findUnique({ where: { id: body.carrierId } });
        if (!carrier) throw new Error("ไม่พบบริษัทขนส่ง");
        if (body.minWeightKg >= body.maxWeightKg) throw new Error("น้ำหนักขั้นต่ำต้องน้อยกว่าสูงสุด");
        return db.shippingRate.create({ data: body });
    }
}
