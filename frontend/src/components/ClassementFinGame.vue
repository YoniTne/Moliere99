<script setup lang="ts">
import { getWebSocket } from "../utils/websocket.ts";
import { ref, computed, onMounted, onUnmounted } from "vue";
import { fetchUserSession } from "../utils/auth.ts";

type Player = {
  rank: number;
  name: string;
  score: string;
  state: 'winner' | 'normal' | 'you' | 'eliminated';
};

type Stats = {
  points: number;
  precision: string;
  avgTime: number;
  maxStreak: number;
  xp: number;
  elo: number;
};

const players = ref<Player[]>([]);

const stats = ref<Stats>({
	points: 0,
	precision: '0/0',
	avgTime: 0,
	maxStreak: 0,
	xp: 0,
	elo: 0,
});

onMounted(() => {
  const storedStats = sessionStorage.getItem("stats");
  if (storedStats) {
    stats.value = JSON.parse(storedStats);
  }
});

</script>

<template>
  <div class="flex flex-col md:flex-row gap-8 justify-center mx-auto max-w-4xl items-stretch">
    <!-- Statistiques -->
    <div v-if="stats" class="w-full md:w-1/2 rounded-3xl border border-slate-200/70 dark:border-slate-800 bg-white/90 dark:bg-slate-900 p-8 shadow-[0_10px_40px_-10px_rgba(0,0,0,0.08)]">
      <div class="flex items-center gap-3 mb-8">
        <div class="p-2 rounded-lg bg-slate-100 dark:bg-slate-800">
          <svg class="h-5 w-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2m0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"></path>
          </svg>
        </div>
        <h2 class="text-xl font-extrabold">Vos statistiques</h2>
      </div>
      <div class="grid grid-cols-2 gap-6 mb-8">
        <div class="space-y-1">
          <span class="text-[10px] uppercase tracking-widest font-bold text-slate-400">Score total</span>
          <p class="text-3xl font-black">{{ stats.points }} <span class="text-sm font-medium text-slate-400">pts</span></p>
        </div>
        <div class="space-y-1">
          <span class="text-[10px] uppercase tracking-widest font-bold text-slate-400">Précision</span>
          <p class="text-3xl font-black">{{ stats.precision }} <span class="text-sm font-medium text-slate-400">rep.</span></p>
        </div>
        <div class="space-y-1">
          <span class="text-[10px] uppercase tracking-widest font-bold text-slate-400">Temps moyen</span>
          <p class="text-3xl font-black">{{ stats.avgTime }} <span class="text-sm font-medium text-slate-400">s</span></p>
        </div>
        <div class="space-y-1">
          <span class="text-[10px] uppercase tracking-widest font-bold text-slate-400">Série max</span>
          <p class="text-3xl font-black flex items-center gap-2">
            <span class="text-orange-500" aria-hidden="true">🔥</span>
            <span>{{ stats.maxStreak }}</span>
          </p>
        </div>
      </div>
      <div class="w-full h-32 flex items-end gap-2 px-2">
        <div class="flex-1 h-3/4 rounded-t-md bg-slate-200 dark:bg-slate-700"></div>
        <div class="flex-1 h-2/4 rounded-t-md bg-slate-200 dark:bg-slate-700"></div>
        <div class="flex-1 h-5/6 rounded-t-md bg-primary/80"></div>
        <div class="flex-1 h-1/4 rounded-t-md bg-slate-200 dark:bg-slate-700"></div>
        <div class="flex-1 h-2/5 rounded-t-md bg-slate-200 dark:bg-slate-700"></div>
        <div class="flex-1 h-full rounded-t-md bg-primary"></div>
        <div class="flex-1 h-2/3 rounded-t-md bg-slate-200 dark:bg-slate-700"></div>
      </div>
      <p class="mt-4 text-center text-[10px] uppercase tracking-widest font-bold text-slate-400">
        Analyse de vitesse de réponse
      </p>
    </div>
    <!-- Classement -->
    <div class="w-full md:w-1/2 rounded-3xl border border-slate-200/70 dark:border-slate-800 bg-white/90 dark:bg-slate-900 p-8 shadow-[0_10px_40px_-10px_rgba(0,0,0,0.08)]">
      <div class="flex items-center gap-3 mb-8">
        <div class="p-2 rounded-lg bg-slate-100 dark:bg-slate-800">
          <svg class="h-5 w-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"></path>
          </svg>
        </div>
        <h2 class="text-xl font-extrabold">Classement final</h2>
      </div>
      <div class="space-y-3">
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
                player.state === 'normal' && 'bg-slate-300 text-slate-700 dark:bg-slate-700 dark:text-slate-100',
                player.state === 'you' && 'bg-primary text-slate-900',
                player.state === 'eliminated' && 'bg-transparent text-slate-400',
              ]"
            >
              {{ player.rank }}
            </span>
            <span
              :class="[
                'font-bold',
                player.state === 'you' && 'font-extrabold text-slate-900 dark:text-white',
                player.state === 'eliminated' && 'font-medium italic text-slate-500',
              ]"
            >
              {{ player.name }}
              <span v-if="player.state === 'you'" class="ml-2 inline-block h-2 w-2 rounded-full bg-primary"></span>
            </span>
          </div>
          <span
            :class="[
              'font-mono text-sm font-bold',
              player.state === 'you' && 'text-primary font-black',
              player.state === 'eliminated' && 'text-[10px] uppercase tracking-wider text-slate-400',
            ]"
          >
            {{ player.score }}
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

