<script setup lang="ts">
import { ref, computed, onMounted } from "vue";

interface Exercise {
  sentence: string; // "___" marque le trou à compléter
  choices: string[];
  answer: string;
  explanation: string;
}

interface Lesson {
  id: string;
  title: string;
  icon: string;
  rule: string;
  tip: string;
  examples: string[];
  exercises: Exercise[];
}

const API_URL = import.meta.env.PUBLIC_API_URL || "http://localhost:6543";
const MAX_HEARTS = 3;

const lessons = ref<Lesson[]>([]);
const completed = ref<string[]>([]);
const loggedIn = ref(true);
const loadError = ref(false);
const saveError = ref(false);

onMounted(async () => {
  try {
    const [lessonsRes, progressRes] = await Promise.all([
      fetch(`${API_URL}/lessons`),
      fetch(`${API_URL}/lessons/progress`, { credentials: "include" }),
    ]);
    if (!lessonsRes.ok) throw new Error(`Erreur ${lessonsRes.status}`);
    lessons.value = await lessonsRes.json();
    loggedIn.value = progressRes.status !== 401;
    if (progressRes.ok) completed.value = await progressRes.json();
  } catch (error) {
    console.error("Chargement des leçons impossible :", error);
    loadError.value = true;
  }
});

async function saveProgress(id: string) {
  if (!completed.value.includes(id)) completed.value.push(id);
  if (!loggedIn.value) return;
  try {
    const res = await fetch(`${API_URL}/lessons/${id}/complete`, {
      method: "POST",
      credentials: "include",
    });
    if (!res.ok) throw new Error(`Erreur ${res.status}`);
    saveError.value = false;
  } catch (error) {
    console.error("Progression non enregistrée :", error);
    saveError.value = true;
  }
}

// Une leçon s'ouvre quand la précédente est réussie
function isUnlocked(index: number) {
  return index === 0 || completed.value.includes(lessons.value[index - 1].id);
}

const step = ref<"path" | "rule" | "exercise" | "end">("path");
const lesson = ref<Lesson | null>(null);
const queue = ref<Exercise[]>([]);
const done = ref(0);
const hearts = ref(MAX_HEARTS);
const selected = ref<string | null>(null);
const checked = ref(false);

const current = computed(() => queue.value[0]);
const isCorrect = computed(() => selected.value === current.value?.answer);
const progress = computed(() =>
  lesson.value ? (done.value / lesson.value.exercises.length) * 100 : 0,
);
const success = computed(() => hearts.value > 0);

function openLesson(l: Lesson) {
  lesson.value = l;
  step.value = "rule";
}

function start() {
  if (!lesson.value) return;
  queue.value = [...lesson.value.exercises];
  done.value = 0;
  hearts.value = MAX_HEARTS;
  selected.value = null;
  checked.value = false;
  step.value = "exercise";
}

function check() {
  if (!selected.value || checked.value) return;
  checked.value = true;
  if (isCorrect.value) {
    done.value++;
  } else {
    hearts.value--;
  }
}

function next() {
  // Lu avant shift() : après, isCorrect porterait sur la question suivante
  const wrong = !isCorrect.value;
  const exercise = queue.value.shift()!;
  // Comme sur Duolingo : une question ratée revient à la fin
  if (wrong) queue.value.push(exercise);
  selected.value = null;
  checked.value = false;

  if (hearts.value <= 0 || queue.value.length === 0) {
    if (success.value && lesson.value) saveProgress(lesson.value.id);
    step.value = "end";
  }
}

function backToPath() {
  step.value = "path";
  lesson.value = null;
}

// Phrase coupée autour du trou pour afficher le choix au bon endroit
const parts = computed(() => current.value?.sentence.split("___") ?? []);
</script>

