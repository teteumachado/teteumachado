import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify'
import { auth } from '@workspace/auth'
import { toNodeHandler } from 'better-auth/node'
import { db, schema } from '@workspace/database'
import { eq, and, gt } from 'drizzle-orm'
import {
  signInSchema,
  signUpSchema,
  sessionSchemaDef,
  signOutSchema,
  requestPasswordResetSchema,
  resetPasswordSchema,
  sendVerificationEmailSchema,
  verifyEmailSchema,
} from '../lib/auth-schemas'
import type { z } from 'zod'

const authHandler = toNodeHandler(auth)

const rateLimit = { max: 10, timeWindow: '1 minute' }

async function handleAuth(request: FastifyRequest, reply: FastifyReply) {
  ;(request.raw as unknown as Record<string, unknown>).body = request.body

  const origin = request.headers.origin
  if (origin) {
    reply.raw.setHeader('Access-Control-Allow-Origin', origin)
    reply.raw.setHeader('Access-Control-Allow-Credentials', 'true')
    reply.raw.setHeader(
      'Access-Control-Allow-Methods',
      'GET, HEAD, POST, PUT, DELETE, PATCH, OPTIONS',
    )
    reply.raw.setHeader(
      'Access-Control-Allow-Headers',
      'Content-Type, Authorization',
    )
  }

  await authHandler(request.raw, reply.raw)
}

async function validateInviteForSignUp(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  const { inviteToken, email } = request.body as {
    inviteToken: string
    email: string
  }

  const now = new Date()

  const invite = await db.query.systemInvite.findFirst({
    where: and(
      eq(schema.systemInvite.token, inviteToken),
      gt(schema.systemInvite.expiresAt, now),
    ),
  })

  if (!invite) {
    return reply.status(400).send({
      message: 'Invalid or expired invite token.',
    })
  }

  if (invite.useCount >= invite.maxUses) {
    return reply.status(400).send({
      message: 'Invite token has already been used.',
    })
  }

  if (invite.email !== email) {
    return reply.status(400).send({
      message: 'Invite token does not match the provided email.',
    })
  }
}

export async function authPlugin(app: FastifyInstance) {
  const routes = [
    { method: 'POST' as const, path: '/auth/sign-in/email', schema: signInSchema },
    { method: 'GET' as const, path: '/auth/get-session', schema: sessionSchemaDef },
    { method: 'POST' as const, path: '/auth/get-session', schema: sessionSchemaDef },
    { method: 'POST' as const, path: '/auth/sign-out', schema: signOutSchema },
    { method: 'POST' as const, path: '/auth/request-password-reset', schema: requestPasswordResetSchema },
    { method: 'POST' as const, path: '/auth/reset-password', schema: resetPasswordSchema },
    { method: 'POST' as const, path: '/auth/send-verification-email', schema: sendVerificationEmailSchema },
    { method: 'GET' as const, path: '/auth/verify-email', schema: verifyEmailSchema },
    {
      method: 'POST' as const,
      path: '/auth/sign-up/email',
      schema: signUpSchema,
      preHandler: validateInviteForSignUp,
    },
  ]

  for (const route of routes) {
    app.route({
      method: route.method,
      url: route.path,
      schema: route.schema,
      config: { rateLimit },
      preHandler: (route as { preHandler?: typeof validateInviteForSignUp }).preHandler,
      handler: handleAuth,
    })
  }

  app.all('/auth/*', handleAuth)
}
