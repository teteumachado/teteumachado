import { z } from 'zod'

const envSchema = z.object({
  NODE_ENV: z
    .enum(['development', 'test', 'production'])
    .default('development'),
  PORT: z.coerce.number(),
  BETTER_AUTH_SECRET: z.string().min(32),
  BETTER_AUTH_URL: z.string().url(),
  CORS_ORIGIN: z.string().default('http://localhost:3000'),
  BETTER_AUTH_TRUSTED_ORIGINS: z.string().optional(),
  RESEND_API_KEY: z.string(),
  EMAIL_FROM: z.string(),
  PUBLIC_APP_URL: z.string().url(),
})

export const env = envSchema.parse(process.env)
