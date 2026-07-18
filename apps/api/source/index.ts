import Fastify from 'fastify'
import cors from '@fastify/cors'
import { env } from '@config'
import { authPlugin } from './plugins/auth.js'
import { swaggerPlugin } from './plugins/swagger.js'
import { rateLimitPlugin } from './plugins/rate-limit.js'

const app = Fastify()

await app.register(rateLimitPlugin)

await app.register(cors, {
  origin: env.CORS_ORIGIN,
  credentials: true,
})

await app.register(swaggerPlugin)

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
