<script setup lang="ts">
import { ref, computed, watch } from "vue";

const API_URL = import.meta.env.PUBLIC_API_URL || "http://localhost:6543";

interface Player {
  username: string;
  avatarId: number;
  [key: string]: any;
}

interface TabDef {
  mode: string;
  label: string;
}

const tabs: TabDef[] = [
  { mode: "elo", label: "ELO" },
  { mode: "experience", label: "XP" },
  { mode: "wins", label: "Victoires" },
  { mode: "wordsPerMin", label: "Mots/min" },
];

const labels: Record<string, string> = {
  elo: "ELO",
  experience: "XP",
  wins: "Victoires",
  wordsPerMin: "Mots/min",
};

const formatValue: Record<string, (v: number) => string> = {
  elo: (v) => `${v.toLocaleString("fr-FR")} ELO`,
  experience: (v) => `${v.toLocaleString("fr-FR")} XP`,
  wins: (v) => `${v.toLocaleString("fr-FR")} victoires`,
  wordsPerMin: (v) => `${v} mots/min`,
};

const currentMode = ref("elo");
const loading = ref(false);
const transitioning = ref(false);
const players = ref<Player[]>([]);
const cache = ref<Record<string, Player[]>>({});

const podiumPlayers = computed(() => players.value.slice(0, 3));
const tablePlayers = computed(() => players.value.slice(3));
const isEmpty = computed(() => !loading.value && players.value.length === 0);

function formatRank(idx: number): string {
  return String(idx + 4).padStart(2, "0");
}

function formatted(player: Player): string {
  return formatValue[currentMode.value](player[currentMode.value]);
}

