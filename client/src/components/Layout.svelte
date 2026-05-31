<script>
  import { Link, navigate } from 'svelte-routing'
  import { userStore } from '../stores/user'
  import { isAdmin } from '../utils/auth'

  let sidebarOpen = true

  const adminMenu = [
    { path: '/', name: '仪表盘', icon: '📊' },
    { path: '/products', name: '产品管理', icon: '📦' },
    { path: '/stock-in', name: '入库管理', icon: '📥' },
    { path: '/stock-out', name: '出库管理', icon: '📤' },
    { path: '/inventory', name: '库存列表', icon: '📋' },
    { path: '/reports', name: '报表统计', icon: '📈' }
  ]

  const warehouseMenu = [
    { path: '/', name: '仪表盘', icon: '📊' },
    { path: '/stock-in', name: '入库管理', icon: '📥' },
    { path: '/stock-out', name: '出库管理', icon: '📤' },
    { path: '/inventory', name: '库存列表', icon: '📋' }
  ]

  $: menu = isAdmin() ? adminMenu : warehouseMenu

  function handleLogout() {
    userStore.logout()
    navigate('/login')
  }
</script>

<div class="flex h-screen bg-gray-100">
  <aside class={`${sidebarOpen ? 'w-64' : 'w-20'} bg-white shadow-lg transition-all duration-300 flex flex-col`}>
    <div class="p-4 border-b flex items-center justify-between">
      {#if sidebarOpen}
        <h1 class="text-xl font-bold text-blue-600">库存管理系统</h1>
      {/if}
      <button on:click={() => sidebarOpen = !sidebarOpen} class="p-2 hover:bg-gray-100 rounded">
        {sidebarOpen ? '◀' : '▶'}
      </button>
    </div>

    <nav class="flex-1 p-4 space-y-2">
      {#each menu as item (item.path)}
        <Link to={item.path}
          class="flex items-center space-x-3 px-4 py-3 rounded-lg hover:bg-blue-50 text-gray-700 hover:text-blue-600 transition-colors"
          activeClass="bg-blue-50 text-blue-600 border-r-4 border-blue-600">
          <span class="text-xl">{item.icon}</span>
          {#if sidebarOpen}
            <span class="font-medium">{item.name}</span>
          {/if}
        </Link>
      {/each}
    </nav>
  </aside>

  <div class="flex-1 flex flex-col overflow-hidden">
    <header class="bg-white shadow-sm border-b px-6 py-4 flex items-center justify-between">
      <div class="text-gray-600">
        {#if sidebarOpen}
          <span>欢迎使用库存管理系统</span>
        {/if}
      </div>

      <div class="flex items-center space-x-4">
        <div class="flex items-center space-x-3">
          <div class="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white font-medium">
            {$userStore.user?.username?.charAt(0)?.toUpperCase() || 'U'}
          </div>
          <div class="text-right">
            <div class="text-sm font-medium text-gray-700">
              {$userStore.user?.username || '用户'}
            </div>
            <div class="text-xs text-gray-500">
              {$userStore.isAdmin ? '管理员' : '仓库员'}
            </div>
          </div>
        </div>

        <button
          on:click={handleLogout}
          class="px-4 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors">
          退出登录
        </button>
      </div>
    </header>

    <main class="flex-1 overflow-auto">
      <slot />
    </main>
  </div>
</div>
