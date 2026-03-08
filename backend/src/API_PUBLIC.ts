import Fastify, { FastifyInstance } from 'fastify'
import fastifyCors from '@fastify/cors'
import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import pg from 'pg'
import bcrypt from 'bcrypt'

const server: FastifyInstance = Fastify({})

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL })
const adapter = new PrismaPg(pool)
const prisma = new PrismaClient({ adapter })

server.register(fastifyCors, {
  origin: ['http://localhost:4321', 'http://127.0.0.1:4321'],
  credentials: true
})

/* Retourne un user */
server.get<{ Params: { id: string } }>('/user/:id', async (request, reply) => {
  try {
    const user = await prisma.userAccount.findUnique({
      where: { id: Number(request.params.id) },
      select: { avatarId: true, createdAt: true, lastConnection: true, username: true }
    })

    if (!user) {
      return reply.status(404).send({ error: 'User not found' })
    }

    reply.send(user)
  } catch (err) {
    reply.status(500).send({ error: 'Failed to fetch user' })
  }
})

/* Retourne les stats d'un user */
server.get<{ Params: { idUser: string } }>('/user/stats/:idUser', async (request, reply) => {
  try {
    const stats = await prisma.playerStats.findUnique({
      where: { idUser: Number(request.params.idUser) },
      select: { experience: true, elo: true, timePlayed: true, wins: true, gamesPlayed: true, wordsPerMin: true, correctSentencesTotal: true }
    })

    if (!stats) {
      return reply.status(404).send({ error: 'Stats not found' })
    }

    reply.send(stats)
  } catch (err) {
    reply.status(500).send({ error: 'Failed to fetch stats' })
  }
})

/* Retourne l'historique des parties jouées d'un user (max 5 avec un id de ref) */
server.get<{ Params: { idUser: string; id: string } }>('/user/history/:idUser/:id', async (request, reply) => {
  try {
    const history = await prisma.gameHistory.findMany({
      where: {
        userId: Number(request.params.idUser),
        id: { lte: Number(request.params.id) }
      },
      orderBy: { id: 'desc' },
      take: 5,
      select: { id: true, correctSentences: true, eloGained: true, experienceGained: true, gameId: true, rank: true }
    })

    reply.send(history)
  } catch (err) {
    reply.status(500).send({ error: 'Failed to fetch history' })
  }
})

/* Retourne le dernier id de l'historique des parties jouées par un user */
server.get<{ Params: { idUser: string } }>('/user/history/:idUser', async (request, reply) => {
  try {
    const lastEntry = await prisma.gameHistory.findFirst({
      where: { userId: Number(request.params.idUser) },
      orderBy: { id: 'desc' },
      select: { id: true }
    })

    if (!lastEntry) {
      return reply.status(404).send({ error: 'No history found' })
    }

    reply.send(lastEntry)
  } catch (err) {
    reply.status(500).send({ error: 'Failed to fetch history' })
  }
})

/* Retourne un classement en fonction d'un critère */
const validModes = ['experience', 'elo', 'timePlayed', 'wins', 'gamesPlayed', 'wordsPerMin', 'correctSentencesTotal'] as const
type ClassementMode = typeof validModes[number]

server.get<{ Params: { mode: string } }>('/classement/:mode', async (request, reply) => {
  const mode = request.params.mode as ClassementMode

  if (!validModes.includes(mode)) {
    return reply.status(400).send({ error: 'Invalid mode' })
  }

  try {
    const stats = await prisma.playerStats.findMany({
      orderBy: { [mode]: 'desc' },
      take: 10,
      select: {
        [mode]: true,
        user: { select: { username: true, avatarId: true } }
      }
    })

    const result = stats.map((s: any) => ({
      username: s.user.username,
      avatarId: s.user.avatarId,
      [mode]: s[mode]
    }))

    reply.send(result)
  } catch (err) {
    reply.status(500).send({ error: 'Failed to fetch classement' })
  }
})

/* Retourne des phrases selon leur difficulté et catégorie (optionnelle) */
server.get<{ Params: { difficulty: string; category?: string } }>('/sentences/:difficulty/:category?', async (request, reply) => {
  const difficulty = Number(request.params.difficulty)

  if (![1, 2, 3, 4, 5].includes(difficulty)) {
    return reply.status(400).send({ error: 'Invalid difficulty' })
  }

  const validCategory = ['GRAMMAR', 'VOCABULARY', 'SPELLING'] as const
  const where: { difficulty: number; category?: 'GRAMMAR' | 'VOCABULARY' | 'SPELLING' } = { difficulty }

  if (request.params.category) {
    if (!validCategory.includes(request.params.category as any)) {
      return reply.status(400).send({ error: 'Invalid category' })
    }
    where.category = request.params.category as 'GRAMMAR' | 'VOCABULARY' | 'SPELLING'
  }

  try {
    const sentences = await prisma.sentences.findMany({
      where,
      select: { content: true }
    })

    reply.send(sentences)
  } catch (err) {
    reply.status(500).send({ error: 'Failed to fetch sentences' })
  }
})

/* Route pour la création du User */
const createUserSchema = {
  body: {
    type: 'object' as const,
    required: ['username', 'password', 'email'],
    properties: {
      username: { type: 'string' as const, minLength: 3 },
      password: { type: 'string' as const, minLength: 6 },
      email: { type: 'string' as const, format: 'email' }
    }
  }
}

server.post<{ Body: { username: string; password: string; email: string } }>('/create_user', { schema: createUserSchema }, async (request, reply) => {
  const { username, password, email } = request.body

  try {
    const hashedPassword = await bcrypt.hash(password, 10)

    const user = await prisma.userAccount.create({
      data: {
        username,
        email,
        password: hashedPassword,
        stats: {
          create: {}
        }
      },
      select: {
        id: true,
        username: true,
        email: true,
        avatarId: true,
        createdAt: true,
        lastConnection: true
      }
    })

    reply.status(201).send(user)
  } catch (err: any) {
    if (err.code === 'P2002') {
      const errorMessage = err.meta?.driverAdapterError?.cause?.originalMessage || ''

      if (errorMessage.includes('username')) {
        return reply.status(409).send({ error: 'Username already exists' })
      }
      if (errorMessage.includes('email')) {
        return reply.status(409).send({ error: 'Email already exists' })
      }
    }
    reply.status(500).send({ error: 'Failed to create user' })
  }
})

/* Route vers le login user */
const loginUserSchema = {
  body: {
    type: 'object' as const,
    required: ['email', 'password'],
    properties: {
      email: { type: 'string' as const, format: 'email' },
      password: { type: 'string' as const, minLength: 1 }
    }
  }
}

server.post<{ Body: { email: string; password: string } }>('/login_user', { schema: loginUserSchema }, async (request, reply) => {
  const { email, password } = request.body

  try {
    const user = await prisma.userAccount.findUnique({
      where: { email },
      select: { id: true, username: true, password: true }
    })

    if (!user) {
      return reply.status(401).send({ error: 'Email/password incorrect' })
    }

    const match = await bcrypt.compare(password, user.password)

    if (!match) {
      return reply.status(401).send({ error: 'Email/password incorrect' })
    }

    await prisma.userAccount.update({
      where: { id: user.id },
      data: { lastConnection: new Date() }
    })

    reply.status(200).send({ id: user.id, username: user.username })
  } catch (err: any) {
    reply.status(500).send({ error: 'Failed to connect user' })
  }
})

const start = async () => {
  try {
    await server.listen({ port: 6543, host: '0.0.0.0' })
  } catch (err) {
    server.log.error(err)
    process.exit(1)
  }
}

start()
