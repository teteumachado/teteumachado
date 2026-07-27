import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import { fromNodeHeaders } from 'better-auth/node'
import { auth } from '@workspace/auth'
import { z } from 'zod'

import {
  usersListResponseSchema,
  userResponseSchema,
  updateUserRoleBodySchema,
  updateUserRoleParamsSchema,
  deleteUserParamsSchema,
} from '@workspace/transactional/schemas'
import * as service from './service'

const unauthorizedResponse = z.object({
  message: z.string(),
})

const forbiddenResponse = z.object({
  message: z.string(),
})

const notFoundResponse = z.object({
  message: z.string(),
})

const badRequestResponse = z.object({
  message: z.string(),
})

async function requireOwner(request: { headers: { [key: string]: string | string[] | undefined } }) {
  const session = await auth.api.getSession({
    headers: fromNodeHeaders(request.headers),
  })

  if (!session) {
    return { session: null, isOwner: false }
  }

  const isOwner = session.user.systemRole === 'OWNER'
  return { session, isOwner }
}

export const usersRoutes: FastifyPluginAsyncZod = async (app) => {
  app.route({
    method: 'GET',
    url: '/users',
    schema: {
      response: {
        200: usersListResponseSchema,
        401: unauthorizedResponse,
      },
    },
    handler: async (request, reply) => {
      const session = await auth.api.getSession({
        headers: fromNodeHeaders(request.headers),
      })

      if (!session) {
        return reply.status(401).send({ message: 'Unauthorized' })
      }

      const users = await service.listUsers()
      return users
    },
  })

  app.route({
    method: 'PUT',
    url: '/users/:id/role',
    schema: {
      params: updateUserRoleParamsSchema,
      body: updateUserRoleBodySchema,
      response: {
        200: userResponseSchema,
        401: unauthorizedResponse,
        403: forbiddenResponse,
        404: notFoundResponse,
        400: badRequestResponse,
      },
    },
    handler: async (request, reply) => {
      const { session, isOwner } = await requireOwner(request)

      if (!session) {
        return reply.status(401).send({ message: 'Unauthorized' })
      }

      if (!isOwner) {
        return reply.status(403).send({ message: 'Forbidden' })
      }

      const { id } = request.params
      const { role } = request.body

      if (id === session.user.id) {
        return reply
          .status(400)
          .send({ message: 'Cannot change your own role.' })
      }

      const user = await service.getUserById(id)
      if (!user) {
        return reply.status(404).send({ message: 'User not found.' })
      }

      const updated = await service.updateUserRole(id, role)
      if (!updated) {
        return reply.status(404).send({ message: 'User not found.' })
      }

      return updated
    },
  })

  app.route({
    method: 'DELETE',
    url: '/users/:id',
    schema: {
      params: deleteUserParamsSchema,
      response: {
        204: z.void(),
        401: unauthorizedResponse,
        403: forbiddenResponse,
        404: notFoundResponse,
        400: badRequestResponse,
      },
    },
    handler: async (request, reply) => {
      const { session, isOwner } = await requireOwner(request)

      if (!session) {
        return reply.status(401).send({ message: 'Unauthorized' })
      }

      if (!isOwner) {
        return reply.status(403).send({ message: 'Forbidden' })
      }

      const { id } = request.params

      if (id === session.user.id) {
        return reply.status(400).send({ message: 'Cannot delete yourself.' })
      }

      const user = await service.getUserById(id)
      if (!user) {
        return reply.status(404).send({ message: 'User not found.' })
      }

      if (user.systemRole === 'OWNER') {
        const hasOtherOwner = await service.ensureAtLeastOneOwner(id)
        if (!hasOtherOwner) {
          return reply
            .status(400)
            .send({ message: 'Cannot remove the only owner.' })
        }
      }

      const deleted = await service.deleteUser(id)
      if (!deleted) {
        return reply.status(404).send({ message: 'User not found.' })
      }

      return reply.status(204).send()
    },
  })
}
