import Fastify from 'fastify'
import cors from '@fastify/cors'
import swagger from '@fastify/swagger'
import swaggerUi from '@fastify/swagger-ui'
import {
  jsonSchemaTransform,
  serializerCompiler,
  validatorCompiler,
} from 'fastify-type-provider-zod'
import { fileURLToPath } from 'node:url'
import { migrate } from 'drizzle-orm/node-postgres/migrator'
import { db } from '@workspace/database'
import { env } from '@config'
import { authPlugin } from './plugins/auth'
import { rateLimitPlugin } from './plugins/rate-limit'
import { projectsRoutes } from './modules/projects/route'
import { contactsRoutes } from './modules/contacts/route'
import { invitesRoutes } from './modules/invites/route'
import { usersRoutes } from './modules/users/route'
import { tasksRoutes } from './modules/tasks/route'

const app = Fastify({
  routerOptions: { ignoreTrailingSlash: true },
})

app.setValidatorCompiler(validatorCompiler)
app.setSerializerCompiler(serializerCompiler)

await app.register(rateLimitPlugin)

await app.register(cors, {
  origin: env.CORS_ORIGIN,
  credentials: true,
  methods: ['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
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
await app.register(invitesRoutes)
await app.register(projectsRoutes)
await app.register(contactsRoutes)
await app.register(usersRoutes)
await app.register(tasksRoutes)

const migrationsFolder = fileURLToPath(
  new URL('../../../drizzle', import.meta.url)
)

await db.$client.query('SELECT 1')

await migrate(db, { migrationsFolder })

await app.listen({ port: env.PORT, host: '0.0.0.0' })
console.log(`api listening on port ${env.PORT}`)