async function fetchClassement(mode: string) {
  // If cached, use cached data with a quick transition
  if (cache.value[mode]) {
    transitioning.value = true;
    await delay(80);
    players.value = cache.value[mode];
    transitioning.value = false;
    return;
  }

  loading.value = true;
  transitioning.value = true;

  try {
    const res = await fetch(`${API_URL}/classement/${mode}`);
    if (!res.ok) throw new Error("Erreur API");
    const data: Player[] = await res.json();
    cache.value[mode] = data;
    players.value = data;
  } catch {
    players.value = [];
  } finally {
    loading.value = false;
    transitioning.value = false;
  }
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function switchTab(mode: string) {
  if (mode === currentMode.value) return;
  currentMode.value = mode;
  fetchClassement(mode);
}

function navigateToProfile(username: string | undefined) {
  if (username) window.location.href = `/user/profile/${encodeURIComponent(username)}`;
}

// Initial load
fetchClassement("elo");
</script>

<template>
  <!-- Filter Tabs -->
  <section class="flex flex-wrap justify-center gap-3 mb-16">
    <button
      v-for="tab in tabs"
      :key="tab.mode"
      class="tab-btn px-8 py-3 font-bold rounded-full transition-all duration-300"
      :class="
        currentMode === tab.mode
          ? 'bg-primary text-slate-900 shadow-lg shadow-primary/20 scale-105'
          : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 hover:scale-[1.02]'
      "
      @click="switchTab(tab.mode)"
    >
      {{ tab.label }}
    </button>
  </section>

  <!-- Loading -->
  <div v-if="loading && !cache[currentMode]" class="text-center py-20">
    <span
      class="material-symbols-outlined text-primary text-5xl animate-spin"
      >progress_activity</span
    >
  </div>

  <!-- Empty state -->
  <div v-else-if="isEmpty" class="text-center py-20">
    <span class="material-symbols-outlined text-slate-300 text-6xl mb-4"
      >leaderboard</span
    >
    <p class="text-slate-400 text-lg font-medium">
      Aucun joueur classé pour le moment
    </p>
  </div>

  <!-- Content (podium + table) -->
  <div v-else>
    <!-- Podium -->
    <Transition name="board" mode="out-in" appear>
      <section
        :key="currentMode"
        class="grid grid-cols-1 md:grid-cols-3 items-end gap-6 mb-20"
      >
        <!-- Rank 2 -->
        <div
          class="order-2 md:order-1 glass-card p-8 rounded-xl flex flex-col items-center text-center scale-95 origin-bottom shadow-sm cursor-pointer hover:-translate-y-2 transition-all duration-300"
          @click="navigateToProfile(podiumPlayers[1]?.username)"
        >
          <div class="relative mb-6">
            <div
              class="w-24 h-24 rounded-full border-4 border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 flex items-center justify-center"
            >
              <span class="material-symbols-outlined text-slate-400 text-4xl"
                >person</span
              >
            </div>
            <div
              class="absolute -bottom-2 -right-2 bg-slate-400 text-white w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg border-4 border-white dark:border-background-dark"
            >
              2
            </div>
          </div>
          <h3 class="text-xl font-extrabold mb-1">
            {{ podiumPlayers[1]?.username ?? "—" }}
          </h3>
          <p class="text-primary font-bold text-lg">
            {{ podiumPlayers[1] ? formatted(podiumPlayers[1]) : "—" }}
          </p>
        </div>

        <!-- Rank 1 -->
        <div
          class="order-1 md:order-2 glass-card p-10 rounded-xl flex flex-col items-center text-center shadow-2xl border-primary/20 border-2 relative z-10 -translate-y-4 cursor-pointer hover:-translate-y-6 transition-all duration-300"
          @click="navigateToProfile(podiumPlayers[0]?.username)"
        >
          <div
            class="absolute -top-6 bg-primary text-slate-900 px-4 py-1 rounded-full text-xs font-black uppercase tracking-widest"
          >
            Champion
          </div>
          <div class="relative mb-6">
            <div
              class="w-32 h-32 rounded-full border-4 border-primary bg-slate-100 dark:bg-slate-800 flex items-center justify-center"
            >
              <span class="material-symbols-outlined text-slate-400 text-5xl"
                >person</span
              >
            </div>
            <div
              class="absolute -bottom-2 -right-2 bg-primary text-slate-900 w-12 h-12 rounded-full flex items-center justify-center font-black text-xl border-4 border-white dark:border-background-dark"
            >
              1
            </div>
          </div>
          <h3 class="text-2xl font-black mb-1">
            {{ podiumPlayers[0]?.username ?? "—" }}
          </h3>
          <p class="text-primary font-black text-2xl">
            {{ podiumPlayers[0] ? formatted(podiumPlayers[0]) : "—" }}
          </p>
        </div>

        <!-- Rank 3 -->
        <div
          class="order-3 glass-card p-8 rounded-xl flex flex-col items-center text-center scale-90 origin-bottom shadow-sm cursor-pointer hover:-translate-y-2 transition-all duration-300"
          @click="navigateToProfile(podiumPlayers[2]?.username)"
        >
          <div class="relative mb-6">
            <div
              class="w-24 h-24 rounded-full border-4 border-amber-600/30 bg-slate-100 dark:bg-slate-800 flex items-center justify-center"
            >
              <span class="material-symbols-outlined text-slate-400 text-4xl"
                >person</span
              >
            </div>
            <div
              class="absolute -bottom-2 -right-2 bg-amber-600 text-white w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg border-4 border-white dark:border-background-dark"
            >
              3
            </div>
          </div>
          <h3 class="text-xl font-extrabold mb-1">
            {{ podiumPlayers[2]?.username ?? "—" }}
          </h3>
          <p class="text-primary font-bold text-lg">
            {{ podiumPlayers[2] ? formatted(podiumPlayers[2]) : "—" }}
          </p>
        </div>
      </section>
    </Transition>

    <!-- Table -->
    <Transition name="board" mode="out-in" appear>
      <section v-if="tablePlayers.length > 0" :key="'table-' + currentMode" class="overflow-x-auto">
        <table class="w-full text-left border-separate border-spacing-y-3">
          <thead>
            <tr class="text-slate-400 text-xs uppercase tracking-[0.2em] font-bold">
              <th class="px-6 pb-4">Rang</th>
              <th class="px-6 pb-4">Joueur</th>
              <th class="px-6 pb-4 text-right">{{ labels[currentMode] }}</th>
            </tr>
          </thead>
          <tbody class="text-sm font-semibold">
            <tr
              v-for="(player, idx) in tablePlayers"
              :key="player.username"
              class="table-row-hover cursor-pointer"
              :style="{ animationDelay: `${idx * 20}ms` }"
              @click="navigateToProfile(player.username)"
            >
              <td class="px-6 py-5 rounded-l-xl font-extrabold text-lg text-slate-400 glass-td">
                {{ formatRank(idx) }}
              </td>
              <td class="px-6 py-5 glass-td">
                <div class="flex items-center gap-4">
                  <div
                    class="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center"
                  >
                    <span class="material-symbols-outlined text-slate-400 text-xl"
                      >person</span
                    >
                  </div>
                  <span class="font-bold">{{ player.username }}</span>
                </div>
              </td>
              <td class="px-6 py-5 text-right text-primary font-bold rounded-r-xl glass-td">
                {{ formatted(player) }}
              </td>
            </tr>
          </tbody>
        </table>
      </section>
    </Transition>
  </div>
</template>

<style scoped>
.tab-btn {
  transform-origin: center;
}

/* Transition: board fade + slide */
.board-enter-active,
.board-leave-active {
  transition: all 0.15s cubic-bezier(0.4, 0, 0.2, 1);
}

.board-enter-from {
  opacity: 0;
  transform: translateY(12px);
}

.board-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}

/* Glass effect on td instead of tr (border-radius doesn't work on tr) */
.glass-td {
  background: rgba(255, 255, 255, 0.7);
  backdrop-filter: blur(10px);
  border-top: 1px solid rgba(93, 230, 25, 0.1);
  border-bottom: 1px solid rgba(93, 230, 25, 0.1);
  transition: background-color 0.2s ease-in-out;
}

.glass-td:first-child {
  border-left: 1px solid rgba(93, 230, 25, 0.1);
}

.glass-td:last-child {
  border-right: 1px solid rgba(93, 230, 25, 0.1);
}

.table-row-hover:hover .glass-td {
  background-color: rgba(93, 230, 25, 0.05);
}

/* Staggered row entrance */
.table-row-hover {
  animation: rowSlideIn 0.15s cubic-bezier(0.4, 0, 0.2, 1) both;
}

@keyframes rowSlideIn {
  from {
    opacity: 0;
    transform: translateY(8px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
