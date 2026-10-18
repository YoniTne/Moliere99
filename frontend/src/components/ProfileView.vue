<template>
  <!-- Error State -->
  <div v-if="error || !user" class="text-center py-20">
    <span class="material-symbols-outlined text-6xl text-slate-300 mb-4"
      >person_off</span
    >
    <h1 class="text-3xl font-black text-slate-900 dark:text-white mb-2">
      Joueur introuvable
    </h1>
    <p class="text-slate-500">Le profil « {{ username }} » n'existe pas.</p>
    <a
      href="/"
      class="inline-block mt-6 bg-primary text-slate-900 px-6 py-3 rounded-xl font-bold hover:shadow-lg hover:shadow-primary/20 transition-all"
    >
      Retour à l'accueil
    </a>
  </div>

  <!-- Profile Content -->
  <div v-else class="space-y-6">
    <!-- Profile Header -->
    <header
      class="bg-white dark:bg-slate-900 rounded-2xl p-6 md:p-8 shadow-sm border border-slate-100 dark:border-slate-800 flex flex-col md:flex-row justify-between items-center gap-6"
    >
      <div
        class="flex flex-col md:flex-row items-center gap-6 w-full md:w-auto"
      >
        <div class="relative">
          <div
            class="w-20 h-20 rounded-full bg-primary/10 border-[3px] border-primary flex items-center justify-center overflow-hidden"
          >
            <span class="material-symbols-outlined text-primary text-4xl"
              >person</span
            >
          </div>
        </div>
        <div class="text-center md:text-left">
          <div class="flex flex-col md:flex-row items-center gap-3">
            <h1 class="text-3xl font-black text-slate-900 dark:text-white">
              {{ user.name }}
            </h1>
            <span
              class="px-3 py-1 bg-primary/10 text-primary text-[10px] font-bold uppercase tracking-wider rounded-full border border-primary/20"
            >
              {{ rank }}
            </span>
          </div>
          <p class="text-sm text-slate-400 mt-1">
            Membre depuis le {{ formatDate(user.createdAt) }}
          </p>
        </div>
      </div>
      <div class="flex flex-col items-center md:items-end w-full md:w-auto">
        <span
          class="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-[-4px]"
          >Rang ELO</span
        >
        <div class="flex items-baseline gap-1">
          <span class="text-5xl font-black text-slate-900 dark:text-white">{{
            elo
          }}</span>
          <span
            class="material-symbols-outlined font-black"
            :class="eloTrend >= 0 ? 'text-primary' : 'text-red-400'"
          >
            {{ eloTrend >= 0 ? "trending_up" : "trending_down" }}
          </span>
        </div>
        <p class="text-[10px] text-slate-400 mt-1 uppercase tracking-tight">
          Dernière connexion: {{ timeAgo(user.lastConnection) }}
        </p>
      </div>
    </header>

    <!-- Level Progress -->
    <section
      class="bg-slate-900 dark:bg-slate-800 text-white rounded-2xl p-6 md:p-8 shadow-xl"
    >
      <div class="flex items-center justify-between mb-6">
        <div class="flex items-center gap-3">
          <h2 class="text-2xl font-black">Niveau {{ level }}</h2>
          <span class="material-symbols-outlined text-primary text-3xl"
            >arrow_circle_up</span
          >
        </div>
        <div class="hidden md:block text-right">
          <p class="text-xs text-slate-400 uppercase font-bold">
            Prochain palier
          </p>
          <p class="text-sm font-medium">{{ nextRank }}</p>
        </div>
      </div>
      <div class="space-y-3">
        <div class="w-full h-3 bg-slate-700 rounded-full overflow-hidden">
          <div
            class="h-full bg-primary rounded-full transition-all duration-500"
            :style="{ width: progressPercent + '%' }"
          ></div>
        </div>
        <div class="flex justify-between text-xs font-bold tracking-tight">
          <span class="text-primary"
            >{{ currentLevelXp.toLocaleString("fr-FR") }} XP</span
          >
          <span class="text-slate-400">
            <template v-if="rank === 'Légende'">∞</template>
            <template v-else
              >{{ xpToNext.toLocaleString("fr-FR") }} XP pour Niveau
              {{ level + 1 }}</template
            >
          </span>
        </div>
      </div>
    </section>

    <!-- Stats Grid -->
    <section class="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
      <div
        class="bg-white dark:bg-slate-900 p-4 md:p-5 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm"
      >
        <div class="flex items-center gap-3 mb-2">
          <div
            class="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center"
          >
            <span class="material-symbols-outlined text-primary text-lg"
              >speed</span
            >
          </div>
          <p
            class="text-[10px] font-bold text-slate-400 uppercase leading-tight"
          >
            Mots / Min
          </p>
        </div>
        <p
          class="text-2xl md:text-3xl font-black text-slate-900 dark:text-white"
        >
          {{ stats?.wordsPerMin ?? 0 }}
        </p>
      </div>

      <div
        class="bg-white dark:bg-slate-900 p-4 md:p-5 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm"
      >
        <div class="flex items-center gap-3 mb-2">
          <div
            class="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center"
          >
            <span class="material-symbols-outlined text-primary text-lg"
              >workspace_premium</span
            >
          </div>
          <p
            class="text-[10px] font-bold text-slate-400 uppercase leading-tight"
          >
            Victoires / Matchs
          </p>
        </div>
        <div class="flex items-baseline gap-1">
          <p
            class="text-2xl md:text-3xl font-black text-slate-900 dark:text-white"
          >
            {{ stats?.wins ?? 0 }}
          </p>
          <span class="text-slate-300 text-lg">/</span>
          <span class="text-lg font-bold text-slate-400">{{
            stats?.gamesPlayed ?? 0
          }}</span>
        </div>
      </div>

      <div
        class="bg-white dark:bg-slate-900 p-4 md:p-5 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm"
      >
        <div class="flex items-center gap-3 mb-2">
          <div
            class="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center"
          >
            <span class="material-symbols-outlined text-primary text-lg"
              >spellcheck</span
            >
          </div>
          <p
            class="text-[10px] font-bold text-slate-400 uppercase leading-tight"
          >
            Phrases Correctes
          </p>
        </div>
        <p
          class="text-2xl md:text-3xl font-black text-slate-900 dark:text-white"
        >
          {{ (stats?.correctSentencesTotal ?? 0).toLocaleString("fr-FR") }}
        </p>
      </div>

      <div
        class="bg-white dark:bg-slate-900 p-4 md:p-5 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm"
      >
        <div class="flex items-center gap-3 mb-2">
          <div
            class="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center"
          >
            <span class="material-symbols-outlined text-primary text-lg"
              >schedule</span
            >
          </div>
          <p
            class="text-[10px] font-bold text-slate-400 uppercase leading-tight"
          >
            Temps de jeu
          </p>
        </div>
        <p
          class="text-2xl md:text-3xl font-black text-slate-900 dark:text-white"
        >
          {{ formatTime(stats?.timePlayed ?? 0) }}
        </p>
      </div>
    </section>

    <!-- Heatmap -->
    <section
      class="bg-white dark:bg-slate-900 p-4 md:p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden"
    >
      <div
        class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-4"
      >
        <h3 class="text-xl font-black text-slate-900 dark:text-white">
          Assiduité
        </h3>
        <div class="flex items-center gap-2">
          <span class="text-[10px] font-bold text-slate-400 uppercase"
            >Moins</span
          >
          <div class="flex gap-1">
            <div
              class="w-3 h-3 rounded-sm"
              style="background-color: #f1f5f9"
            ></div>
            <div
              class="w-3 h-3 rounded-sm"
              style="background-color: rgba(93, 230, 25, 0.2)"
            ></div>
            <div
              class="w-3 h-3 rounded-sm"
              style="background-color: rgba(93, 230, 25, 0.4)"
            ></div>
            <div
              class="w-3 h-3 rounded-sm"
              style="background-color: rgba(93, 230, 25, 0.7)"
            ></div>
            <div
              class="w-3 h-3 rounded-sm"
              style="background-color: rgb(93, 230, 25)"
            ></div>
          </div>
          <span class="text-[10px] font-bold text-slate-400 uppercase"
            >Plus</span
          >
        </div>
      </div>
      <!-- Desktop: daily heatmap -->
      <div class="hidden md:block overflow-x-auto pb-2">
        <div class="min-w-[680px]">
          <div
            ref="heatmapContainer"
            style="
              display: grid;
              grid-template-rows: repeat(7, 1fr);
              grid-auto-flow: column;
              gap: 3px;
            "
          ></div>
        </div>
      </div>
      <!-- Mobile: weekly heatmap -->
      <div class="md:hidden">
        <div ref="heatmapContainerMobile" class="flex gap-1 flex-wrap"></div>
      </div>
    </section>

    <!-- Match History -->
    <section
      class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden"
    >
      <div class="p-6 md:p-8 border-b border-slate-50 dark:border-slate-800">
        <h3 class="text-xl font-black text-slate-900 dark:text-white">
          Historique des matchs
        </h3>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse">
          <thead>
            <tr
              class="bg-slate-50/50 dark:bg-slate-800/50 text-[10px] uppercase tracking-widest text-slate-400 font-bold"
            >
              <th class="px-6 py-4">Position</th>
              <th class="px-6 py-4">Phrases</th>
              <th class="px-6 py-4">ELO</th>
              <th class="px-6 py-4">XP</th>
              <th class="px-6 py-4">Date</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-50 dark:divide-slate-800">
            <tr v-if="allHistory.length === 0">
              <td colspan="5" class="px-6 py-8 text-center text-slate-400">
                Aucun match joué
              </td>
            </tr>
            <tr
              v-for="game in allHistory"
              :key="game.id"
              class="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors"
            >
              <td class="px-6 py-4">
                <span
                  class="font-black"
                  :class="game.rank === 1 ? 'text-primary' : 'text-slate-400'"
                >
                  #{{ game.rank }}
                </span>
              </td>
              <td class="px-6 py-4 text-slate-500">
                {{ game.correctSentences }} correctes
              </td>
              <td class="px-6 py-4">
                <span
                  class="font-bold"
                  :class="game.eloGained >= 0 ? 'text-primary' : 'text-red-400'"
                >
                  {{
                    game.eloGained >= 0 ? `+${game.eloGained}` : game.eloGained
                  }}
                </span>
              </td>
              <td
                class="px-6 py-4 font-medium text-slate-600 dark:text-slate-400"
              >
                +{{ game.experienceGained }} XP
              </td>
              <td class="px-6 py-4 text-xs text-slate-400">
                {{ gameTimeAgo(game.game.startedAt) }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div
        v-if="allHistory.length > 0"
        class="p-4 bg-slate-50/30 dark:bg-slate-800/30 flex justify-center"
      >
        <button
          @click="loadMore"
          :disabled="noMoreHistory"
          class="flex items-center gap-2 text-slate-400 hover:text-slate-900 dark:hover:text-white font-bold text-sm transition-colors py-2 px-4 rounded-xl border border-transparent hover:border-slate-200 dark:hover:border-slate-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {{ noMoreHistory ? "Aucun autre match" : "Charger plus" }}
          <span v-if="!noMoreHistory" class="material-symbols-outlined"
            >expand_more</span
          >
        </button>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, nextTick } from "vue";

