import { db } from "../../db";
import { setCommissionType } from "./commission.Model";

export abstract class commissionService {

    static async getCurrent() {
        const rate = await db.commissionRate.findFirst({ where: { isActive: true }, orderBy: { effectiveFrom: "desc" } });
        if (!rate) throw new Error("ยังไม่มีการตั้งค่า commission");
        return rate;
    }

    static async setRate(body: setCommissionType) {
        // ปิด rate เดิม
        await db.commissionRate.updateMany({ where: { isActive: true }, data: { isActive: false } });

        return db.commissionRate.create({
            data: { percentage: body.percentage, isActive: true },
        });
    }
}
