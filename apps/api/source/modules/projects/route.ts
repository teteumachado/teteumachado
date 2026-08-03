import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import { fromNodeHeaders } from 'better-auth/node'
import { auth } from '@workspace/auth'
import { z } from 'zod'

import {
  createProjectSchema,
  projectCanvasSchema,
  projectDetailResponseSchema,
  projectMembersListResponseSchema,
  projectParamsSchema,
  projectResponseSchema,
  tasksListResponseSchema,
  updateProjectCanvasSchema,
  updateProjectSchema,
} from '@workspace/transactional/schemas'
import * as service from './service'
import * as tasksService from '../tasks/service'

const unauthorizedResponse = z.object({
  message: z.string(),
})

const notFoundResponse = z.object({
  message: z.string(),
})

export const projectsRoutes: FastifyPluginAsyncZod = async (app) => {
  app.route({
    method: 'GET',
    url: '/projects',
    schema: {
      response: {
        200: z.array(projectResponseSchema),
        401: unauthorizedResponse,
      },
    },
    handler: async (_request, reply) => {
      const session = await auth.api.getSession({
        headers: fromNodeHeaders(_request.headers),
      })

      if (!session) {
        return reply.status(401).send({ message: 'Unauthorized' })
      }

      const projects = await service.listAllProjects()
      return projects
    },
  })

  app.route({
    method: 'POST',
    url: '/projects',
    schema: {
      body: createProjectSchema,
      response: {
        201: projectResponseSchema,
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

      const { project } = await service.createProject(
        request.body,
        session.user.id,
      )

      return reply.status(201).send(project)
    },
  })

  app.route({
    method: 'PATCH',
    url: '/projects/:id',
    schema: {
      params: projectParamsSchema,
      body: updateProjectSchema,
      response: {
        200: projectResponseSchema,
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

      const project = await service.updateProject(
        request.params.id,
        request.body,
      )

      if (!project) {
        return reply.status(404).send({ message: 'Project not found.' })
      }

      return project
    },
  })

  app.route({
    method: 'GET',
    url: '/projects/:id',
    schema: {
      params: projectParamsSchema,
      response: {
        200: projectDetailResponseSchema,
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

      const project = await service.getProjectById(request.params.id)

      if (!project) {
        return reply.status(404).send({ message: 'Project not found.' })
      }

      return project
    },
  })

  app.route({
    method: 'GET',
    url: '/projects/:id/tasks',
    schema: {
      params: projectParamsSchema,
      response: {
        200: tasksListResponseSchema,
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

      const project = await service.getProjectById(request.params.id)
      if (!project) {
        return reply.status(404).send({ message: 'Project not found.' })
      }

      return tasksService.listTasks({ projectId: request.params.id })
    },
  })

  app.route({
    method: 'GET',
    url: '/projects/:id/members',
    schema: {
      params: projectParamsSchema,
      response: {
        200: projectMembersListResponseSchema,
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

      const project = await service.getProjectById(request.params.id)
      if (!project) {
        return reply.status(404).send({ message: 'Project not found.' })
      }

      return service.listProjectMembers(request.params.id)
    },
  })

  app.route({
    method: 'GET',
    url: '/projects/:id/canvas',
    schema: {
      params: projectParamsSchema,
      response: {
        200: projectCanvasSchema.nullable(),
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

      return service.getProjectCanvas(request.params.id)
    },
  })

  app.route({
    method: 'PUT',
    url: '/projects/:id/canvas',
    schema: {
      params: projectParamsSchema,
      body: updateProjectCanvasSchema,
      response: {
        200: projectCanvasSchema,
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

      const project = await service.getProjectById(request.params.id)

      if (!project) {
        return reply.status(404).send({ message: 'Project not found.' })
      }

      return service.upsertProjectCanvas(request.params.id, request.body.scene)
    },
  })
}
