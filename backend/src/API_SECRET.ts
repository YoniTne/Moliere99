import Fastify, { FastifyInstance } from 'fastify'
import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import pg from 'pg'

const server: FastifyInstance = Fastify({})

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL })
const adapter = new PrismaPg(pool)
const prisma = new PrismaClient({ adapter })


/* Route pour la création d'une game */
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

/* Route pour ajouter les résultats d'une partie aux stats d'un user */
server.post<{ Body: { userId: string; correctSentences: number; eloGained: number; experience: number; timePlayed: number; win: number; wordsPerMin: number;} }>('/update_user_stats', async (request, reply) => {
  const { userId, correctSentences, eloGained, experience, timePlayed, win, wordsPerMin } = request.body

  try {
    // Une seule requête : deux fins de partie simultanées ne s'écrasent plus.
    // Les SET lisent l'ancienne ligne : wordsPerMin reste une moyenne sur l'ancien gamesPlayed.
    const updated = await prisma.$executeRaw`
      UPDATE player_stats SET
        "correctSentencesTotal" = "correctSentencesTotal" + ${correctSentences},
        "elo" = "elo" + ${eloGained},
        "experience" = "experience" + ${experience},
        "timePlayed" = "timePlayed" + ${timePlayed},
        "wins" = "wins" + ${win},
        "wordsPerMin" = ("wordsPerMin" * "gamesPlayed" + ${wordsPerMin}) / ("gamesPlayed" + 1),
        "gamesPlayed" = "gamesPlayed" + 1
      WHERE "idUser" = ${userId}`

    if (updated === 0) {
      return reply.status(404).send({ error: 'Stats not found' });
    }
    reply.status(204).send();

  } catch (err: any) {
    reply.status(500).send({ error: 'Failed to update user stats' });
  }
})

/* Route pour l'insertion d'une game dans l'historique d'un joueur */
server.post<{ Body: { correctSentences: number; eloGained: number; experienceGained: number; gameId: number; rank: number; userId: string; wordsPerMin: number;} }>('/insert_game_history', async (request, reply) => {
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

/* Retourne des phrases selon leur difficulté et catégorie (optionnelle) */
server.get<{ Params: { id: number} }>('/sentences_anwser/:id', async (request, reply) => {

  try {
    const id = Number(request.params.id);
    if (isNaN(id)) {
      reply.status(400).send({ error: 'Invalid id parameter' });
      return;
    }
    const answer_sentences = await prisma.sentences.findUnique({
      where : {id},
      select: { answer: true, explanation: true }
    })
    if (!answer_sentences) {
      reply.status(404).send({ error: 'Sentence not found' });
      return;
    }
    reply.send(answer_sentences)
  } catch (err) {
    reply.status(500).send({ error: 'Failed to fetch sentences' })
  }
})

const start = async () => {
  try {
    // API sans contrôle d'accès : joignable uniquement depuis la même machine
    await server.listen({ port: 7654, host: '127.0.0.1' })

  } catch (err) {
    server.log.error(err)
    process.exit(1)
  }
}

start()
