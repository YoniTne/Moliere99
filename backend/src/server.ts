import Fastify, { FastifyInstance } from 'fastify'
import fastifyPostgres from '@fastify/postgres'

const server: FastifyInstance = Fastify({})

server.register(fastifyPostgres, {
  connectionString: 'postgresql://superuser:superpassword@db:5432/voltaire_db'
})


server.get<{ Params: { id: string } }>('/user/:id', async (request, reply) => {
  try {
    const result = await server.pg.query(
      'SELECT "avatarId", "createdAt", "lastConnection", username FROM user_account WHERE id=$1',
      [request.params.id]
    )
    reply.send(result.rows)
  } catch (err) {
    reply.send(err)
  }
})

server.get<{ Params: { idUser: string } }>('/user/stats/:idUser', async (request, reply) => {
  try {
    const result = await server.pg.query(
      'SELECT experience, elo, "timePlayed", wins, "gamesPlayed", "wordsPerMin", "correctSentencesTotal" FROM player_stats WHERE "idUser"=$1',
      [request.params.idUser]
    )
    reply.send(result.rows)
  } catch (err) {
    reply.send(err)
  }
})

server.get<{ Params: { idUser: string; id: string } }>('/user/history/:idUser/:id', async (request, reply) => {
  try {
    const result = await server.pg.query(
      'SELECT id, "correctSentences", "eloGained", "experienceGained", "gameId", rank FROM game_history WHERE "userId"=$1 AND id <= $2 ORDER BY id DESC LIMIT 5',
      [request.params.idUser, request.params.id]
    )
    reply.send(result.rows)
  } catch (err) {
    reply.send(err)
  }
})

server.get<{ Params: { idUser: string} }>('/user/history/:idUser', async (request, reply) => {
  try {
    const result = await server.pg.query(
      'SELECT id FROM game_history WHERE "userId"=$1 ORDER BY id DESC LIMIT 1',
      [request.params.idUser]
    )
    reply.send(result.rows)
  } catch (err) {
    reply.send(err)
  }
})

server.get<{ Params: { mode: 'experience' | 'elo' | 'timePlayed' | 'wins' | 'gamesPlayed' | 'wordsPerMin' | 'correctSentencesTotal' } }>('/classement/:mode', async (request, reply) => {
  const validModes = ['experience', 'elo', 'timePlayed', 'wins', 'gamesPlayed', 'wordsPerMin', 'correctSentencesTotal'];
  
  if (!validModes.includes(request.params.mode)) {
    return reply.status(400).send({ error: 'Invalid mode' });
  }

  try {
    const result = await server.pg.query(
      `SELECT "idUser", "${request.params.mode}" FROM player_stats ORDER BY "${request.params.mode}" DESC LIMIT 10`
    );
    reply.send(result.rows);
  } catch (err) {
    reply.send(err);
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
