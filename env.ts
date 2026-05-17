import { createEnv } from "@t3-oss/env-nextjs";
import { z } from "zod";
import { S3 } from "./lib/s3-client";

export const env = createEnv({
  server: {
    DATABASE_URL: z.string().includes("postgres", {
      message: "Invalid postgres connection string",
    }),
    S3_UPLOADS_BUCKET: z.string().min(1),
    S3_UPLOADS_REGION: z.string().min(1).default("auto"),
    S3_UPLOADS_ENDPOINT: z.string(),
    S3_ACCESS_KEY: z.string().min(1),
    S3_SECRET_KEY: z.string().min(1),
    S3_UPLOADS_HOST: z.string(),
    MPESA_CONSUMER_KEY: z.string().min(1),
    MPESA_CONSUMER_SECRET: z.string().min(1),
    MPESA_SHORTCODE: z.string().optional(),
    MPESA_PASSKEY: z.string().optional(),
    MPESA_ENVIRONMENT: z.enum(["sandbox", "production"]).default("sandbox"),
    MPESA_MOCK_MODE: z.string().optional(),
    PAYSTACK_SECRET_KEY: z.string().min(1),
    PAYSTACK_PUBLIC_KEY: z.string().min(1),
  },

  client: {
    NEXT_PUBLIC_APP_URL: z.string().url().optional(),
    NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY: z.string().min(1),
  },

  runtimeEnv: {
    DATABASE_URL: process.env.DATABASE_URL,
    S3_UPLOADS_BUCKET: process.env.S3_UPLOADS_BUCKET,
    S3_UPLOADS_REGION: process.env.S3_UPLOADS_REGION,
    S3_UPLOADS_ENDPOINT: process.env.S3_UPLOADS_ENDPOINT,
    S3_ACCESS_KEY: process.env.S3_ACCESS_KEY,
    S3_SECRET_KEY: process.env.S3_SECRET_KEY,
    S3_UPLOADS_HOST: process.env.S3_UPLOADS_HOST,
    MPESA_CONSUMER_KEY: process.env.MPESA_CONSUMER_KEY,
    MPESA_CONSUMER_SECRET: process.env.MPESA_CONSUMER_SECRET,
    MPESA_SHORTCODE: process.env.MPESA_SHORTCODE,
    MPESA_PASSKEY: process.env.MPESA_PASSKEY,
    MPESA_ENVIRONMENT: process.env.MPESA_ENVIRONMENT,
    MPESA_MOCK_MODE: process.env.MPESA_MOCK_MODE,
    PAYSTACK_SECRET_KEY: process.env.PAYSTACK_SECRET_KEY,
    PAYSTACK_PUBLIC_KEY: process.env.PAYSTACK_PUBLIC_KEY,
    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
    NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY: process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY,
  },
});
