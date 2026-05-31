<script>
  import { onMount } from 'svelte'
  import axios from '../utils/axios'

  let stats = {
    totalProducts: 0,
    lowStockProducts: 0,
    monthlyStockIn: 0,
    monthlyStockOut: 0
  }

  let lowStockProducts = []
  let loading = true

  async function fetchData() {
    loading = true
    try {
      const [statsRes, lowStockRes] = await Promise.all([
        axios.get('/dashboard/stats'),
        axios.get('/products/low-stock', { params: { limit: 5 } })
      ])

      const statsData = statsRes.data || statsRes
      const lowStockData = lowStockRes.data || lowStockRes

      stats = {
        totalProducts: statsData.totalProducts || 0,
        lowStockProducts: statsData.lowStockProducts || 0,
        monthlyStockIn: statsData.monthlyStockIn || 0,
        monthlyStockOut: statsData.monthlyStockOut || 0
      }

      lowStockProducts = Array.isArray(lowStockData) ? lowStockData.slice(0, 5) : (lowStockData.products || []).slice(0, 5)
    } catch (error) {
      console.error('获取仪表盘数据失败:', error)
    } finally {
      loading = false
    }
  }

  onMount(fetchData)
</script>

<div class="p-6">
  <h1 class="text-2xl font-bold text-gray-800 mb-6">仪表盘</h1>

  {#if loading}
    <div class="flex items-center justify-center py-20">
      <div class="text-gray-500">加载中...</div>
    </div>
  {:else}
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      <div class="bg-white rounded-lg shadow p-6 hover:shadow-md transition-shadow">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-gray-500 mb-1">产品总数</p>
            <p class="text-3xl font-bold text-gray-800">{stats.totalProducts}</p>
          </div>
          <div class="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center text-2xl">
            📦
          </div>
        </div>
      </div>

      <div class="bg-white rounded-lg shadow p-6 hover:shadow-md transition-shadow">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-gray-500 mb-1">低库存产品</p>
            <p class="text-3xl font-bold text-red-600">{stats.lowStockProducts}</p>
          </div>
          <div class="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center text-2xl">
            ⚠️
          </div>
        </div>
      </div>

      <div class="bg-white rounded-lg shadow p-6 hover:shadow-md transition-shadow">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-gray-500 mb-1">本月入库量</p>
            <p class="text-3xl font-bold text-green-600">{stats.monthlyStockIn}</p>
          </div>
          <div class="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center text-2xl">
            📥
          </div>
        </div>
      </div>

      <div class="bg-white rounded-lg shadow p-6 hover:shadow-md transition-shadow">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-gray-500 mb-1">本月出库量</p>
            <p class="text-3xl font-bold text-purple-600">{stats.monthlyStockOut}</p>
          </div>
          <div class="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center text-2xl">
            📤
          </div>
        </div>
      </div>
    </div>

    <div class="bg-red-50 rounded-lg shadow border border-red-200">
      <div class="px-6 py-4 border-b border-red-200 bg-red-100 rounded-t-lg">
        <h2 class="text-lg font-semibold text-red-800 flex items-center">
          <span class="mr-2">⚠️</span>
          低库存预警
        </h2>
      </div>
      <div class="p-6">
        {#if lowStockProducts.length === 0}
          <div class="text-center py-8 text-red-600">
            <p class="text-lg">🎉 所有产品库存充足</p>
          </div>
        {:else}
          <div class="space-y-3">
            {#each lowStockProducts as product (product.id)}
              <div class="bg-red-100 rounded-lg p-4 flex items-center justify-between hover:bg-red-200 transition-colors">
                <div class="flex-1">
                  <div class="font-medium text-red-800">{product.name}</div>
                  <div class="text-sm text-red-600">SKU: {product.sku} | 分类: {product.category}</div>
                </div>
                <div class="text-right">
                  <div class="text-2xl font-bold text-red-700">{product.stock} {product.unit}</div>
                  <div class="text-xs text-red-500">预警阈值: {product.warningThreshold} {product.unit}</div>
                </div>
              </div>
            {/each}
          </div>
        {/if}
      </div>
    </div>
  {/if}
</div>
