<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed } from "vue";
import { getWebSocket } from "../utils/websocket.ts";
import { fetchUserSession } from "../utils/auth.ts";
interface Lobby {
  nb_joueur: number;
  code_lobby: string;
  list_players: Player[];
  list_message: Message[];
  mode: string;
  timeBeforeStart: number;
}

interface Player {
  id: string;
  name: string;
  initials: string;
  isCurrentUser: boolean;
}

interface Message {
  id: number;
  authorId: string;
  authorname: string;
  text: string;
  time: Date;
  isCurrentUser: boolean;
}

const LobbyData = ref<Lobby | null>(null);
const user = ref<Player | null>(null);

let ws = getWebSocket();

onMounted(() => {
  ws.onopen = async () => {
    user.value = await fetchUserSession();
    const data = JSON.stringify({ type: "connect_lobby", user: user.value });
    ws?.send(data);
  };

  ws.onmessage = (event: MessageEvent) => {
    const data = JSON.parse(event.data);
    if (data.type === "lobby_update" && data.lobby) {
      if (
        LobbyData.value &&
        data.lobby.code_lobby !== LobbyData.value.code_lobby
      ) {
        return;
      }
      LobbyData.value = data.lobby;

      const player = LobbyData.value?.list_players.find(
        (p: Player) => p.id === user.value?.id,
      );
      if (player) {
        player.isCurrentUser = true;
      }
    }
    if (data.type === "game_load" && data.game) {
      sessionStorage.setItem("game", JSON.stringify(data.game));
      window.location.href = "/game";
    }
  };
});

async function exit_lobby() {
  user.value = await fetchUserSession();
  const data = JSON.stringify({ type: "exit_lobby", user: user.value });
  ws?.send(data);

  window.location.href = "/gamemode";
}

onUnmounted(() => {
  if (ws) ws.close();
});

const chatInput = ref("");

const playerCount = computed(
  () => `${LobbyData.value?.nb_joueur} / 99 JOUEURS`,
);

async function sendMessage() {
  const text = chatInput.value.trim();
  if (!text) return;

  user.value = await fetchUserSession();
  const data = JSON.stringify({
    type: "sendmessage",
    user: user.value,
    message: text,
  });
  ws?.send(data);

  chatInput.value = "";
}
</script>

