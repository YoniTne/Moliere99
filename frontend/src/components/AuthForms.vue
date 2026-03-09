<template>
  <div>
    <!-- Slider Toggle -->
    <div
      class="relative flex bg-slate-200/50 p-1 rounded-2xl mb-10 w-full max-w-[280px] mx-auto"
    >
      <div
        class="absolute top-1 left-1 bottom-1 w-[calc(50%-4px)] bg-white rounded-xl shadow-sm transition-transform duration-300 ease-out"
        :style="{ transform: mode === 'register' ? 'translateX(100%)' : 'translateX(0%)' }"
      />
      <button
        class="relative z-10 flex-1 py-2 text-sm font-bold transition-colors duration-200"
        :class="mode === 'login' ? 'text-slate-900' : 'text-slate-400'"
        @click="mode = 'login'"
      >
        Connexion
      </button>
      <button
        class="relative z-10 flex-1 py-2 text-sm font-bold transition-colors duration-200"
        :class="mode === 'register' ? 'text-slate-900' : 'text-slate-400'"
        @click="mode = 'register'"
      >
        S'inscrire
      </button>
    </div>

    <!-- Forms -->
    <div class="relative overflow-hidden">
      <Transition :name="transitionName" mode="out-in">
        <!-- Login Form -->
        <section v-if="mode === 'login'" key="login">
          <h1 class="text-3xl font-black mb-2 tracking-tight">
            Ravi de vous revoir
          </h1>
          <p class="text-slate-500 text-sm mb-8">
            Reprenez votre quête de maîtrise de la langue.
          </p>
          <form class="space-y-5" @submit.prevent="handleLogin">
            <div>
              <label
                class="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5 ml-1"
              >Email</label>
              <input
                v-model="loginEmail"
                class="w-full px-5 py-3.5 rounded-2xl border-0 bg-white/60 focus:ring-2 focus:ring-primary transition-all outline-none text-sm placeholder:text-slate-300"
                placeholder="nom@exemple.com"
                type="email"
                required
              />
            </div>
            <div>
              <div class="flex justify-between items-center mb-1.5">
                <label
                  class="block text-xs font-bold uppercase tracking-wider text-slate-400 ml-1"
                >Mot de passe</label>
              </div>
              <div class="relative">
                <input
                  v-model="loginPassword"
                  class="w-full px-5 py-3.5 rounded-2xl border-0 bg-white/60 focus:ring-2 focus:ring-primary transition-all outline-none text-sm placeholder:text-slate-300 pr-12"
                  placeholder="••••••••"
                  :type="showLoginPw ? 'text' : 'password'"
                  required
                />
                <button
                  type="button"
                  class="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                  @click="showLoginPw = !showLoginPw"
                >
                  <span class="material-symbols-outlined text-xl">
                    {{ showLoginPw ? 'visibility' : 'visibility_off' }}
                  </span>
                </button>
              </div>
            </div>
            <div v-if="loginError" class="text-red-500 text-sm font-medium">
              {{ loginError }}
            </div>
            <button
              class="w-full py-4 bg-primary text-slate-900 font-black rounded-2xl shadow-[0_10px_20px_-5px_rgba(93,230,25,0.4)] hover:shadow-[0_15px_25px_-5px_rgba(93,230,25,0.5)] transform hover:-translate-y-0.5 transition-all mt-4"
              type="submit"
              :disabled="loading"
            >
              {{ loading ? 'Connexion...' : 'Se connecter' }}
            </button>
          </form>
        </section>

        <!-- Register Form -->
        <section v-else key="register">
          <h1 class="text-3xl font-black mb-2 tracking-tight">
            Rejoignez l'arène
          </h1>
          <p class="text-slate-500 text-sm mb-8">
            Plus de 10 000 apprenants vous attendent.
          </p>
          <form class="space-y-5" @submit.prevent="handleRegister">
            <div>
              <label
                class="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5 ml-1"
              >Nom d'utilisateur</label>
              <input
                v-model="registerName"
                class="w-full px-5 py-3.5 rounded-2xl border-0 bg-white/60 focus:ring-2 focus:ring-primary transition-all outline-none text-sm placeholder:text-slate-300"
                placeholder="Moliere2024"
                type="text"
                required
              />
            </div>
            <div>
              <label
                class="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5 ml-1"
              >Email</label>
              <input
                v-model="registerEmail"
                class="w-full px-5 py-3.5 rounded-2xl border-0 bg-white/60 focus:ring-2 focus:ring-primary transition-all outline-none text-sm placeholder:text-slate-300"
                placeholder="nom@exemple.com"
                type="email"
                required
              />
            </div>
            <div>
              <label
                class="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5 ml-1"
              >Mot de passe</label>
              <div class="relative">
                <input
                  v-model="registerPassword"
                  class="w-full px-5 py-3.5 rounded-2xl border-0 bg-white/60 focus:ring-2 focus:ring-primary transition-all outline-none text-sm placeholder:text-slate-300 pr-12"
                  placeholder="••••••••"
                  :type="showRegisterPw ? 'text' : 'password'"
                  required
                  minlength="6"
                />
                <button
                  type="button"
                  class="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                  @click="showRegisterPw = !showRegisterPw"
                >
                  <span class="material-symbols-outlined text-xl">
                    {{ showRegisterPw ? 'visibility' : 'visibility_off' }}
                  </span>
                </button>
              </div>
              <p class="text-xs text-slate-400 mt-1.5 ml-1">
                6 caractères minimum
              </p>
            </div>
            <div>
              <label
                class="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5 ml-1"
              >Confirmer le mot de passe</label>
              <input
                v-model="registerConfirmPassword"
                class="w-full px-5 py-3.5 rounded-2xl border-0 bg-white/60 focus:ring-2 focus:ring-primary transition-all outline-none text-sm placeholder:text-slate-300"
                placeholder="••••••••"
                type="password"
                required
                minlength="6"
              />
            </div>
            <div v-if="registerError" class="text-red-500 text-sm font-medium">
              {{ registerError }}
            </div>
            <button
              class="w-full py-4 bg-primary text-slate-900 font-black rounded-2xl shadow-[0_10px_20px_-5px_rgba(93,230,25,0.4)] hover:shadow-[0_15px_25px_-5px_rgba(93,230,25,0.5)] transform hover:-translate-y-0.5 transition-all mt-4"
              type="submit"
              :disabled="loading"
            >
              {{ loading ? 'Création...' : 'Créer mon compte' }}
            </button>
          </form>
        </section>
      </Transition>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted } from 'vue'

