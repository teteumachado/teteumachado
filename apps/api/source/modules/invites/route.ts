import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import { fromNodeHeaders } from 'better-auth/node'
import { auth } from '@workspace/auth'
import { z } from 'zod'
import { createElement } from 'react'

import { env } from '@config'
import { sendEmail } from '../../lib/email'
import { SystemInviteEmail } from '@workspace/transactional'
import * as service from './service'

const inviteCreateBody = z.object({
  email: z.string().email(),
})

const inviteCreateResponse = z.object({
  id: z.string(),
  email: z.string(),
  expiresAt: z.string(),
})

const inviteValidateResponse = z.object({
  valid: z.boolean(),
  email: z.string(),
})

const inviteValidateParams = z.object({
  token: z.string(),
})

export const invitesRoutes: FastifyPluginAsyncZod = async (app) => {
  app.route({
    method: 'POST',
    url: '/invites',
    schema: {
      body: inviteCreateBody,
      response: {
        201: inviteCreateResponse,
        401: z.object({ message: z.string() }),
        403: z.object({ message: z.string() }),
      },
    },
    handler: async (request, reply) => {
      const session = await auth.api.getSession({
        headers: fromNodeHeaders(request.headers),
      })

      if (!session) {
        return reply.status(401).send({ message: 'Unauthorized' })
      }

      const role = session.user.systemRole as string | undefined
      if (role !== 'OWNER' && role !== 'ADMIN') {
        return reply.status(403).send({ message: 'Forbidden' })
      }

      const { email } = request.body

      const invite = await service.createInvite({
        email,
        createdBy: session.user.id,
      })

      const inviteLink = `${env.PUBLIC_APP_URL}/register?invite=${invite.token}`

      await sendEmail({
        to: email,
        subject: 'Você foi convidado para acessar a plataforma',
        react: createElement(SystemInviteEmail, {
          inviteLink,
          invitedBy: session.user.name ?? 'Administrador',
        }),
      })

      return reply.status(201).send({
        id: invite.id,
        email: invite.email,
        expiresAt: invite.expiresAt.toISOString(),
      })
    },
  })

  app.route({
    method: 'GET',
    url: '/invites/:token',
    schema: {
      params: inviteValidateParams,
      response: {
        200: inviteValidateResponse,
        404: z.object({ message: z.string() }),
      },
    },
    handler: async (request, reply) => {
      const invite = await service.validateInviteToken(request.params.token)

      if (!invite) {
        return reply.status(404).send({
          message: 'Invite token is invalid or expired.',
        })
      }

      return { valid: true, email: invite.email }
    },
  })
}
