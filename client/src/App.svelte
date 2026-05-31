<script>
  import { Router, Route, navigate } from 'svelte-routing'
  import { onMount } from 'svelte'
  import Layout from './components/Layout.svelte'
  import Login from './pages/Login.svelte'
  import Register from './pages/Register.svelte'
  import Dashboard from './pages/Dashboard.svelte'
  import ProductList from './pages/ProductList.svelte'
  import StockIn from './pages/StockIn.svelte'
  import StockOut from './pages/StockOut.svelte'
  import InventoryList from './pages/InventoryList.svelte'
  import Reports from './pages/Reports.svelte'
  import { isAuthenticated, isAdmin } from './utils/auth'

  export let url = ''

  const adminPaths = ['/products', '/reports']

  function handleRouteChange(event) {
    const path = event.location.pathname
    if (!isAuthenticated() && path !== '/login' && path !== '/register') {
      setTimeout(() => navigate('/login'), 0)
      return
    }
    if (isAuthenticated() && adminPaths.some(p => path.startsWith(p)) && !isAdmin()) {
      setTimeout(() => navigate('/'), 0)
    }
  }

  onMount(() => {
    if (!isAuthenticated() && window.location.pathname !== '/login' && window.location.pathname !== '/register') {
      navigate('/login')
    }
  })
</script>

<Router {url} on:routeChange={handleRouteChange}>
  <Route path="/login" component={Login} />
  <Route path="/register" component={Register} />

  <Route path="/">
    {#if isAuthenticated()}
      <Layout>
        <Route path="/" exact component={Dashboard} />

        <Route path="/products">
          {#if isAdmin()}
            <ProductList />
          {:else}
            <div class="p-6">
              <div class="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
                <div class="text-4xl mb-4">🔒</div>
                <h2 class="text-xl font-bold text-red-700 mb-2">无权限访问</h2>
                <p class="text-red-600 mb-4">该页面需要管理员权限</p>
                <button
                  on:click={() => navigate('/')}
                  class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                  返回首页
                </button>
              </div>
            </div>
          {/if}
        </Route>

        <Route path="/stock-in" component={StockIn} />
        <Route path="/stock-out" component={StockOut} />
        <Route path="/inventory" component={InventoryList} />

        <Route path="/reports">
          {#if isAdmin()}
            <Reports />
          {:else}
            <div class="p-6">
              <div class="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
                <div class="text-4xl mb-4">🔒</div>
                <h2 class="text-xl font-bold text-red-700 mb-2">无权限访问</h2>
                <p class="text-red-600 mb-4">该页面需要管理员权限</p>
                <button
                  on:click={() => navigate('/')}
                  class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                  返回首页
                </button>
              </div>
            </div>
          {/if}
        </Route>
      </Layout>
    {/if}
  </Route>
</Router>