const API_URL = import.meta.env.PUBLIC_API_URL || 'http://localhost:6543'

const mode = ref<'login' | 'register'>('login')
const transitionName = ref('slide-right')
const loading = ref(false)

// Track direction for slide animation
let previousMode: 'login' | 'register' = 'login'

onMounted(() => {
  const urlMode = new URLSearchParams(window.location.search).get('mode')
  if (urlMode === 'register') {
    mode.value = 'register'
    previousMode = 'register'
  }
})

watch(mode, (newMode) => {
  transitionName.value = newMode === 'register' ? 'slide-left' : 'slide-right'
  previousMode = newMode
})

// Login state
const loginEmail = ref('')
const loginPassword = ref('')
const showLoginPw = ref(false)
const loginError = ref('')

// Register state
const registerName = ref('')
const registerEmail = ref('')
const registerPassword = ref('')
const registerConfirmPassword = ref('')
const showRegisterPw = ref(false)
const registerError = ref('')

async function handleLogin() {
  loginError.value = ''
  loading.value = true

  try {
    const res = await fetch(`${API_URL}/api/auth/sign-in/email`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({
        email: loginEmail.value,
        password: loginPassword.value,
      }),
    })

    if (!res.ok) {
      const data = await res.json().catch(() => null)
      loginError.value = data?.message || 'Email ou mot de passe incorrect.'
      return
    }

    window.location.href = '/'
  } catch {
    loginError.value = 'Erreur de connexion au serveur.'
  } finally {
    loading.value = false
  }
}

async function handleRegister() {
  registerError.value = ''

  if (registerPassword.value !== registerConfirmPassword.value) {
    registerError.value = 'Les mots de passe ne correspondent pas.'
    return
  }

  if (registerPassword.value.length < 6) {
    registerError.value = 'Le mot de passe doit contenir au moins 6 caractères.'
    return
  }

  loading.value = true

  try {
    const res = await fetch(`${API_URL}/api/auth/sign-up/email`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({
        name: registerName.value,
        email: registerEmail.value,
        password: registerPassword.value,
      }),
    })

    if (!res.ok) {
      const data = await res.json().catch(() => null)
      registerError.value = data?.message || 'Erreur lors de la création du compte.'
      return
    }

    window.location.href = '/'
  } catch {
    registerError.value = 'Erreur de connexion au serveur.'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
/* Slide left: login -> register */
.slide-left-enter-active,
.slide-left-leave-active {
  transition: all 0.35s cubic-bezier(0.4, 0, 0.2, 1);
}

.slide-left-enter-from {
  opacity: 0;
  transform: translateX(30px);
}

.slide-left-leave-to {
  opacity: 0;
  transform: translateX(-30px);
}

/* Slide right: register -> login */
.slide-right-enter-active,
.slide-right-leave-active {
  transition: all 0.35s cubic-bezier(0.4, 0, 0.2, 1);
}

.slide-right-enter-from {
  opacity: 0;
  transform: translateX(-30px);
}

.slide-right-leave-to {
  opacity: 0;
  transform: translateX(30px);
}
</style>
