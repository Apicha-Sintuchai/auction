import * as Minio from "minio";

export const minioClient = new Minio.Client({
    endPoint: process.env.MINIO_ENDPOINT ?? "127.0.0.1",
    port: parseInt(process.env.MINIO_PORT ?? "9000"),
    useSSL: process.env.MINIO_USE_SSL === "true",
    accessKey: process.env.MINIO_ACCESS_KEY ?? "admin",
    secretKey: process.env.MINIO_SECRET_KEY ?? "password123",
});

export const BUCKET = process.env.MINIO_BUCKET ?? "auction";

// Public URL สำหรับดึงรูป (เข้าถึงได้จากภายนอก)
export const MINIO_PUBLIC_URL = process.env.MINIO_PUBLIC_URL ?? "http://127.0.0.1:9000";
