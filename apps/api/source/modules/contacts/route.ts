import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import { fromNodeHeaders } from 'better-auth/node'
import { auth } from '@workspace/auth'
import { z } from 'zod'

import {
  createContactSchema,
  updateContactSchema,
  contactResponseSchema,
  contactParamsSchema,
  contactsListResponseSchema,
} from '@workspace/transactional/schemas'
import * as service from './service'

const unauthorizedResponse = z.object({
  message: z.string(),
})

const notFoundResponse = z.object({
  message: z.string(),
})

export const contactsRoutes: FastifyPluginAsyncZod = async (app) => {
  app.route({
    method: 'GET',
    url: '/contacts',
    schema: {
      response: {
        200: contactsListResponseSchema,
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

      return service.listContacts(session.user.id)
    },
  })

  app.route({
    method: 'POST',
    url: '/contacts',
    schema: {
      body: createContactSchema,
      response: {
        201: contactResponseSchema,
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

      const contact = await service.createContact(request.body, session.user.id)

      return reply.status(201).send(contact)
    },
  })

  app.route({
    method: 'PATCH',
    url: '/contacts/:id',
    schema: {
      params: contactParamsSchema,
      body: updateContactSchema,
      response: {
        200: contactResponseSchema,
        401: unauthorizedResponse,
        404: notFoundResponse,
      },
    },
    handler: async (request, reply) => {
      const session = await auth.api.getSession({
        headers: fromNodeHeaders(request.headers),
      })

      if (!session) {
        return reply.status(401).send({ message: 'Unauthorized' })
      }

      const contact = await service.updateContact(
        request.params.id,
        session.user.id,
        request.body,
      )

      if (!contact) {
        return reply.status(404).send({ message: 'Contact not found.' })
      }

      return contact
    },
  })

  app.route({
    method: 'DELETE',
    url: '/contacts/:id',
    schema: {
      params: contactParamsSchema,
      response: {
        204: z.void(),
        401: unauthorizedResponse,
        404: notFoundResponse,
      },
    },
    handler: async (request, reply) => {
      const session = await auth.api.getSession({
        headers: fromNodeHeaders(request.headers),
      })

      if (!session) {
        return reply.status(401).send({ message: 'Unauthorized' })
      }

      const deleted = await service.deleteContact(
        request.params.id,
        session.user.id,
      )

      if (!deleted) {
        return reply.status(404).send({ message: 'Contact not found.' })
      }

      return reply.status(204).send()
    },
  })
}
