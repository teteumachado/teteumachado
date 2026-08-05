import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import { fromNodeHeaders } from 'better-auth/node'
import { auth } from '@workspace/auth'
import { z } from 'zod'

import {
  contactsListResponseSchema,
  createProjectMemberSchema,
  createProjectSchema,
  projectCanvasSchema,
  projectDetailResponseSchema,
  projectMemberParamsSchema,
  projectMemberResponseSchema,
  projectMembersListResponseSchema,
  projectParamsSchema,
  projectResponseSchema,
  tasksListResponseSchema,
  updateProjectCanvasSchema,
  updateProjectMemberRoleSchema,
  updateProjectOwnerSchema,
  updateProjectSchema,
} from '@workspace/transactional/schemas'
import * as service from './service'
import { getProjectRole, requireProjectRole } from './permissions'
import * as tasksService from '../tasks/service'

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

const toMessage = (err: unknown) =>
  err instanceof Error ? err.message : 'Bad request.'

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

      return service.listAllProjects(
        session.user.id,
        session.user.systemRole,
      )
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

      return reply
        .status(201)
        .send(service.enrichProject(project, 'owner', session.user.systemRole))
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

      const { access, role } = await requireProjectRole(
        request.params.id,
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

      const project = await service.updateProject(
        request.params.id,
        request.body,
      )

      if (!project) {
        return reply.status(404).send({ message: 'Project not found.' })
      }

      return service.enrichProject(project, role, session.user.systemRole)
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

      const { access, role } = await requireProjectRole(
        request.params.id,
        session.user.id,
        session.user.systemRole,
        'viewer',
      )

      if (access === 'none') {
        return reply.status(404).send({ message: 'Project not found.' })
      }

      const project = await service.getProjectById(request.params.id)

      if (!project) {
        return reply.status(404).send({ message: 'Project not found.' })
      }

      return service.enrichProject(project, role, session.user.systemRole)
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

      const { access } = await requireProjectRole(
        request.params.id,
        session.user.id,
        session.user.systemRole,
        'viewer',
      )

      if (access === 'none') {
        return reply.status(404).send({ message: 'Project not found.' })
      }

      return tasksService.listTasks(
        { projectId: request.params.id },
        session.user.id,
        session.user.systemRole,
      )
    },
  })

  app.route({
    method: 'GET',
    url: '/projects/:id/contacts',
    schema: {
      params: projectParamsSchema,
      response: {
        200: contactsListResponseSchema,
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

      const { access } = await requireProjectRole(
        request.params.id,
        session.user.id,
        session.user.systemRole,
        'viewer',
      )

      if (access === 'none') {
        return reply.status(404).send({ message: 'Project not found.' })
      }

      return service.listProjectContacts(request.params.id)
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

      const { access } = await requireProjectRole(
        request.params.id,
        session.user.id,
        session.user.systemRole,
        'viewer',
      )

      if (access === 'none') {
        return reply.status(404).send({ message: 'Project not found.' })
      }

      return service.listProjectMembers(request.params.id)
    },
  })

  app.route({
    method: 'POST',
    url: '/projects/:id/members',
    schema: {
      params: projectParamsSchema,
      body: createProjectMemberSchema,
      response: {
        201: projectMemberResponseSchema,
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

      const { access } = await requireProjectRole(
        request.params.id,
        session.user.id,
        session.user.systemRole,
        'admin',
      )

      if (access === 'none') {
        return reply.status(404).send({ message: 'Project not found.' })
      }
      if (access === 'forbidden') {
        return reply.status(403).send({ message: 'Forbidden.' })
      }

      try {
        const member = await service.addProjectMember(
          request.params.id,
          request.body.userId,
        )
        return reply.status(201).send(member)
      } catch (err) {
        return reply.status(400).send({ message: toMessage(err) })
      }
    },
  })

  app.route({
    method: 'PATCH',
    url: '/projects/:id/members/:memberId',
    schema: {
      params: projectMemberParamsSchema,
      body: updateProjectMemberRoleSchema,
      response: {
        200: projectMemberResponseSchema,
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

      const { access } = await requireProjectRole(
        request.params.id,
        session.user.id,
        session.user.systemRole,
        'admin',
      )

      if (access === 'none') {
        return reply.status(404).send({ message: 'Project not found.' })
      }
      if (access === 'forbidden') {
        return reply.status(403).send({ message: 'Forbidden.' })
      }

      try {
        const member = await service.updateProjectMemberRole(
          request.params.id,
          request.params.memberId,
          request.body.role,
        )

        if (!member) {
          return reply.status(404).send({ message: 'Member not found.' })
        }

        return member
      } catch (err) {
        return reply.status(400).send({ message: toMessage(err) })
      }
    },
  })

  app.route({
    method: 'DELETE',
    url: '/projects/:id/members/:memberId',
    schema: {
      params: projectMemberParamsSchema,
      response: {
        204: z.void(),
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

      const { access } = await requireProjectRole(
        request.params.id,
        session.user.id,
        session.user.systemRole,
        'admin',
      )

      if (access === 'none') {
        return reply.status(404).send({ message: 'Project not found.' })
      }
      if (access === 'forbidden') {
        return reply.status(403).send({ message: 'Forbidden.' })
      }

      try {
        const deleted = await service.removeProjectMember(
          request.params.id,
          request.params.memberId,
        )

        if (!deleted) {
          return reply.status(404).send({ message: 'Member not found.' })
        }

        return reply.status(204).send()
      } catch (err) {
        return reply.status(400).send({ message: toMessage(err) })
      }
    },
  })

  app.route({
    method: 'PUT',
    url: '/projects/:id/owner',
    schema: {
      params: projectParamsSchema,
      body: updateProjectOwnerSchema,
      response: {
        200: projectResponseSchema,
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

      const { access } = await requireProjectRole(
        request.params.id,
        session.user.id,
        session.user.systemRole,
        'owner',
      )

      if (access === 'none') {
        return reply.status(404).send({ message: 'Project not found.' })
      }
      if (access === 'forbidden') {
        return reply.status(403).send({ message: 'Forbidden.' })
      }

      try {
        const project = await service.transferProjectOwnership(
          request.params.id,
          request.body.ownerId,
        )

        if (!project) {
          return reply.status(404).send({ message: 'Project not found.' })
        }

        const role = await getProjectRole(
          request.params.id,
          session.user.id,
        )

        return service.enrichProject(project, role, session.user.systemRole)
      } catch (err) {
        return reply.status(400).send({ message: toMessage(err) })
      }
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

      const { access } = await requireProjectRole(
        request.params.id,
        session.user.id,
        session.user.systemRole,
        'viewer',
      )

      if (access === 'none') {
        return reply.status(404).send({ message: 'Project not found.' })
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

      const { access } = await requireProjectRole(
        request.params.id,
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

      return service.upsertProjectCanvas(request.params.id, request.body.scene)
    },
  })
}