const props = defineProps<{
  username: string;
  apiUrl: string;
}>();

const user = ref<any>(null);
const stats = ref<any>(null);
const heatmap = ref<Record<string, number>>({});
const initialHistory = ref<any[]>([]);
const extraHistory = ref<any[]>([]);
const error = ref(false);
const noMoreHistory = ref(false);
const heatmapContainer = ref<HTMLElement | null>(null);
const heatmapContainerMobile = ref<HTMLElement | null>(null);

const allHistory = computed(() => [
  ...initialHistory.value,
  ...extraHistory.value,
]);

const XP_RANKS = [
  { name: "Novice", thresholds: [0, 150, 350] },
  { name: "Apprenti", thresholds: [600, 1000, 1500] },
  { name: "Éclaireur", thresholds: [2200, 3200, 4500] },
  { name: "Vétéran", thresholds: [6500, 9500, 13500] },
  { name: "Expert", thresholds: [19000, 27000, 38000] },
  { name: "Élite", thresholds: [54000, 76000, 107000] },
  { name: "Maître", thresholds: [150000, 210000, 295000] },
  { name: "Grand Maître", thresholds: [415000, 580000, 815000] },
  { name: "Challenger", thresholds: [1145000, 1600000, 2200000] },
  { name: "Légende", thresholds: [3100000] },
];

