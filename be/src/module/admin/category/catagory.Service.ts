import { db } from "../../../db";
import { createCatagoryType } from "./catagory.Model";


export abstract class catagoryService {
    static async getCatagory() {
        const result = await db.category.findMany({
            include: {
                products: true
            }
        })


        return result
    }

    static async createCatagory(body: createCatagoryType) {

        if (!body) {
            throw new Error("ต้องการ ชื่อ")
        }

        const result = await db.category.create({
            data: {
                name: body.name
            }
        })

        if (!result) {
            throw new Error("ไม่สามารถสร้างข้อมูลได้ การุณาลองใหม่")
        }


        return "สร้างข้อมูลสำเร็จ"

    }

    static async editCatagory(id: string, body: createCatagoryType) {

        if (!body && !body) {
            throw new Error("ต้องการ ชื่อ")
        }

        const result = await db.category.update({
            where: {
                id: id
            },
            data: {
                name: body.name
            }
        })

        if (!result) {
            throw new Error("ไม่สามารถแก้ไขข้อมูลได้ การุณาลองใหม่")
        }

        return "แก้ไขข้อมูลสำคัญ"
    }

    static async deleteCatagory(id: string) {
        const result = await db.category.delete({
            where: {
                id: id
            }
        })

        if (!result) {
            throw new Error("ไม่สามารถลบข้อมูลได้ การุณาลองใหม่")
        }

        return "ลบข้อมูลสำเร็จ"
    }



}