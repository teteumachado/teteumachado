import Fastify from 'fastify'
import cors from '@fastify/cors'
import swagger from '@fastify/swagger'
import swaggerUi from '@fastify/swagger-ui'
import {
  jsonSchemaTransform,
  serializerCompiler,
  validatorCompiler,
} from 'fastify-type-provider-zod'
import { env } from '@config'
import { authPlugin } from './plugins/auth.js'
import { rateLimitPlugin } from './plugins/rate-limit.js'
import { projectsRoutes } from './modules/projects/route.js'

const app = Fastify({
  routerOptions: { ignoreTrailingSlash: true },
})

app.setValidatorCompiler(validatorCompiler)
app.setSerializerCompiler(serializerCompiler)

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
  transform: jsonSchemaTransform,
})

await app.register(swaggerUi, {
  routePrefix: '/docs',
})

app.get('/health', async () => {
  return { status: 'ok' }
})

await app.register(authPlugin)
await app.register(projectsRoutes)

await app.listen({ port: env.PORT })
console.log(`api listening on port ${env.PORT}`)