const ROMAN = ["I", "II", "III"];

function getRankFromXp(xpValue: number): string {
  let currentRankName = XP_RANKS[0].name;
  let currentSubLevel = 0;

  for (let i = 0; i < XP_RANKS.length; i++) {
    const tier = XP_RANKS[i];
    for (let j = 0; j < tier.thresholds.length; j++) {
      if (xpValue >= tier.thresholds[j]) {
        currentRankName = tier.name;
        currentSubLevel = j;
      } else {
        break;
      }
    }
  }

  // Légende has no sub-levels and no rank above it
  if (currentRankName === "Légende") return "Légende";

  return `${currentRankName} ${ROMAN[currentSubLevel]}`;
}

function getNextRankFromXp(xpValue: number): string {
  for (let i = 0; i < XP_RANKS.length; i++) {
    const tier = XP_RANKS[i];
    for (let j = 0; j < tier.thresholds.length; j++) {
      if (xpValue < tier.thresholds[j]) {
        if (tier.name === "Légende") return "—";
        return `${tier.name} ${ROMAN[j]}`;
      }
    }
  }
  return "—";
}

function getXpToNextRank(xpValue: number): number {
  for (let i = 0; i < XP_RANKS.length; i++) {
    const tier = XP_RANKS[i];
    for (let j = 0; j < tier.thresholds.length; j++) {
      if (xpValue < tier.thresholds[j]) {
        return tier.thresholds[j] - xpValue;
      }
    }
  }
  return 0;
}

