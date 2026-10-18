<script setup lang="ts">
import { ref, onMounted } from "vue";
import { getWebSocket } from "../utils/websocket.ts";
import { fetchUserSession } from "../utils/auth.ts";

type Player = {
  id: number;
  rank: number;
  name: string;
  points: string;
  eloGained: number;
  xp: number;
  state: "winner" | "normal" | "you" | "eliminated";
};

type Stats = {
  points: number;
  precision: string;
  avgTime: number;
  maxStreak: number;
  xp: number;
  eloGained: number;
  rank: number;
};

const players = ref<Player[]>([]);
const currentPlayer = ref<Player | null>(null);
const stats = ref<Stats>({
	points: 0,
	precision: "0/0",
	avgTime: 0,
	maxStreak: 0,
	xp: 0,
	eloGained: 0,
  rank: 0,
});

const gamestate = ref<boolean>(false);

let ws = getWebSocket();

onMounted(() => {
  const gamestateStored = sessionStorage.getItem("stategame");

  if (gamestateStored) {
    const json = JSON.parse(gamestateStored);
    gamestate.value = json.stategame;
  }

  const storedStats = sessionStorage.getItem("stats");
  if (storedStats) {
    const json_stats = JSON.parse(storedStats);
    const player_stats = json_stats.player;
    const game_stats = json_stats.game;
    stats.value = player_stats;

    players.value = game_stats.list_players;
    const player = players.value.find(
      (p: Player) => p.id === currentPlayer.value?.id,
    );

    if (player) {
      player.state = "you";
      stats.value.rank = player.rank;
    }

    ws.onopen = async () => {
      const user: Player = await fetchUserSession();
      currentPlayer.value = user;
      const data = JSON.stringify({
        type: "connect_classement",
        gameId: game_stats.codeId,
      });
      ws?.send(data);
    };

    ws.onmessage = (event: MessageEvent) => {
        
        const data = JSON.parse(event.data);
        if (data.type === "update_score" && data.list_players) {
            console.log(data);
            players.value = data.list_players;
            if (data.gamestate) {  
              gamestate.value = data.gamestate;
            }

            sessionStorage.setItem(
              "stategame",
              JSON.stringify({
                stategame: data.gamestate,
              }),
            );

            const player = players.value.find(
                (p: Player) => p.id === currentPlayer.value?.id,
            );

            if (player) {
                player.state = "you";
                stats.value.rank = player.rank;
                stats.value.eloGained = player.eloGained;
                stats.value.xp = player.xp;
            }            
        }

        sessionStorage.setItem(
          "stategame",
          JSON.stringify({
            stategame: data.gamestate,
          }),
        );

        const player = players.value.find(
          (p: Player) => p.id === currentPlayer.value?.id,
        );

        if (player) {
          player.state = "you";
          stats.value.rank = player.rank;
          stats.value.eloGained = player.eloGained;
          stats.value.xp = player.xp;
        }
      }
    };
  
});
</script>

