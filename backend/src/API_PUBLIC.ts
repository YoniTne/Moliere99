import Fastify, { FastifyInstance } from "fastify";
import fastifyCors from "@fastify/cors";
import rateLimit from "@fastify/rate-limit";
import { auth, prisma } from "./auth.js";
import { fromNodeHeaders } from "better-auth/node";
import { lobby1, lobby2, list_players } from "./server.js";

const server: FastifyInstance = Fastify({});

server.register(fastifyCors, {
  origin: (process.env.CORS_ORIGINS || "http://192.168.1.194:4321").split(","),
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
});

server.register(rateLimit, {
  global: false,
});

/* Désactive le parsing JSON de Fastify pour les routes auth (better-auth le gère) */
server.addContentTypeParser(
  "application/json",
  { parseAs: "string" },
  function (req, body, done) {
    done(null, body);
  },
);

/* Route catch-all pour Better Auth */
server.route({
  method: ["GET", "POST"],
  url: "/api/auth/*",
  config: {
    rateLimit: {
      max: 5,
      timeWindow: "1 minute",
    },
  },
  async handler(request, reply) {
    try {
      const url = new URL(request.url, `http://${request.headers.host}`);

      const headers = new Headers();
      Object.entries(request.headers).forEach(([key, value]) => {
        if (value)
          headers.append(key, Array.isArray(value) ? value.join(", ") : value);
      });

      const req = new Request(url.toString(), {
        method: request.method,
        headers,
        ...(request.method === "POST" && request.body
          ? { body: request.body as string }
          : {}),
      });

      const response = await auth.handler(req);

      reply.status(response.status);
      response.headers.forEach((value: string, key: string) => {
        reply.header(key, value);
      });

      const text = await response.text();
      reply.send(text);
    } catch (error) {
      reply.status(500).send({ error: "Internal authentication error" });
    }
  },
});

/* Helper pour récupérer la session */
async function getSession(request: any) {
  return auth.api.getSession({
    headers: fromNodeHeaders(request.headers),
  });
}

/* Route pour récupérer la session courante */
server.get("/api/me", async (request, reply) => {
  const session = await getSession(request);

  if (!session) {
    return reply.status(401).send({ error: "Not authenticated" });
  }

  reply.send(session);
});

/* Retourne un user */
server.get<{ Params: { id: string } }>("/user/:id", async (request, reply) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: request.params.id },
      select: {
        avatarId: true,
        createdAt: true,
        lastConnection: true,
        name: true,
      },
    });

    if (!user) {
      return reply.status(404).send({ error: "User not found" });
    }

    reply.send(user);
  } catch (err) {
    reply.status(500).send({ error: "Failed to fetch user" });
  }
});

/* Retourne les stats d'un user */
server.get<{ Params: { idUser: string } }>(
  "/user/stats/:idUser",
  async (request, reply) => {
    try {
      const stats = await prisma.playerStats.findUnique({
        where: { idUser: request.params.idUser },
        select: {
          experience: true,
          elo: true,
          timePlayed: true,
          wins: true,
          gamesPlayed: true,
          wordsPerMin: true,
          correctSentencesTotal: true,
        },
      });

      if (!stats) {
        return reply.status(404).send({ error: "Stats not found" });
      }

      reply.send(stats);
    } catch (err) {
      reply.status(500).send({ error: "Failed to fetch stats" });
    }
  },
);

/* Retourne l'historique des parties jouées d'un user (max 5 avec un id de ref) */
server.get<{ Params: { idUser: string; id: number } }>(
  "/user/history/:idUser/:id",
  async (request, reply) => {
    try {
      const history = await prisma.gameHistory.findMany({
        where: {
          userId: request.params.idUser,
          id: { lte: request.params.id },
        },
        orderBy: { id: "desc" },
        take: 5,
        select: {
          id: true,
          correctSentences: true,
          eloGained: true,
          experienceGained: true,
          gameId: true,
          rank: true,
        },
      });

      reply.send(history);
    } catch (err) {
      reply.status(500).send({ error: "Failed to fetch history" });
    }
  },
);

/* Retourne le dernier id de l'historique des parties jouées par un user */
server.get<{ Params: { idUser: string } }>(
  "/user/history/:idUser",
  async (request, reply) => {
    try {
      const lastEntry = await prisma.gameHistory.findFirst({
        where: { userId: request.params.idUser },
        orderBy: { id: "desc" },
        select: { id: true },
      });

      if (!lastEntry) {
        return reply.status(404).send({ error: "No history found" });
      }

      reply.send(lastEntry);
    } catch (err) {
      reply.status(500).send({ error: "Failed to fetch history" });
    }
  },
);