function getCurrentRankXpBounds(xpValue: number): {
  start: number;
  end: number;
} {
  let start = 0;
  let end = 100;

  for (let i = 0; i < XP_RANKS.length; i++) {
    const tier = XP_RANKS[i];
    for (let j = 0; j < tier.thresholds.length; j++) {
      const nextThreshold =
        j + 1 < tier.thresholds.length
          ? tier.thresholds[j + 1]
          : i + 1 < XP_RANKS.length
            ? XP_RANKS[i + 1].thresholds[0]
            : null;

      if (
        xpValue >= tier.thresholds[j] &&
        (nextThreshold === null || xpValue < nextThreshold)
      ) {
        start = tier.thresholds[j];
        end = nextThreshold === null ? tier.thresholds[j] : nextThreshold;
        return { start, end };
      }
    }
  }

  return { start, end };
}

// Computed
const xp = computed(() => stats.value?.experience ?? 0);
const level = computed(() => {
  // Level is simply the total sub-rank index (0-based)
  let idx = 0;
  for (let i = 0; i < XP_RANKS.length; i++) {
    for (let j = 0; j < XP_RANKS[i].thresholds.length; j++) {
      if (xp.value >= XP_RANKS[i].thresholds[j]) idx = i * 3 + j + 1;
    }
  }
  return idx;
});
const rank = computed(() => getRankFromXp(xp.value));
const nextRank = computed(() => getNextRankFromXp(xp.value));
const xpToNext = computed(() => getXpToNextRank(xp.value));
const rankBounds = computed(() => getCurrentRankXpBounds(xp.value));
const currentLevelXp = computed(() => xp.value - rankBounds.value.start);
const rankXpRange = computed(
  () => rankBounds.value.end - rankBounds.value.start,
);
const progressPercent = computed(() =>
  rankXpRange.value <= 0
    ? 100
    : Math.min((currentLevelXp.value / rankXpRange.value) * 100, 100),
);

const elo = computed(() => stats.value?.elo ?? 900);
const eloTrend = computed(() =>
  initialHistory.value.length > 0 ? initialHistory.value[0].eloGained : 0,
);

function formatTime(seconds: number): string {
  if (seconds < 3600) return `${Math.round(seconds / 60)}min`;
  return `${(seconds / 3600).toFixed(1)}h`;
}

function formatDate(date: string): string {
  return new Date(date).toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function timeAgo(date: string): string {
  const diff = Date.now() - new Date(date).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "à l'instant";
  if (minutes < 60) return `il y a ${minutes}min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `il y a ${hours}h`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `il y a ${days}j`;
  const months = Math.floor(days / 30);
  return `il y a ${months} mois`;
}

function gameTimeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "À l'instant";
  if (minutes < 60) return `Il y a ${minutes}min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `Il y a ${hours}h`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "Hier";
  if (days < 7) return `Il y a ${days}j`;
  if (days < 30) return `Il y a ${Math.floor(days / 7)} sem.`;
  return new Date(dateStr).toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "short",
  });
}

// Clé AAAA-MM-JJ du jour local ("sv-SE" donne ce format) : toISOString() passe en UTC et décale d'un jour
function dayKey(date: Date): string {
  return date.toLocaleDateString("sv-SE");
}

