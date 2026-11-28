import Fastify, { FastifyInstance } from "fastify";
import fastifyCors from "@fastify/cors";
import rateLimit from "@fastify/rate-limit";
import { auth, prisma } from "./auth.js";
import { fromNodeHeaders } from "better-auth/node";

const server: FastifyInstance = Fastify({});

server.register(fastifyCors, {
  origin: (process.env.CORS_ORIGINS || "http://localhost:4321").split(","),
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
      // Par IP : toute une classe derrière une même IP (NAT de l'école) partage ce quota
      max: 100,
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

/* Retourne les dates des parties d'un user sur 365 jours (pour la heatmap) */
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

      // Dates brutes : le navigateur les groupe par jour dans son fuseau horaire (UTC décalait d'un jour)
      reply.send(games.map((entry) => entry.game.startedAt));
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

/* Retourne les leçons du mode Apprendre, dans l'ordre de déblocage */
server.get("/lessons", async (request, reply) => {
  try {
    const lessons = await prisma.lesson.findMany({
      orderBy: { position: "asc" },
      include: {
        exercises: {
          orderBy: { position: "asc" },
          // Réponses envoyées : vérifiées dans le navigateur, une leçon ne rapporte ni XP ni Elo
          select: { sentence: true, choices: true, answer: true, explanation: true },
        },
      },
    });
    reply.send(lessons);
  } catch (err) {
    reply.status(500).send({ error: "Failed to fetch lessons" });
  }
});

/* Retourne les leçons réussies par l'utilisateur connecté */
server.get("/lessons/progress", async (request, reply) => {
  const session = await getSession(request);
  if (!session) {
    return reply.status(401).send({ error: "Not authenticated" });
  }

  try {
    const progress = await prisma.lessonProgress.findMany({
      where: { userId: session.user.id },
      select: { lessonId: true },
    });
    reply.send(progress.map((p) => p.lessonId));
  } catch (err) {
    reply.status(500).send({ error: "Failed to fetch progress" });
  }
});

/* Marque une leçon comme réussie pour l'utilisateur connecté */
server.post<{ Params: { id: string } }>(
  "/lessons/:id/complete",
  async (request, reply) => {
    const session = await getSession(request);
    if (!session) {
      return reply.status(401).send({ error: "Not authenticated" });
    }

    try {
      const lesson = await prisma.lesson.findUnique({
        where: { id: request.params.id },
        select: { position: true },
      });
      if (!lesson) {
        return reply.status(404).send({ error: "Lesson not found" });
      }

      // Pas de saut de leçon : la précédente doit être réussie
      if (lesson.position > 0) {
        const previous = await prisma.lessonProgress.findFirst({
          where: {
            userId: session.user.id,
            lesson: { position: lesson.position - 1 },
          },
        });
        if (!previous) {
          return reply.status(403).send({ error: "Lesson locked" });
        }
      }

      await prisma.lessonProgress.upsert({
        where: {
          userId_lessonId: { userId: session.user.id, lessonId: request.params.id },
        },
        create: { userId: session.user.id, lessonId: request.params.id },
        update: {},
      });
      reply.status(204).send();
    } catch (err) {
      reply.status(500).send({ error: "Failed to save progress" });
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
