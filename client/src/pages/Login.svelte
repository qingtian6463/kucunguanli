<script>
  import { navigate, Link } from 'svelte-routing'
  import axios from '../utils/axios'
  import { userStore } from '../stores/user'

  let username = ''
  let password = ''
  let loading = false
  let error = ''
  let usernameError = ''
  let passwordError = ''

  function validate() {
    usernameError = ''
    passwordError = ''
    let valid = true

    if (!username.trim()) {
      usernameError = '请输入用户名'
      valid = false
    }

    if (!password) {
      passwordError = '请输入密码'
      valid = false
    }

    return valid
  }

  async function handleSubmit(e) {
    e.preventDefault()
    error = ''

    if (!validate()) return

    loading = true

    try {
      const data = await axios.post('/auth/login', { username, password })
      userStore.login(data.token, data.user)
      navigate('/')
    } catch (err) {
      console.error('登录失败:', err)
      if (err.response && err.response.data) {
        error = err.response.data.message || '登录失败，请稍后重试'
      } else if (err.request) {
        error = '服务器连接超时，请检查服务器是否启动或稍后重试'
      } else {
        error = err.message || '登录失败，请稍后重试'
      }
    } finally {
      loading = false
    }
  }
</script>

<div class="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100 flex items-center justify-center p-4">
  <div class="w-full max-w-md">
    <div class="bg-white rounded-2xl shadow-xl p-8">
      <div class="text-center mb-8">
        <div class="w-16 h-16 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
        </div>
        <h1 class="text-2xl font-bold text-gray-800">库存管理系统</h1>
        <p class="text-gray-500 mt-2">请登录您的账户</p>
      </div>

      {#if error}
        <div class="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg mb-4">
          {error}
        </div>
      {/if}

      <form on:submit|preventDefault={handleSubmit}>
        <div class="mb-4">
          <label class="block text-gray-700 text-sm font-medium mb-2" for="username">
            用户名
          </label>
          <input
            id="username"
            type="text"
            bind:value={username}
            class="w-full px-4 py-3 border {usernameError ? 'border-red-300' : 'border-gray-300'} rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
            placeholder="请输入用户名"
            disabled={loading}
          />
          {#if usernameError}
            <p class="text-red-500 text-sm mt-1">{usernameError}</p>
          {/if}
        </div>

        <div class="mb-6">
          <label class="block text-gray-700 text-sm font-medium mb-2" for="password">
            密码
          </label>
          <input
            id="password"
            type="password"
            bind:value={password}
            class="w-full px-4 py-3 border {passwordError ? 'border-red-300' : 'border-gray-300'} rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
            placeholder="请输入密码"
            disabled={loading}
          />
          {#if passwordError}
            <p class="text-red-500 text-sm mt-1">{passwordError}</p>
          {/if}
        </div>

        <button
          type="submit"
          class="w-full bg-blue-500 hover:bg-blue-600 text-white font-medium py-3 px-4 rounded-lg transition duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
          disabled={loading}
        >
          {#if loading}
            <svg class="animate-spin -ml-1 mr-2 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
            登录中...
          {:else}
            登录
          {/if}
        </button>
      </form>

      <div class="mt-6 text-center">
        <p class="text-gray-600">
          还没有账户？
          <Link to="/register" class="text-blue-500 hover:text-blue-600 font-medium">
            立即注册
          </Link>
        </p>
      </div>
    </div>

    <p class="text-center text-gray-400 text-sm mt-6">
      © 2026 库存管理系统
    </p>
  </div>
</div>