// Heatmap rendering (desktop: daily)
function renderHeatmap() {
  const container = heatmapContainer.value;
  if (!container) return;

  container.innerHTML = "";

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const days: Date[] = [];
  for (let i = 364; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    days.push(d);
  }

  const values = Object.values(heatmap.value);
  const maxGames = values.length > 0 ? Math.max(...values) : 1;

  // Pad so first column starts on Monday
  const firstDay = days[0];
  const dayOfWeek = (firstDay.getDay() + 6) % 7;
  for (let i = 0; i < dayOfWeek; i++) {
    const spacer = document.createElement("div");
    spacer.style.cssText = "width:10px;height:10px;";
    container.appendChild(spacer);
  }

  days.forEach((date) => {
    const key = dayKey(date);
    const count = heatmap.value[key] || 0;

    const square = document.createElement("div");
    square.style.cssText =
      "width:10px;height:10px;border-radius:2px;transition:background-color 0.2s;cursor:pointer;";

    if (count === 0) {
      square.style.backgroundColor = "#f1f5f9";
    } else {
      const ratio = count / maxGames;
      if (ratio <= 0.25)
        square.style.backgroundColor = "rgba(93, 230, 25, 0.2)";
      else if (ratio <= 0.5)
        square.style.backgroundColor = "rgba(93, 230, 25, 0.4)";
      else if (ratio <= 0.75)
        square.style.backgroundColor = "rgba(93, 230, 25, 0.7)";
      else square.style.backgroundColor = "rgb(93, 230, 25)";
    }

    const dateStr = date.toLocaleDateString("fr-FR", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
    square.title = `${dateStr}: ${count} partie${count !== 1 ? "s" : ""}`;
    container.appendChild(square);
  });
}

// Heatmap rendering (mobile: weekly)
function renderHeatmapMobile() {
  const container = heatmapContainerMobile.value;
  if (!container) return;

  container.innerHTML = "";

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Build weekly buckets for the last 52 weeks
  const weeks: { label: string; count: number }[] = [];
  for (let w = 51; w >= 0; w--) {
    let weekCount = 0;
    // Find Monday of that week
    const monday = new Date(today);
    // Go back to current Monday first
    const currentDayOfWeek = (today.getDay() + 6) % 7;
    monday.setDate(today.getDate() - currentDayOfWeek - w * 7);

    for (let d = 0; d < 7; d++) {
      const day = new Date(monday);
      day.setDate(monday.getDate() + d);
      if (day > today) break;
      const key = dayKey(day);
      weekCount += heatmap.value[key] || 0;
    }

    // Label: show month/week start
    const weekLabel = monday.toLocaleDateString("fr-FR", {
      day: "numeric",
      month: "short",
    });
    weeks.push({ label: weekLabel, count: weekCount });
  }

  const maxGames =
    weeks.length > 0 ? Math.max(...weeks.map((w) => w.count), 1) : 1;

  weeks.forEach(({ label, count }) => {
    const square = document.createElement("div");
    square.style.cssText =
      "width:14px;height:14px;border-radius:3px;transition:background-color 0.2s;cursor:pointer;flex-shrink:0;";

    if (count === 0) {
      square.style.backgroundColor = "#f1f5f9";
    } else {
      const ratio = count / maxGames;
      if (ratio <= 0.25)
        square.style.backgroundColor = "rgba(93, 230, 25, 0.2)";
      else if (ratio <= 0.5)
        square.style.backgroundColor = "rgba(93, 230, 25, 0.4)";
      else if (ratio <= 0.75)
        square.style.backgroundColor = "rgba(93, 230, 25, 0.7)";
      else square.style.backgroundColor = "rgb(93, 230, 25)";
    }

    square.title = `Semaine du ${label}: ${count} partie${count !== 1 ? "s" : ""}`;
    container.appendChild(square);
  });
}

// Load more history
async function loadMore() {
  if (noMoreHistory.value) return;
  const offset = allHistory.value.length;

  try {
    const res = await fetch(
      `${props.apiUrl}/user/history-full/${user.value.id}?offset=${offset}`,
    );
    if (!res.ok) return;
    const games = await res.json();

    if (games.length === 0) {
      noMoreHistory.value = true;
      return;
    }

    extraHistory.value.push(...games);

    if (games.length < 10) {
      noMoreHistory.value = true;
    }
  } catch (e) {
    console.error("Failed to load more history", e);
  }
}

// Fetch all data on mount
onMounted(async () => {
  try {
    const userRes = await fetch(
      `${props.apiUrl}/user/by-name/${encodeURIComponent(props.username)}`,
    );
    if (!userRes.ok) throw new Error("User not found");
    user.value = await userRes.json();

    const [statsRes, heatmapRes, historyRes] = await Promise.all([
      fetch(`${props.apiUrl}/user/stats/${user.value.id}`),
      fetch(`${props.apiUrl}/user/heatmap/${user.value.id}`),
      fetch(`${props.apiUrl}/user/history-full/${user.value.id}`),
    ]);

    if (statsRes.ok) stats.value = await statsRes.json();
    if (heatmapRes.ok) {
      for (const date of await heatmapRes.json()) {
        const key = dayKey(new Date(date));
        heatmap.value[key] = (heatmap.value[key] || 0) + 1;
      }
    }
    if (historyRes.ok) initialHistory.value = await historyRes.json();

    await nextTick();
    renderHeatmap();
    renderHeatmapMobile();
  } catch (e) {
    error.value = true;
  }
});
</script>
