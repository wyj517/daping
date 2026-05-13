import { defineStore } from 'pinia'
import { login as loginApi, fetchUserProfile } from '@/api/user'
import type { LoginPayload, User } from '@/types/user'

const TOKEN_KEY = 'SMART_DASHBOARD_TOKEN'

export const useUserStore = defineStore('user', {
  state: () => ({
    token: localStorage.getItem(TOKEN_KEY) || '',
    user: undefined as User | undefined
  }),
  getters: {
    isLogin: (state) => Boolean(state.token)
  },
  actions: {
    async login(payload: LoginPayload) {
      const result = await loginApi(payload)
      this.token = result.data.token
      this.user = result.data.user
      localStorage.setItem(TOKEN_KEY, this.token)
      return result.data.user
    },
    async loadProfile() {
      if (!this.token) return undefined
      const result = await fetchUserProfile()
      this.user = result.data
      return result.data
    },
    logout() {
      this.token = ''
      this.user = undefined
      localStorage.removeItem(TOKEN_KEY)
    }
  }
})