<template>
  <div
    class="h-[calc(100vh-5rem)] w-full flex flex-col p-2 sm:p-4 md:p-6 lg:p-10 max-w-[1600px] mx-auto overflow-hidden"
  >
    <!-- Subtle background glow -->
    <div class="glow-bg"></div>

    <!-- Header -->
    <header class="flex justify-between items-end mb-4 md:mb-8 flex-shrink-0">
      <div class="flex flex-col">
        <span
          class="bg-primary/20 text-primary text-xs font-extrabold px-3 py-1 rounded-full border border-primary/30 tracking-wider w-fit"
        >
          LOBBY EN COURS
        </span>
      </div>
      <div class="text-right">
        <p class="text-primary font-black text-3xl tracking-tight">
          {{ playerCount }}
        </p>
        <p
          class="text-slate-400 text-sm font-semibold uppercase tracking-widest"
        >
          En attente de compétiteurs
        </p>
      </div>
    </header>

    <!-- Dashboard Grid Responsive -->
    <div
      class="flex-1 flex flex-col gap-6 md:grid md:grid-cols-12 md:gap-6 min-h-0"
    >
      <!-- LEFT COLUMN: Mode & Timer -->
      <div class="col-span-12 lg:col-span-4 flex flex-col gap-6 min-h-0">
        <!-- Battle Royale Panel -->
        <section
          class="glass-panel glass-border-green rounded-3xl p-8 flex items-center gap-6 flex-shrink-0"
        >
          <div
            class="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center shadow-lg shadow-primary/20"
          >
            <span
              class="material-symbols-outlined text-white text-4xl transition-colors"
            >
              swords
            </span>
          </div>
          <div>
            <h2
              class="text-sm font-bold text-slate-400 uppercase tracking-widest"
            >
              Mode de Jeu
            </h2>
            <p class="text-3xl font-black text-slate-900">
              {{ LobbyData?.mode }}
            </p>
          </div>
        </section>

        <!-- Countdown Timer -->
        <section
          class="glass-panel rounded-3xl p-10 flex flex-col items-center justify-center flex-1 text-center flex-shrink-0"
        >
          <p
            class="text-slate-400 font-bold uppercase tracking-widest mb-4 text-sm"
          >
            Lancement de la partie
          </p>
          <div class="relative">
            <div
              class="absolute inset-0 scale-150 blur-3xl opacity-20 bg-primary rounded-full"
            ></div>
            <span
              class="text-[120px] font-black leading-none tracking-tighter text-slate-900 relative"
            >
              {{ LobbyData?.timeBeforeStart }}
            </span>
          </div>
          <p class="mt-6 text-slate-500 font-medium">
            Préparez vos alexandrins...
          </p>
        </section>
      </div>

      <!-- CENTER COLUMN: Player List -->
      <div
        class="col-span-12 lg:col-span-5 flex flex-col min-h-0 h-64 md:h-auto"
      >
        <section
          class="glass-panel glass-border-green rounded-3xl p-8 flex flex-col overflow-hidden flex-1"
        >
          <h3
            class="text-xl font-extrabold mb-6 flex items-center gap-2 flex-shrink-0"
          >
            <span class="w-2 h-6 bg-primary rounded-full"></span>
            LISTE DES JOUEURS
          </h3>
          <div
            class="flex-1 overflow-y-auto pr-2 space-y-3 custom-scrollbar min-h-0"
          >
            <div
              v-for="player in LobbyData?.list_players"
              :key="player.id"
              :class="[
                'flex items-center p-4 rounded-2xl',
                player.isCurrentUser
                  ? 'bg-primary/10 border border-primary/40'
                  : 'bg-white/40 border border-white/60',
              ]"
            >
              <div class="flex items-center gap-4">
                <div
                  :class="[
                    'w-10 h-10 rounded-full border-2 border-white flex items-center justify-center font-bold text-sm shadow-sm',
                    player.isCurrentUser
                      ? 'bg-primary text-white'
                      : 'bg-slate-200 text-slate-500',
                  ]"
                >
                  {{ player.initials }}
                </div>
                <span
                  :class="[
                    'font-bold',
                    player.isCurrentUser
                      ? 'text-slate-900 italic'
                      : 'text-slate-800',
                  ]"
                >
                  {{ player.name }}
                </span>
              </div>
            </div>
          </div>
        </section>
      </div>

      <!-- RIGHT COLUMN: Chat -->
      <div
        class="col-span-12 lg:col-span-3 flex flex-col min-h-0 h-64 md:h-auto"
      >
        <section
          class="glass-panel rounded-3xl p-6 flex flex-col overflow-hidden flex-1"
        >
          <h3
            class="text-sm font-black text-slate-400 uppercase tracking-widest mb-6 flex items-center justify-between flex-shrink-0"
          >
            TCHAT LIVE
            <span
              class="inline-block w-2 h-2 rounded-full bg-red-500 animate-pulse"
            ></span>
          </h3>
          <div
            class="flex-1 overflow-y-auto space-y-4 mb-4 text-sm scroll-smooth custom-scrollbar min-h-0"
          >
            <div v-for="msg in LobbyData?.list_message" :key="msg.id">
              <p
                :class="[
                  'font-bold mb-1',
                  msg.authorId === user?.id ? 'text-primary' : 'text-slate-800',
                ]"
              >
                {{ msg.authorname }}
                <span
                  v-if="msg.time"
                  class="text-[10px] font-normal text-slate-400"
                  >{{
                    (() => {
                      const diff = Math.floor(
                        (Date.now() - new Date(msg.time).getTime()) / 1000,
                      );
                      if (diff < 60) return `il y a ${diff}s`;
                      return `il y a ${Math.floor(diff / 60)}min`;
                    })()
                  }}</span
                >
              </p>

              <p
                :class="[
                  'p-3 rounded-2xl rounded-tl-none border shadow-sm',
                  msg.authorId === user?.id
                    ? 'bg-primary/10 border-primary/20 text-slate-800 font-semibold italic'
                    : 'bg-white border-slate-100 text-slate-600',
                ]"
              >
                {{ msg.text }}
              </p>
            </div>
          </div>
          <div class="relative flex-shrink-0">
            <input
              v-model="chatInput"
              type="text"
              class="w-full bg-white/50 border-none rounded-2xl py-4 px-6 focus:ring-2 focus:ring-primary/50 placeholder:text-slate-400 transition-all font-medium text-sm"
              placeholder="Écrire un message..."
              @keyup.enter="sendMessage"
            />
            <button
              class="absolute right-3 top-1/2 -translate-y-1/2 bg-slate-900 text-white p-2 rounded-xl hover:bg-primary transition-colors"
              @click="sendMessage"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2.5"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <line x1="22" y1="2" x2="11" y2="13" />
                <polygon points="22 2 15 22 11 13 2 9 22 2" />
              </svg>
            </button>
          </div>
        </section>
      </div>
    </div>

    <!-- Footer Actions -->
    <footer
      class="mt-4 md:mt-8 flex flex-col gap-4 md:flex-row md:justify-between md:items-center flex-shrink-0"
    >
      <div class="flex flex-col gap-4 md:flex-row md:gap-4 w-full md:w-auto">
        <button
          class="bg-red-50/80 hover:bg-red-50 text-red-500 font-bold px-6 py-3 rounded-2xl transition-all border border-red-100 w-full md:w-auto"
          @click="exit_lobby"
        >
          QUITTER
        </button>
      </div>
      <div
        class="flex flex-col gap-4 md:flex-row md:items-center md:gap-6 w-full md:w-auto"
      >
        <div class="text-right">
          <p
            class="text-xs font-black text-slate-400 uppercase tracking-widest"
          >
            Code Lobby
          </p>
          <p class="text-xl font-bold text-slate-900">
            {{ LobbyData?.code_lobby || "..." }}
          </p>
        </div>
        <button
          class="bg-primary text-slate-900 font-black px-8 py-4 rounded-2xl shadow-xl shadow-primary/30 hover:scale-105 transition-all text-lg flex items-center gap-4 w-full md:w-auto"
        >
          C'EST PARTI !
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="3"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <line x1="5" y1="12" x2="19" y2="12" />
            <polyline points="12 5 19 12 12 19" />
          </svg>
        </button>
      </div>
    </footer>
  </div>
</template>

<style scoped>
.glass-panel {
  background: rgba(255, 255, 255, 0.6);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.4);
  box-shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.05);
}
.glass-border-green {
  border: 1px solid rgba(93, 230, 25, 0.3);
}
.glow-bg {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 600px;
  height: 600px;
  background: radial-gradient(
    circle,
    rgba(93, 230, 25, 0.08) 0%,
    rgba(244, 244, 244, 0) 70%
  );
  z-index: -1;
  pointer-events: none;
}
.custom-scrollbar::-webkit-scrollbar {
  width: 4px;
}
.custom-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}
.custom-scrollbar::-webkit-scrollbar-thumb {
  background: rgba(93, 230, 25, 0.2);
  border-radius: 10px;
}
.custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background: rgba(93, 230, 25, 0.4);
}
</style>
