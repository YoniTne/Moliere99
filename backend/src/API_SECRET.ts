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
    reply.status(500).send({ error: 'Failed to create game' });
  }
})

/* Route pour la mise à jour de endedAt d'une game */
server.post<{ Body: { gameId: number; endedAt: Date; } }>('/update_game', async (request, reply) => {
  const { gameId, endedAt } = request.body

  try {
    const game = await prisma.games.update({
      where: {id: gameId},
      data: {
        endedAt
      }
    })

    reply.status(200).send(game);

  } catch (err: any) {
    reply.status(500).send({ error: 'Failed to update game' });
  }
})

/* Route pour la mise à jour de lastConnection d'un user */
server.post<{ Body: { userId: number; lastConnection: Date; } }>('/update_user', async (request, reply) => {
  const { userId, lastConnection } = request.body

  try {
    const user = await prisma.userAccount.update({
      where: {id: userId},
      data: {
        lastConnection
      }
    })

    reply.status(200).send(user);

  } catch (err: any) {
    reply.status(500).send({ error: 'Failed to update user' });
  }
})

/* Route pour la mise à jour des stats d'un user */
server.post<{ Body: { userId: number; correctSentencesTotal: number; elo: number; experience: number; gamesPlayed: number; timePlayed: number; wins: number; wordsPerMin: number;} }>('/update_user_stats', async (request, reply) => {
  const { userId, correctSentencesTotal, elo, experience, gamesPlayed, timePlayed, wins, wordsPerMin } = request.body

  try {
    const user_stats = await prisma.playerStats.update({
      where: {idUser: userId},
      data: {
        correctSentencesTotal,
        elo,
        experience,
        gamesPlayed,
        timePlayed,
        wins,
        wordsPerMin
      }
    })

    reply.status(200).send(user_stats);

  } catch (err: any) {
    reply.status(500).send({ error: 'Failed to update user stats' });
  }
})

/* Route pour l'insertion d'une game dans l'historique d'un joueur */
server.post<{ Body: { correctSentences: number; eloGained: number; experienceGained: number; gameId: number; rank: number; userId: number; wordsPerMin: number;} }>('/insert_game_history', async (request, reply) => {
  const { correctSentences, eloGained, experienceGained, gameId, rank, userId, wordsPerMin } = request.body

  try {
    const gameHistory = await prisma.gameHistory.create({
      data: {
        correctSentences,
        eloGained,
        experienceGained,
        gameId,
        rank,
        userId,
        wordsPerMin
      },
      select: {
        id: true,
        correctSentences: false,
        eloGained: false,
        experienceGained: false,
        gameId: false,
        rank: false,
        userId: false,
        wordsPerMin: false
      }
    })

    reply.status(201).send(gameHistory);

  } catch (err: any) {
    reply.status(500).send({ error: 'Failed to insert game history' });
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
