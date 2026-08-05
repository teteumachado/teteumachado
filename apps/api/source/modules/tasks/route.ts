import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import { fromNodeHeaders } from 'better-auth/node'
import { auth } from '@workspace/auth'
import { z } from 'zod'

import {
  createTaskSchema,
  taskParamsSchema,
  taskResponseSchema,
  tasksListResponseSchema,
  tasksQuerySchema,
  updateTaskSchema,
} from '@workspace/transactional/schemas'
import * as service from './service'
import { requireProjectRole } from '../projects/permissions'

const unauthorizedResponse = z.object({
  message: z.string(),
})

const notFoundResponse = z.object({
  message: z.string(),
})

const forbiddenResponse = z.object({
  message: z.string(),
})

const badRequestResponse = z.object({
  message: z.string(),
})

export const tasksRoutes: FastifyPluginAsyncZod = async (app) => {
  app.route({
    method: 'GET',
    url: '/tasks',
    schema: {
      querystring: tasksQuerySchema,
      response: {
        200: tasksListResponseSchema,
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

      return service.listTasks(
        request.query,
        session.user.id,
        session.user.systemRole,
      )
    },
  })

  app.route({
    method: 'POST',
    url: '/tasks',
    schema: {
      body: createTaskSchema,
      response: {
        201: taskResponseSchema,
        400: badRequestResponse,
        401: unauthorizedResponse,
        403: forbiddenResponse,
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

      const { projectId } = request.body
      const { access } = await requireProjectRole(
        projectId,
        session.user.id,
        session.user.systemRole,
        'editor',
      )

      if (access === 'none') {
        return reply.status(404).send({ message: 'Project not found.' })
      }
      if (access === 'forbidden') {
        return reply.status(403).send({ message: 'Forbidden.' })
      }

      const { assigneeId } = request.body
      if (assigneeId) {
        const isMember = await service.isProjectMember(projectId, assigneeId)
        if (!isMember) {
          return reply
            .status(400)
            .send({ message: 'Assignee is not a project member.' })
        }
      }

      const task = await service.createTask(request.body)
      return reply.status(201).send(task)
    },
  })

  app.route({
    method: 'PATCH',
    url: '/tasks/:id',
    schema: {
      params: taskParamsSchema,
      body: updateTaskSchema,
      response: {
        200: taskResponseSchema,
        400: badRequestResponse,
        401: unauthorizedResponse,
        403: forbiddenResponse,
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

      const existing = await service.getTaskById(request.params.id)
      if (!existing) {
        return reply.status(404).send({ message: 'Task not found.' })
      }

      const { access } = await requireProjectRole(
        existing.projectId,
        session.user.id,
        session.user.systemRole,
        'editor',
      )

      if (access === 'none') {
        return reply.status(404).send({ message: 'Task not found.' })
      }
      if (access === 'forbidden') {
        return reply.status(403).send({ message: 'Forbidden.' })
      }

      const { assigneeId } = request.body
      if (assigneeId) {
        const isMember = await service.isProjectMember(
          existing.projectId,
          assigneeId,
        )
        if (!isMember) {
          return reply
            .status(400)
            .send({ message: 'Assignee is not a project member.' })
        }
      }

      const task = await service.updateTask(request.params.id, request.body)
      if (!task) {
        return reply.status(404).send({ message: 'Task not found.' })
      }

      return task
    },
  })

  app.route({
    method: 'DELETE',
    url: '/tasks/:id',
    schema: {
      params: taskParamsSchema,
      response: {
        204: z.void(),
        401: unauthorizedResponse,
        403: forbiddenResponse,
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

      const existing = await service.getTaskById(request.params.id)
      if (!existing) {
        return reply.status(404).send({ message: 'Task not found.' })
      }

      const { access } = await requireProjectRole(
        existing.projectId,
        session.user.id,
        session.user.systemRole,
        'editor',
      )

      if (access === 'none') {
        return reply.status(404).send({ message: 'Task not found.' })
      }
      if (access === 'forbidden') {
        return reply.status(403).send({ message: 'Forbidden.' })
      }

      const deleted = await service.deleteTask(request.params.id)

      if (!deleted) {
        return reply.status(404).send({ message: 'Task not found.' })
      }

      return reply.status(204).send()
    },
  })
}
