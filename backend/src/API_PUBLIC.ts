import Fastify, { FastifyInstance } from 'fastify'
import fastifyPostgres from '@fastify/postgres'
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

server.register(fastifyPostgres, {
  connectionString: process.env.DATABASE_URL
})

/* Retourne un user */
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
/* Retourne les stats d'un user */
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
/* Retourne l'historique des parties jouées d'un user (max 5 avec un id de ref)*/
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

/* Retourne le dernière id de l'historique des parties jouées par un user */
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

/* Retourne un classement en fonction d'un critère (expérience, elo, timePlayed, wins, gamesPlayed, wordsPerMin, correctSentencesTotal)*/
server.get<{ Params: { mode: 'experience' | 'elo' | 'timePlayed' | 'wins' | 'gamesPlayed' | 'wordsPerMin' | 'correctSentencesTotal' } }>('/classement/:mode', async (request, reply) => {
  const validModes = ['experience', 'elo', 'timePlayed', 'wins', 'gamesPlayed', 'wordsPerMin', 'correctSentencesTotal'];
  
  if (!validModes.includes(request.params.mode)) {
    return reply.status(400).send({ error: 'Invalid mode' });
  }

  try {
    const result = await server.pg.query(
      `SELECT u.username, s."${request.params.mode}", u."avatarId" FROM player_stats s JOIN user_account u ON s."idUser" = u.id ORDER BY s."${request.params.mode}" DESC LIMIT 10`
    );
    reply.send(result.rows);
  } catch (err) {
    reply.send(err);
  }
})

/* Retourne une phrase en selon sa difficulté et sa catégorie (option)*/
server.get<{ Params: { difficulty: '1' | '2' | '3' | '4' | '5', category: string} }>('/sentences/:difficulty/:category?', async (request, reply) => {
  const validDifficulty = ['1', '2', '3', '4', '5'];
  const validCategory = ['GRAMMAR', 'VOCABULARY', 'SPELLING'];
  
  if (!validDifficulty.includes(request.params.difficulty)) {
    return reply.status(400).send({ error: 'Invalid difficulty' });
  }
    try {
    let result;
    if (request.params.category){
      if(!validCategory.includes(request.params.category)){
        return reply.status(400).send({ error: 'Invalid category' });
      }
      result = await server.pg.query(
        'SELECT content FROM sentences WHERE "difficulty"=$1 AND "category"=$2',
        [request.params.difficulty, request.params.category]
      )
    }
    else{
      result = await server.pg.query(
        'SELECT content FROM sentences WHERE "difficulty"=$1',
        [request.params.difficulty]
      )
    }
    reply.send(result.rows)
  } catch (err) {
    reply.send(err)
  }
})

/* Route pour la création du User*/
server.post<{ Body: { username: string; password: string; email: string } }>('/create_user', async (request, reply) => {
  const { username, password, email } = request.body

  try {
    const hashedPassword = await bcrypt.hash(password, 10)

    const user = await prisma.userAccount.create({
      data: {
        username,
        email,
        password: hashedPassword,
        createdAt: new Date(),
        lastConnection: new Date(),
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

    reply.status(201).send(user);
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

/*Route vers le login user*/
server.post<{ Body: { email: string; password: string; } }>('/login_user', async (request, reply) => {
  const { email, password } = request.body

  try {
    const result = await server.pg.query(
        'SELECT id, username, password FROM user_account WHERE "email"=$1',
        [email]
    )

    if (result.rows.length === 0){
      return reply.status(401).send({ error: 'Email/password incorrect' });
    }

    const user = result.rows[0]
    const match = await bcrypt.compare(password, user.password)

    if (!match){
      return reply.status(401).send({ error: 'Email/password incorrect' });
    }

    reply.status(200).send({ id: user.id, username: user.username });

  } catch (err: any) {
    reply.status(500).send({ error: 'Failed to connect user' });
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
