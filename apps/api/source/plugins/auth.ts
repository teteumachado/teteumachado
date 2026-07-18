import type { FastifyInstance } from 'fastify'
import { auth } from '@workspace/auth'
import { toNodeHandler } from 'better-auth/node'

const authHandler = toNodeHandler(auth)

export async function authPlugin(app: FastifyInstance) {
  app.all('/api/auth/*', async (request, reply) => {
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
  })
}
