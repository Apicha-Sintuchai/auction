import { db } from "../../db";
import type { LoginBodyType } from './authModel'

abstract class AuthService {
    static async register(data: {
        username: string;
        email: string;
        password: string;
        phonenumber: string;
    }) {
        const finduserandemail = await db.user.findFirst({
            where: {
                OR: [
                    { username: data.username },
                    { email: data.email },
                    { phonenumber: data.phonenumber },
                ]
            }
        })

        if (finduserandemail) {
            throw new Error("username หรือ email หรือ เบอร์ มีอยู่แล้ว")
        }
        const hashedPassword = await Bun.password.hash(data.password);


        const user = await db.user.create({
            data: {
                username: data.username,
                email: data.email,
                password: hashedPassword,
                phonenumber: data.phonenumber,
                wallet: {
                    create: { balance: 0 },
                },
            },
            select: {
                id: true,
                username: true,
                email: true,
                phonenumber: true,
                role: true,
                kycStatus: true,
                createdAt: true,
            },
        });

        return user;

    }


    static async login(data: LoginBodyType) {
        const user = await db.user.findFirst({
            where: { username: data.username },
            select: { id: true, username: true, password: true }
        })

        if (!user) {
            throw new Error("ไม่พบผู้ใช้งาน")
        }

        const verifypassword = await Bun.password.verify(data.password, user.password)

        if (!verifypassword) {
            throw new Error("รหัสผ่านไม่ถูกต้อง")
        }

        return { id: user.id, username: user.username }
    }
}

export { AuthService };
