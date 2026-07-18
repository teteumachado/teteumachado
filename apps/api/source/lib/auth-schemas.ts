const user = {
  type: 'object',
  properties: {
    id: { type: 'string' },
    email: { type: 'string' },
    name: { type: 'string' },
    image: { type: 'string', nullable: true },
    emailVerified: { type: 'boolean' },
    createdAt: { type: 'string' },
    updatedAt: { type: 'string' },
  },
} as const

export const signInSchema = {
  body: {
    type: 'object',
    required: ['email', 'password'],
    properties: {
      email: { type: 'string' },
      password: { type: 'string' },
      callbackURL: { type: 'string' },
      rememberMe: { type: 'boolean' },
    },
  },
  response: {
    200: {
      type: 'object',
      properties: {
        redirect: { type: 'boolean' },
        token: { type: 'string' },
        url: { type: 'string', nullable: true },
        user,
      },
    },
  },
} as const

export const signUpSchema = {
  body: {
    type: 'object',
    required: ['name', 'email', 'password'],
    properties: {
      name: { type: 'string' },
      email: { type: 'string' },
      password: { type: 'string' },
      image: { type: 'string' },
      callbackURL: { type: 'string' },
      rememberMe: { type: 'boolean' },
    },
  },
  response: {
    200: {
      type: 'object',
      properties: {
        token: { type: 'string', nullable: true },
        user,
      },
    },
  },
} as const

export const sessionSchema = {
  response: {
    200: {
      oneOf: [
        {
          type: 'object',
          properties: {
            session: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                userId: { type: 'string' },
                expiresAt: { type: 'string' },
                token: { type: 'string' },
                createdAt: { type: 'string' },
                updatedAt: { type: 'string' },
                ipAddress: { type: 'string', nullable: true },
                userAgent: { type: 'string', nullable: true },
              },
            },
            user,
          },
        },
        { type: 'null' },
      ],
    },
  },
} as const

export const signOutSchema = {
  response: {
    200: {
      type: 'object',
      properties: {
        success: { type: 'boolean' },
      },
    },
  },
} as const

export const requestPasswordResetSchema = {
  body: {
    type: 'object',
    required: ['email'],
    properties: {
      email: { type: 'string' },
      redirectTo: { type: 'string' },
    },
  },
  response: {
    200: {
      type: 'object',
      properties: {
        status: { type: 'boolean' },
        message: { type: 'string' },
      },
    },
  },
} as const

export const resetPasswordSchema = {
  body: {
    type: 'object',
    required: ['newPassword'],
    properties: {
      newPassword: { type: 'string' },
      token: { type: 'string' },
    },
  },
  response: {
    200: {
      type: 'object',
      properties: {
        status: { type: 'boolean' },
      },
    },
  },
} as const

export const sendVerificationEmailSchema = {
  body: {
    type: 'object',
    required: ['email'],
    properties: {
      email: { type: 'string' },
      callbackURL: { type: 'string' },
    },
  },
  response: {
    200: {
      type: 'object',
      properties: {
        status: { type: 'boolean' },
      },
    },
  },
} as const

export const verifyEmailSchema = {
  querystring: {
    type: 'object',
    required: ['token'],
    properties: {
      token: { type: 'string' },
      callbackURL: { type: 'string' },
    },
  },
  response: {
    200: {
      type: 'object',
      properties: {
        user,
        status: { type: 'boolean' },
      },
    },
  },
} as const