<template>
  <div
    class="flex flex-col md:flex-row gap-8 justify-center mx-auto max-w-4xl items-stretch"
  >
    <!-- Colonne gauche : Rang + Statistiques -->
    <div class="flex flex-col gap-8 w-full md:w-2/3">
      <!-- Rang et message de performance -->
      <div v-if="stats" class="text-center">
        <div
          :class="[
            'inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-bold tracking-widest uppercase mb-6',
            gamestate
              ? 'bg-primary/10 text-primary'
              : 'bg-red-100 text-red-600',
          ]"
        >
          <span
            :class="[
              'w-2 h-2 rounded-full animate-pulse',
              gamestate ? 'bg-primary' : 'bg-red-500',
            ]"
          ></span>
          {{ gamestate ? "Partie terminée" : "Partie en cours" }}
        </div>
        <h1
          class="mb-4 flex items-center justify-center gap-3 text-5xl md:text-7xl font-black tracking-tight"
        >
          <span
            class="inline-flex h-12 w-12 md:h-16 md:w-16 items-center justify-center rounded-2xl bg-[#cd7f32]/15 text-[#cd7f32]"
          >
            <svg
              class="h-7 w-7 md:h-9 md:w-9"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.9"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path d="M8 4h8v3a4 4 0 0 1-4 4 4 4 0 0 1-4-4V4Z"></path>
              <path d="M10 11v3a2 2 0 0 1-2 2H7"></path>
              <path d="M14 11v3a2 2 0 0 0 2 2h1"></path>
              <path d="M9 20h6"></path>
              <path d="M10 17h4v3h-4z"></path>
              <path d="M8 5H6a2 2 0 0 0-2 2c0 2 2 3 4 3"></path>
              <path d="M16 5h2a2 2 0 0 1 2 2c0 2-2 3-4 3"></path>
            </svg>
          </span>
          <span
            >{{ stats.rank }}<sup v-if="stats.rank === 1">ère</sup
            ><sup v-else-if="stats.rank === 2">nde</sup
            ><sup v-else-if="stats.rank === 3">ème</sup
            ><sup v-else>ème</sup> place</span
          >
        </h1>
        <p
          class="text-slate-500 dark:text-slate-300 text-lg max-w-xl mx-auto font-medium"
        >
          Belle performance ! Vous avez gagné
          <span class="text-primary font-bold">{{ stats.xp }} XP</span>
          et
          <span class="text-primary font-bold">{{ stats.eloGained }} ELO</span>.
        </p>
      </div>
      <!-- Statistiques -->
      <div
        v-if="stats"
        class="rounded-3xl border border-slate-200/70 dark:border-slate-800 bg-white/90 dark:bg-slate-900 p-8 shadow-[0_10px_40px_-10px_rgba(0,0,0,0.08)]"
      >
        <div class="flex items-center gap-3 mb-8">
          <div class="p-2 rounded-lg bg-slate-100 dark:bg-slate-800">
            <svg
              class="h-5 w-5 text-primary"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2m0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
              ></path>
            </svg>
          </div>
          <h2 class="text-xl font-extrabold">Vos statistiques</h2>
        </div>
        <div class="grid grid-cols-2 gap-6">
          <div class="space-y-1">
            <span
              class="text-[10px] uppercase tracking-widest font-bold text-slate-400"
              >Score total</span
            >
            <p class="text-3xl font-black">
              {{ stats.points }}
              <span class="text-sm font-medium text-slate-400">pts</span>
            </p>
          </div>
          <div class="space-y-1">
            <span
              class="text-[10px] uppercase tracking-widest font-bold text-slate-400"
              >Précision</span
            >
            <p class="text-3xl font-black">
              {{ stats.precision }}
              <span class="text-sm font-medium text-slate-400">rep.</span>
            </p>
          </div>
          <div class="space-y-1">
            <span
              class="text-[10px] uppercase tracking-widest font-bold text-slate-400"
              >Temps moyen</span
            >
            <p class="text-3xl font-black">
              {{ stats.avgTime }}
              <span class="text-sm font-medium text-slate-400">s</span>
            </p>
          </div>
          <div class="space-y-1">
            <span
              class="text-[10px] uppercase tracking-widest font-bold text-slate-400"
              >Série max</span
            >
            <p class="text-3xl font-black flex items-center gap-2">
              <span class="text-orange-500" aria-hidden="true">🔥</span>
              <span>{{ stats.maxStreak }}</span>
            </p>
          </div>
        </div>
      </div>
    </div>
    <!-- Classement -->
    <div
      class="w-full md:w-1/3 rounded-3xl border border-slate-200/70 dark:border-slate-800 bg-white/90 dark:bg-slate-900 p-8 shadow-[0_10px_40px_-10px_rgba(0,0,0,0.08)] flex flex-col"
    >
      <div class="flex items-center gap-3 mb-8 flex-shrink-0">
        <div class="p-2 rounded-lg bg-slate-100 dark:bg-slate-800">
          <svg
            class="h-5 w-5 text-primary"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
            ></path>
          </svg>
        </div>
        <h2 class="text-xl font-extrabold">Classement final</h2>
      </div>
      <div class="space-y-3 overflow-y-auto max-h-96 pr-1">
        <div
          v-for="player in players"
          :key="player.rank"
          :class="[
            'flex items-center justify-between rounded-2xl p-4',
            player.state === 'you' && 'bg-primary/10 border-2 border-primary',
            player.state === 'winner' && 'bg-slate-100/80 dark:bg-slate-800/80',
            player.state === 'normal' && 'bg-slate-100/70 dark:bg-slate-800/70',
            player.state === 'eliminated' && 'opacity-50',
          ]"
        >
          <div class="flex items-center gap-4">
            <span
              :class="[
                'h-8 w-8 flex items-center justify-center rounded-full text-xs font-black',
                player.state === 'winner' && 'bg-yellow-100 text-yellow-700',
                player.state === 'normal' &&
                  'bg-slate-300 text-slate-700 dark:bg-slate-700 dark:text-slate-100',
                player.state === 'you' && 'bg-primary text-slate-900',
                player.state === 'eliminated' &&
                  'bg-transparent text-slate-400',
              ]"
            >
              {{ player.rank }}
            </span>
            <span
              :class="[
                'font-bold',
                player.state === 'you' &&
                  'font-extrabold text-slate-900 dark:text-white',
                player.state === 'eliminated' &&
                  'font-medium italic text-slate-500',
              ]"
            >
              {{ player.name }}
              <span
                v-if="player.state === 'you'"
                class="ml-2 inline-block h-2 w-2 rounded-full bg-primary"
              ></span>
            </span>
          </div>
          <span
            :class="[
              'font-mono text-sm font-bold',
              player.state === 'you' && 'text-primary font-black',
              player.state === 'eliminated' &&
                'text-[10px] uppercase tracking-wider text-slate-400',
            ]"
          >
            {{ player.points }}
          </span>
        </div>
      </div>
    </div>
  </div>
</template>