/* Retourne un classement en fonction d'un critère */
const validModes = [
  "experience",
  "elo",
  "timePlayed",
  "wins",
  "gamesPlayed",
  "wordsPerMin",
  "correctSentencesTotal",
] as const;
type ClassementMode = (typeof validModes)[number];

server.get<{ Params: { mode: string } }>(
  "/classement/:mode",
  async (request, reply) => {
    const mode = request.params.mode as ClassementMode;

    if (!validModes.includes(mode)) {
      return reply.status(400).send({ error: "Invalid mode" });
    }

    try {
      const stats = await prisma.playerStats.findMany({
        orderBy: { [mode]: "desc" },
        take: 10,
        select: {
          [mode]: true,
          user: { select: { name: true, avatarId: true } },
        },
      });

      const result = stats.map((s: any) => ({
        username: s.user.name,
        avatarId: s.user.avatarId,
        [mode]: s[mode],
      }));

      reply.send(result);
    } catch (err) {
      reply.status(500).send({ error: "Failed to fetch classement" });
    }
  },
);

/* Retourne un user par son username */
server.get<{ Params: { username: string } }>(
  "/user/by-name/:username",
  async (request, reply) => {
    try {
      const user = await prisma.user.findUnique({
        where: { name: request.params.username },
        select: {
          id: true,
          avatarId: true,
          createdAt: true,
          lastConnection: true,
          name: true,
        },
      });

      if (!user) {
        return reply.status(404).send({ error: "User not found" });
      }

      reply.send(user);
    } catch (err) {
      reply.status(500).send({ error: "Failed to fetch user" });
    }
  },
);

/* Retourne la heatmap d'activité d'un user (parties par jour sur 365 jours) */
server.get<{ Params: { idUser: string } }>(
  "/user/heatmap/:idUser",
  async (request, reply) => {
    try {
      const now = new Date();
      const oneYearAgo = new Date(now);
      oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);
      oneYearAgo.setHours(0, 0, 0, 0);

      const games = await prisma.gameHistory.findMany({
        where: {
          userId: request.params.idUser,
          game: {
            startedAt: { gte: oneYearAgo },
          },
        },
        select: {
          game: { select: { startedAt: true } },
        },
      });

      // Grouper par jour (YYYY-MM-DD)
      const counts: Record<string, number> = {};
      for (const entry of games) {
        const day = entry.game.startedAt.toISOString().slice(0, 10);
        counts[day] = (counts[day] || 0) + 1;
      }

      reply.send(counts);
    } catch (err) {
      reply.status(500).send({ error: "Failed to fetch heatmap data" });
    }
  },
);

/* Retourne l'historique des parties avec dates (max 10 avec offset) */
server.get<{ Params: { idUser: string }; Querystring: { offset?: string } }>(
  "/user/history-full/:idUser",
  async (request, reply) => {
    try {
      const offset = Number(request.query.offset || 0);

      const history = await prisma.gameHistory.findMany({
        where: { userId: request.params.idUser },
        orderBy: { id: "desc" },
        skip: offset,
        take: 10,
        select: {
          id: true,
          correctSentences: true,
          eloGained: true,
          experienceGained: true,
          rank: true,
          game: { select: { startedAt: true, nbPlayer: true } },
        },
      });

      reply.send(history);
    } catch (err) {
      reply.status(500).send({ error: "Failed to fetch history" });
    }
  },
);

/* Retourne des phrases selon leur difficulté et catégorie (optionnelle) */
server.get<{ Params: { difficulty: string; category?: string } }>(
  "/sentences/:difficulty/:category?",
  async (request, reply) => {
    const difficulty = Number(request.params.difficulty);

    if (![1, 2, 3, 4, 5].includes(difficulty)) {
      return reply.status(400).send({ error: "Invalid difficulty" });
    }

    const validCategory = ["GRAMMAR", "VOCABULARY", "SPELLING"] as const;
    const where: {
      difficulty: number;
      category?: "GRAMMAR" | "VOCABULARY" | "SPELLING";
    } = { difficulty };

    if (request.params.category) {
      if (!validCategory.includes(request.params.category as any)) {
        return reply.status(400).send({ error: "Invalid category" });
      }
      where.category = request.params.category as
        | "GRAMMAR"
        | "VOCABULARY"
        | "SPELLING";
    }

    try {
      const sentences = await prisma.sentences.findMany({
        where,
        select: { id: true, content: true, category: true, difficulty: true },
      });

      reply.send(sentences);
    } catch (err) {
      reply.status(500).send({ error: "Failed to fetch sentences" });
    }
  },
);

const start = async () => {
  try {
    await server.listen({ port: 6543, host: "0.0.0.0" });
  } catch (err) {
    server.log.error(err);
    process.exit(1);
  }
};

start();
