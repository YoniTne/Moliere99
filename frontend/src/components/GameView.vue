<script setup lang="ts">
import { getWebSocket } from "../utils/websocket.ts";
import { ref, computed, onMounted, onUnmounted } from "vue";
import { fetchUserSession } from "../utils/auth.ts";

interface Game {
  codeId: string;
  mode: string;
  list_players: Player[];
}

interface Player {
  id: string;
  name: string;
  points: string;
  initials: string;
  state: "you" | "eliminated" | "normal";
  rank: number;
  lives: number;
  gauge: number;
  currentSentences: Sentences;
  responses: Record<
    number,
    { response: string; correct: boolean; pointsGained: number }
  >;
}

interface Sentences {
  id: string;
  content: string;
  numberSentences: number;
}

const timeLeft = ref(30);
const totalTime = 30;
const correction = ref("");

let timerInterval: ReturnType<typeof setInterval> | null = null;

const GameData = ref<Game | null>(null);
const currentPlayer = ref<Player | null>(null);

let currentNumberSentences = ref<number>(
  currentPlayer.value?.currentSentences?.numberSentences ?? 0,
);

let ws = getWebSocket();

onMounted(() => {
  const storedGame = sessionStorage.getItem("game");
  if (storedGame) {
    GameData.value = JSON.parse(storedGame);
  }

  ws.onopen = async () => {
    const user: Player = await fetchUserSession();

    const data = JSON.stringify({
      type: "connect_game",
      gameId: GameData.value?.codeId,
    });
    ws?.send(data);

    const foundPlayer = GameData.value?.list_players.find(
      (p: Player) => p.id === user.id,
    );
    currentPlayer.value = foundPlayer ? foundPlayer : null;
  };

  ws.onmessage = (event: MessageEvent) => {
    const data = JSON.parse(event.data);
    if (data.type === "game_update" && data.game) {
      if (GameData.value && data.game.codeId !== GameData.value.codeId) {
        return;
      }
      GameData.value = data.game;

      const player = GameData.value?.list_players.find(
        (p: Player) => p.id === currentPlayer.value?.id,
      );

      if (player) {
        player.state = "you";

        if (currentPlayer.value) {
          currentPlayer.value.points = player.points;
          currentPlayer.value.rank = player.rank;
          currentPlayer.value.responses = player.responses;
          console.log(currentPlayer.value.points);
        }
      }
    }

    if (data.type === "new_sentences" && data.sentences) {
      if (currentPlayer.value) {
        const new_sentences: Sentences = data.sentences;
        currentPlayer.value.currentSentences = new_sentences;

        currentNumberSentences.value = new_sentences.numberSentences;
        scrambled.value = "";

        // Reset timer for the new sentence
        timeLeft.value = totalTime;
      }
    }

    // Battle Royale : un adversaire a répondu juste et nous attaque
    if (data.type === "attack" && typeof data.from === "string") {
      showAttack(data.from, data.effect === "scramble" ? "scramble" : "blur");
    }

    if (
      data.type === "classement_game" &&
      data.result_player &&
      data.result_game
    ) {
      sessionStorage.setItem(
        "stats",
        JSON.stringify({
          player: data.result_player,
          game: data.result_game,
        }),
      );
      window.location.href = "/game/result";
    }

    if (data.type === "update_score" && data.list_players) {
      if (GameData.value) {
        GameData.value.list_players = data.list_players;
        const player = GameData.value.list_players.find(
          (p: Player) => p.id === currentPlayer.value?.id,
        );

        if (player) {
          player.state = "you";
        }
      }
    }
  };
});

onUnmounted(() => {
  if (ws) ws.close();
});

const isEndurance = computed(() => GameData.value?.mode === "Endurance");
// Lu dans le classement : mis à jour à chaque réponse de n'importe quel joueur
const myLives = computed(
  () =>
    GameData.value?.list_players.find((p) => p.id === currentPlayer.value?.id)
      ?.lives ?? 3,
);

