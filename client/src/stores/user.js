import { writable } from 'svelte/store'
import { getToken, getUser, setToken as saveToken, setUser as saveUser, clearAuth } from '../utils/auth'

function createUserStore() {
  const initialToken = getToken()
  const initialUser = getUser()

  const { subscribe, set, update } = writable({
    token: initialToken,
    user: initialUser,
    isAuthenticated: !!initialToken,
    isAdmin: initialUser?.role === 'admin'
  })

  return {
    subscribe,

    login(token, user) {
      saveToken(token)
      saveUser(user)
      set({
        token,
        user,
        isAuthenticated: true,
        isAdmin: user?.role === 'admin'
      })
    },

    logout() {
      clearAuth()
      set({
        token: null,
        user: null,
        isAuthenticated: false,
        isAdmin: false
      })
    },

    updateUser(user) {
      saveUser(user)
      update(state => ({
        ...state,
        user,
        isAdmin: user?.role === 'admin'
      }))
    }
  }
}

export const userStore = createUserStore()