<template>
  <!-- Parcours des leçons -->
  <section v-if="step === 'path'" class="flex flex-col items-center gap-6">
    <p v-if="loadError" role="alert" class="text-red-500 font-bold">
      Impossible de charger les leçons. Réessaie dans un instant.
    </p>
    <p
      v-else-if="!loggedIn"
      class="bg-amber-50 border border-amber-200 text-amber-900 rounded-xl px-4 py-3 text-sm font-medium text-center"
    >
      <a href="/login?mode=login" class="font-bold underline">Connecte-toi</a>
      pour sauvegarder ta progression.
    </p>
    <p
      v-if="saveError"
      role="alert"
      class="text-red-500 text-sm font-bold text-center"
    >
      Ta dernière leçon n'a pas pu être enregistrée.
    </p>
    <p v-if="lessons.length" class="text-sm font-bold text-slate-500">
      {{ completed.length }} / {{ lessons.length }} leçons réussies
    </p>
    <div
      v-for="(l, i) in lessons"
      :key="l.id"
      class="flex flex-col items-center gap-2"
      :style="{ transform: `translateX(${[0, 60, 0, -60][i % 4]}px)` }"
    >
      <button
        type="button"
        :disabled="!isUnlocked(i)"
        :aria-label="`${l.title}${isUnlocked(i) ? '' : ' (verrouillée)'}`"
        :class="[
          'w-20 h-20 rounded-full flex items-center justify-center border-b-8 transition-transform',
          completed.includes(l.id)
            ? 'bg-orange-500 border-orange-700 text-white hover:scale-105'
            : isUnlocked(i)
              ? 'bg-primary border-primary-dark text-white hover:scale-105'
              : 'bg-slate-200 border-slate-300 text-slate-400 cursor-not-allowed',
        ]"
        @click="openLesson(l)"
      >
        <span class="material-symbols-outlined text-4xl">{{
          completed.includes(l.id) ? "check" : isUnlocked(i) ? l.icon : "lock"
        }}</span>
      </button>
      <span
        :class="[
          'text-sm font-extrabold',
          isUnlocked(i) ? 'text-slate-700' : 'text-slate-400',
        ]"
        >{{ l.title }}</span
      >
    </div>
  </section>

  <!-- Fiche de la règle -->
  <section
    v-else-if="step === 'rule' && lesson"
    class="glass-card rounded-xl p-8 md:p-12 max-w-2xl mx-auto"
  >
    <span
      class="inline-flex items-center gap-1.5 bg-primary/10 text-primary px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest mb-4"
    >
      <span class="material-symbols-outlined text-sm">menu_book</span>
      La règle
    </span>
    <h2 class="text-3xl font-black mb-4">{{ lesson.title }}</h2>
    <p class="text-lg font-medium text-slate-700 mb-6">{{ lesson.rule }}</p>
    <div class="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6">
      <p class="font-bold text-amber-700 flex items-center gap-2 mb-1">
        <span class="material-symbols-outlined">lightbulb</span> Astuce
      </p>
      <p class="text-amber-900">{{ lesson.tip }}</p>
    </div>
    <ul class="space-y-2 mb-8">
      <li
        v-for="ex in lesson.examples"
        :key="ex"
        class="flex items-center gap-2 font-semibold"
      >
        <span class="material-symbols-outlined text-primary">check_circle</span>
        {{ ex }}
      </li>
    </ul>
    <div class="flex gap-3">
      <button
        type="button"
        class="px-6 py-4 rounded-xl font-bold bg-slate-200 hover:bg-slate-300"
        @click="backToPath"
      >
        Retour
      </button>
      <button
        type="button"
        class="flex-1 py-4 bg-primary text-slate-900 font-black rounded-xl shadow-xl shadow-primary/25 hover:brightness-110"
        @click="start"
      >
        C'est parti !
      </button>
    </div>
  </section>

  <!-- Exercices -->
  <section
    v-else-if="step === 'exercise' && current"
    class="max-w-2xl mx-auto flex flex-col gap-8"
  >
    <div class="flex items-center gap-4">
      <button
        type="button"
        class="material-symbols-outlined text-slate-400 hover:text-slate-600"
        aria-label="Quitter la leçon"
        @click="backToPath"
      >
        close
      </button>
      <div
        class="flex-1 h-4 bg-slate-200 rounded-full overflow-hidden"
        role="progressbar"
        :aria-valuenow="Math.round(progress)"
        aria-valuemin="0"
        aria-valuemax="100"
      >
        <div
          class="h-full bg-primary transition-all duration-500"
          :style="{ width: `${progress}%` }"
        ></div>
      </div>
      <div
        class="flex items-center gap-1 font-black text-red-500"
        :aria-label="`${hearts} vies restantes`"
      >
        <span class="material-symbols-outlined">favorite</span>{{ hearts }}
      </div>
    </div>

    <h2 class="text-sm font-bold uppercase tracking-widest text-slate-400">
      Complète la phrase
    </h2>
    <p class="text-2xl md:text-3xl font-extrabold leading-snug">
      {{ parts[0]
      }}<span
        :class="[
          'inline-block min-w-[4rem] border-b-4 px-2 text-center',
          checked
            ? isCorrect
              ? 'border-primary text-primary-dark'
              : 'border-red-400 text-red-500'
            : 'border-slate-300 text-slate-500',
        ]"
        >{{ selected ?? " " }}</span
      >{{ parts[1] }}
    </p>

    <div class="grid grid-cols-2 gap-3">
      <button
        v-for="choice in current.choices"
        :key="choice"
        type="button"
        :disabled="checked"
        :aria-pressed="selected === choice"
        :class="[
          'py-4 rounded-xl border-2 border-b-4 font-bold text-lg transition-colors',
          selected === choice
            ? 'border-primary bg-primary/10 text-primary-dark'
            : 'border-slate-200 bg-white hover:bg-slate-50',
        ]"
        @click="selected = choice"
      >
        {{ choice }}
      </button>
    </div>

    <!-- Retour sur la réponse -->
    <div
      v-if="checked"
      role="status"
      :class="[
        'rounded-xl p-5',
        isCorrect ? 'bg-primary/15 text-primary-dark' : 'bg-red-50 text-red-600',
      ]"
    >
      <p class="font-black text-lg mb-1">
        {{ isCorrect ? "Bravo !" : `Réponse : ${current.answer}` }}
      </p>
      <p class="font-medium">{{ current.explanation }}</p>
    </div>

    <button
      v-if="!checked"
      type="button"
      :disabled="!selected"
      class="py-4 bg-primary text-slate-900 font-black rounded-xl shadow-lg shadow-primary/20 disabled:opacity-40 disabled:shadow-none"
      @click="check"
    >
      VÉRIFIER
    </button>
    <button
      v-else
      type="button"
      :class="[
        'py-4 font-black rounded-xl',
        isCorrect ? 'bg-primary text-slate-900' : 'bg-red-500 text-white',
      ]"
      @click="next"
    >
      CONTINUER
    </button>
  </section>

  <!-- Fin de leçon -->
  <section
    v-else-if="step === 'end' && lesson"
    class="glass-card rounded-xl p-10 max-w-md mx-auto text-center"
  >
    <span
      :class="[
        'material-symbols-outlined text-7xl mb-4',
        success ? 'text-amber-400' : 'text-slate-400',
      ]"
      >{{ success ? "emoji_events" : "heart_broken" }}</span
    >
    <h2 class="text-3xl font-black mb-2">
      {{ success ? "Leçon réussie !" : "Plus de vies…" }}
    </h2>
    <p class="text-slate-500 font-medium mb-8">
      {{
        success
          ? `« ${lesson.title} » est validée. La leçon suivante est débloquée.`
          : "Relis la règle et retente ta chance."
      }}
    </p>
    <div class="flex flex-col gap-3">
      <button
        v-if="!success"
        type="button"
        class="py-4 bg-primary text-slate-900 font-black rounded-xl"
        @click="step = 'rule'"
      >
        Revoir la règle
      </button>
      <button
        type="button"
        class="py-4 bg-slate-200 font-bold rounded-xl hover:bg-slate-300"
        @click="backToPath"
      >
        Retour au parcours
      </button>
    </div>
  </section>
</template>
