import { z } from 'zod'

const userSchema = z.object({
  id: z.string(),
  email: z.string(),
  name: z.string(),
  image: z.string().nullable(),
  emailVerified: z.boolean(),
  createdAt: z.string(),
  updatedAt: z.string(),
})

const sessionSchema = z.object({
  id: z.string(),
  userId: z.string(),
  expiresAt: z.string(),
  token: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
  ipAddress: z.string().nullable(),
  userAgent: z.string().nullable(),
})

const bodyEmailPassword = z.object({
  email: z.string(),
  password: z.string(),
  callbackURL: z.string().optional(),
  rememberMe: z.boolean().optional(),
})

const bodyEmailOnly = z.object({
  email: z.string(),
  redirectTo: z.string().optional(),
})

const bodyNewPassword = z.object({
  newPassword: z.string(),
  token: z.string().optional(),
})

export const signInSchema = {
  body: bodyEmailPassword,
  response: {
    200: z.object({
      redirect: z.boolean(),
      token: z.string(),
      url: z.string().nullable(),
      user: userSchema,
    }),
  },
}

export const signUpSchema = {
  body: z.object({
    name: z.string(),
    email: z.string(),
    password: z.string(),
    image: z.string().optional(),
    callbackURL: z.string().optional(),
    rememberMe: z.boolean().optional(),
    inviteToken: z.string(),
  }),
  response: {
    200: z.object({
      token: z.string().nullable(),
      user: userSchema,
    }),
  },
}

export const sessionSchemaDef = {
  response: {
    200: z.union([
      z.object({
        session: sessionSchema,
        user: userSchema,
      }),
      z.null(),
    ]),
  },
}

export const signOutSchema = {
  response: {
    200: z.object({
      success: z.boolean(),
    }),
  },
}

export const requestPasswordResetSchema = {
  body: bodyEmailOnly,
  response: {
    200: z.object({
      status: z.boolean(),
      message: z.string(),
    }),
  },
}

export const resetPasswordSchema = {
  body: bodyNewPassword,
  response: {
    200: z.object({
      status: z.boolean(),
    }),
  },
}

export const sendVerificationEmailSchema = {
  body: z.object({
    email: z.string(),
    callbackURL: z.string().optional(),
  }),
  response: {
    200: z.object({
      status: z.boolean(),
    }),
  },
}

export const verifyEmailSchema = {
  querystring: z.object({
    token: z.string(),
    callbackURL: z.string().optional(),
  }),
  response: {
    200: z.object({
      user: userSchema,
      status: z.boolean(),
    }),
  },
}