const playersRemaining = computed(() =>
  GameData.value
    ? GameData.value.list_players.filter((p) => p.state !== "eliminated").length
    : 0,
);
const timerDisplay = computed(() => {
  const s = timeLeft.value;
  return s < 10 ? `0${s}` : `${s}`;
});

const timerDashOffset = computed(() => {
  const circumference = 2 * Math.PI * 28;
  return circumference - (timeLeft.value / totalTime) * circumference;
});

const isBattleRoyale = computed(() => GameData.value?.mode === "Battle royale");
const myGauge = computed(
  () =>
    GameData.value?.list_players.find((p) => p.id === currentPlayer.value?.id)
      ?.gauge ?? 0,
);
const gaugeColor = (gauge: number) =>
  gauge >= 75 ? "bg-red-500" : gauge >= 50 ? "bg-orange-500" : "bg-primary";

// Effet d'attaque : phrase floue ou lettres mélangées pendant quelques secondes
const ATTACK_MS = 4000;
const attackFrom = ref<string | null>(null);
const attackEffect = ref<"blur" | "scramble" | null>(null);
const scrambled = ref("");
let attackTimeout: ReturnType<typeof setTimeout> | null = null;

function scramble(text: string) {
  return text.replace(/\p{L}+/gu, (word) =>
    [...word].sort(() => Math.random() - 0.5).join(""),
  );
}

function showAttack(from: string, effect: "blur" | "scramble") {
  attackFrom.value = from;
  attackEffect.value = effect;
  scrambled.value = scramble(currentPlayer.value?.currentSentences?.content ?? "");
  if (attackTimeout) clearTimeout(attackTimeout);
  attackTimeout = setTimeout(() => {
    attackFrom.value = null;
    attackEffect.value = null;
  }, ATTACK_MS);
}

// Lettres mélangées : seulement sur la phrase visée, pas sur la suivante
const displayedSentence = computed(() =>
  attackEffect.value === "scramble" && scrambled.value
    ? scrambled.value
    : currentPlayer.value?.currentSentences?.content,
);

function submitCorrection(timeout: boolean = false) {
  let text = correction.value.trim();

  if (timeout && !text) {
    text = " ";
  } else if (!text) {
    console.log("return");
    return;
  }
  correction.value = "";

  const data = JSON.stringify({
    type: "reponse_sentences",
    answer: text,
    gameId: GameData.value?.codeId,
    // Le serveur ignore une réponse arrivée après qu'il a passé la phrase
    sentence: currentNumberSentences.value,
  });
  ws?.send(data);
}

function handleKeydown(e: KeyboardEvent) {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    submitCorrection();
  }
}

onMounted(() => {
  timerInterval = setInterval(() => {
    timeLeft.value--;
    if (timeLeft.value <= 0) {
      submitCorrection(true);
      timeLeft.value = totalTime;
    }
  }, 1000);
});

onUnmounted(() => {
  if (timerInterval) clearInterval(timerInterval);
});
</script>

