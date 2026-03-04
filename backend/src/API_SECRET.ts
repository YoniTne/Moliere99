import Fastify, { FastifyInstance } from 'fastify'
import fastifyPostgres from '@fastify/postgres'
import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import pg from 'pg'

const server: FastifyInstance = Fastify({})

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL })
const adapter = new PrismaPg(pool)
const prisma = new PrismaClient({ adapter })

server.register(fastifyPostgres, {
  connectionString: process.env.DATABASE_URL
})


/* Route pour la création du User*/
server.post<{ Body: { mode: 'ENDURANCE' | 'BATTLEROYAL'; nbPlayer: number; } }>('/create_game', async (request, reply) => {
  const { mode, nbPlayer } = request.body

  try {
    const game = await prisma.games.create({
      data: {
        mode,
        startedAt: new Date(),
        endedAt: new Date('1970-01-01'),
        nbPlayer
      },
      select: {
        id: true,
        mode: false,
        startedAt: false,
        endedAt: false,
        nbPlayer: false
      }
    })

    reply.status(201).send(game);

  } catch (err: any) {
    if (err.code === 'P2002') {
      const errorMessage = err.meta?.driverAdapterError?.cause?.originalMessage || '';
      
      if (errorMessage.includes('username')) {
        return reply.status(403).send({ error: 'Username already exists' });
      }
      if (errorMessage.includes('email')) {
        return reply.status(403).send({ error: 'Email already exists' });
      }
    }
    reply.status(500).send({ error: 'Failed to create user' });
  }
})

const start = async () => {
  try {
    await server.listen({ port: 7654, host: '0.0.0.0' })
    
  } catch (err) {
    server.log.error(err)
    process.exit(1)
  }
}

start()
