import Fastify from 'fastify'
import cors from '@fastify/cors'
import swagger from '@fastify/swagger'
import swaggerUi from '@fastify/swagger-ui'
import { env } from '@config'
import { authPlugin } from './plugins/auth.js'
import { rateLimitPlugin } from './plugins/rate-limit.js'

const app = Fastify()

await app.register(rateLimitPlugin)

await app.register(cors, {
  origin: env.CORS_ORIGIN,
  credentials: true,
})

await app.register(swagger, {
  openapi: {
    info: {
      title: 'teteumachado API',
      description: 'Personal portfolio API',
      version: '1.0.0',
    },
  },
})

await app.register(swaggerUi, {
  routePrefix: '/docs',
})

app.get('/health', {
  schema: {
    response: {
      200: {
        type: 'object',
        properties: {
          status: { type: 'string' },
        },
      },
    },
  },
}, async () => {
  return { status: 'ok' }
})

await app.register(authPlugin)

app.listen({ port: env.PORT }, () => {
  console.log(`api listening on port ${env.PORT}`)
})