<template>
  <div class="h-full w-full flex flex-col overflow-hidden">
    <!-- Top Bar -->
    <header
      class="h-14 md:h-16 px-4 md:px-8 shrink-0 max-w-[1600px] w-full mx-auto flex items-center justify-between"
    >
      <!-- Joueurs count (left) -->
      <div
        class="flex items-center gap-2 text-slate-500 font-semibold bg-white/50 px-3 py-1 rounded-lg border border-white/60"
      >
        <span class="material-symbols-outlined text-xl">group</span>
        <span>{{ playersRemaining }} Joueurs</span>
      </div>

      <!-- Vies restantes (Endurance) -->
      <div
        v-if="isEndurance"
        class="flex items-center gap-1"
        :aria-label="`${myLives} vies restantes`"
      >
        <span
          v-for="i in 3"
          :key="i"
          :class="[
            'material-symbols-outlined text-2xl',
            i <= myLives ? 'text-red-500' : 'text-slate-300',
          ]"
          >favorite</span
        >
      </div>

      <!-- Current player profile (right) -->
      <div class="flex items-center gap-3">
        <div class="text-right">
          <p class="text-[10px] font-bold text-slate-400 uppercase">Joueur</p>
          <p class="font-bold text-sm">{{ currentPlayer?.name }}</p>
        </div>
        <div
          class="w-9 h-9 md:w-10 md:h-10 rounded-full bg-primary border-2 border-white flex items-center justify-center font-bold text-white text-sm shadow-sm"
        >
          {{ currentPlayer?.initials }}
        </div>
      </div>
    </header>

    <!-- Main Content -->
    <main
      class="flex-1 flex overflow-hidden px-4 md:px-8 pb-4 md:pb-6 gap-6 min-h-0 max-w-[1600px] w-full mx-auto"
    >
      <!-- Left Sidebar: Leaderboard — hidden on mobile -->
      <aside class="hidden md:block w-56 shrink-0">
        <div
          class="h-full glass-panel rounded-xl p-4 overflow-y-auto no-scrollbar flex flex-col gap-2"
        >
          <h2
            class="flex items-center gap-2 font-extrabold text-sm uppercase tracking-tighter text-slate-400 mb-1"
          >
            <span class="material-symbols-outlined text-lg">leaderboard</span>
            Classement
          </h2>
          <div
            v-for="player in GameData?.list_players"
            :key="player.id"
            :class="[
              'flex items-center gap-3 p-2 rounded-xl',
              player.state === 'you'
                ? 'bg-primary/10 border border-primary/30'
                : player.state === 'eliminated'
                  ? 'opacity-50 grayscale'
                  : player.rank === 1
                    ? 'bg-white/60 border border-white'
                    : 'border border-transparent',
            ]"
          >
            <span class="font-bold text-slate-400 w-4 text-xs">{{
              player.rank
            }}</span>
            <div
              :class="[
                'w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs',
                player.state === 'you'
                  ? 'bg-primary border-2 border-primary text-white'
                  : 'bg-slate-200 text-slate-500',
              ]"
            >
              {{ player.initials }}
            </div>
            <div class="flex-1 min-w-0">
              <p class="font-bold text-sm truncate">{{ player.name }}</p>
              <p
                v-if="player.state === 'eliminated'"
                class="text-[10px] text-red-500 font-extrabold uppercase"
              >
                Éliminé
              </p>
              <p
                v-else-if="player.state === 'you'"
                class="text-[10px] text-primary font-bold italic"
              >
                C'est vous
              </p>
              <p v-else class="text-[10px] text-primary font-bold">
                {{ player.points }} pts
              </p>
              <div
                v-if="isBattleRoyale && player.state !== 'eliminated'"
                class="h-1 w-full bg-slate-200 rounded-full overflow-hidden mt-1"
              >
                <div
                  :class="['h-full transition-all', gaugeColor(player.gauge)]"
                  :style="{ width: `${player.gauge}%` }"
                ></div>
              </div>
            </div>
          </div>
        </div>
      </aside>

      <!-- Gameplay Area -->
      <section class="flex-1 flex flex-col min-h-0">
        <!-- Question Card -->
        <div
          class="glass-panel flex-1 rounded-xl p-5 md:p-8 lg:p-12 flex flex-col items-center text-center relative overflow-y-auto"
        >
          <!-- Timer centered at top -->
          <div class="flex flex-col items-center mb-4 md:mb-6">
            <div
              class="relative w-14 h-14 md:w-16 md:h-16 flex items-center justify-center"
            >
              <svg
                class="absolute w-full h-full -rotate-90"
                viewBox="0 0 64 64"
              >
                <circle
                  cx="32"
                  cy="32"
                  r="28"
                  fill="transparent"
                  stroke="currentColor"
                  stroke-width="4"
                  class="text-slate-200"
                />
                <circle
                  cx="32"
                  cy="32"
                  r="28"
                  fill="transparent"
                  stroke="currentColor"
                  stroke-width="4"
                  class="text-primary"
                  :stroke-dasharray="2 * Math.PI * 28"
                  :stroke-dashoffset="timerDashOffset"
                  stroke-linecap="round"
                />
              </svg>
              <span class="text-xl md:text-2xl font-extrabold">{{
                timerDisplay
              }}</span>
            </div>
            <span
              class="text-[10px] uppercase font-bold tracking-widest text-slate-400 mt-1"
              >Secondes</span
            >
          </div>

          <!-- Quote icon + Question -->
          <div class="mb-3 md:mb-4">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="32"
              height="32"
              viewBox="0 0 24 24"
              fill="currentColor"
              class="text-primary opacity-40 md:w-10 md:h-10"
            >
              <path d="M6 17h3l2-4V7H5v6h3zm8 0h3l2-4V7h-6v6h3z" />
            </svg>
          </div>
          <p
            v-if="attackFrom"
            role="status"
            class="mb-3 px-4 py-2 rounded-xl bg-red-500 text-white font-extrabold animate-bounce"
          >
            ⚔️ {{ attackFrom }} vous attaque !
          </p>
          <h1
            :class="[
              'text-xl md:text-2xl lg:text-4xl font-extrabold leading-tight max-w-2xl mb-5 md:mb-8 transition',
              attackEffect === 'blur' ? 'blur-sm' : '',
            ]"
          >
            « {{ displayedSentence }}»
          </h1>

          <!-- Input + bouton : correcteur du navigateur coupé, sinon il souligne les fautes -->
          <div class="w-full max-w-2xl space-y-3 md:space-y-4">
            <div class="relative">
              <textarea
                v-model="correction"
                class="w-full bg-white/80 border-2 border-slate-100 rounded-xl p-4 md:p-5 text-base md:text-lg font-medium focus:ring-4 focus:ring-primary/20 focus:border-primary transition-all resize-none shadow-sm"
                placeholder="Saisissez la correction ici..."
                rows="2"
                autocorrect="off"
                autocomplete="off"
                autocapitalize="off"
                spellcheck="false"
                @keydown="handleKeydown"
              ></textarea>
              <div class="absolute right-4 bottom-3 text-slate-300 text-xs">
                Enter ↵
              </div>
            </div>
            <!-- () : sinon Vue passe l'événement en "timeout" et un clic à vide envoie " " -->
            <button
              class="w-full bg-primary hover:brightness-110 text-slate-900 font-extrabold text-base md:text-lg py-3 md:py-4 rounded-xl shadow-lg shadow-primary/20 transform transition active:scale-[0.98]"
              @click="submitCorrection()"
            >
              VALIDER LA CORRECTION
            </button>
          </div>

          <!-- Progression -->
          <div class="w-full max-w-2xl mt-5 md:mt-8 flex items-center gap-4">
            <div class="flex-1">
              <div class="flex justify-between mb-1.5">
                <span
                  class="text-xs font-extrabold uppercase tracking-widest text-slate-500"
                  >{{ isBattleRoyale ? "Danger" : "Progression" }}</span
                >
                <span class="text-xs font-extrabold text-slate-900"
                  >Question {{ currentNumberSentences }}</span
                >
              </div>
              <!-- Battle Royale : l'écran se remplit à chaque faute et attaque, éliminé à 100 % -->
              <div
                v-if="isBattleRoyale"
                class="h-3 w-full bg-slate-200 rounded-full overflow-hidden"
                role="meter"
                aria-label="Jauge de danger"
                :aria-valuenow="myGauge"
                aria-valuemin="0"
                aria-valuemax="100"
              >
                <div
                  :class="['h-full transition-all', gaugeColor(myGauge)]"
                  :style="{ width: `${myGauge}%` }"
                ></div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  </div>
</template>

<style scoped>
.glass-panel {
  background: rgba(255, 255, 255, 0.7);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.3);
  box-shadow: 0 8px 32px 0 rgba(31, 38, 135, 0.07);
}
.no-scrollbar::-webkit-scrollbar {
  display: none;
}
.no-scrollbar {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
</style>
