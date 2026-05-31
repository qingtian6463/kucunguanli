<script>
  import { onMount } from 'svelte'
  import axios from '../utils/axios'

  let products = []
  let loading = false
  let searchKeyword = ''

  $: filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(searchKeyword.toLowerCase()) ||
    p.sku.toLowerCase().includes(searchKeyword.toLowerCase())
  )

  $: totalProducts = products.length
  $: lowStockCount = products.filter(p => p.stock <= p.warningThreshold).length
  $: totalStock = products.reduce((sum, p) => sum + Number(p.stock), 0)

  async function fetchProducts() {
    loading = true
    try {
      const data = await axios.get('/products', { params: { pageSize: 1000 } })
      products = data.products || data.data || data
    } catch (error) {
      console.error('获取产品列表失败:', error)
    } finally {
      loading = false
    }
  }

  function isLowStock(product) {
    return product.stock <= product.warningThreshold
  }

  onMount(fetchProducts)
</script>

<div class="p-6">
  <h1 class="text-2xl font-bold text-gray-800 mb-6">库存列表</h1>

  <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
    <div class="bg-white rounded-lg shadow p-6">
      <div class="flex items-center">
        <div class="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600 text-xl">
          📦
        </div>
        <div class="ml-4">
          <p class="text-sm text-gray-500">总产品数</p>
          <p class="text-2xl font-bold text-gray-800">{totalProducts}</p>
        </div>
      </div>
    </div>

    <div class="bg-white rounded-lg shadow p-6">
      <div class="flex items-center">
        <div class="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center text-red-600 text-xl">
          ⚠️
        </div>
        <div class="ml-4">
          <p class="text-sm text-gray-500">低库存产品</p>
          <p class="text-2xl font-bold {lowStockCount > 0 ? 'text-red-600' : 'text-gray-800'}">{lowStockCount}</p>
        </div>
      </div>
    </div>

    <div class="bg-white rounded-lg shadow p-6">
      <div class="flex items-center">
        <div class="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center text-green-600 text-xl">
          📊
        </div>
        <div class="ml-4">
          <p class="text-sm text-gray-500">库存总数量</p>
          <p class="text-2xl font-bold text-gray-800">{totalStock}</p>
        </div>
      </div>
    </div>
  </div>

  <div class="mb-4">
    <input
      type="text"
      bind:value={searchKeyword}
      placeholder="搜索产品名称或SKU..."
      class="w-full md:w-96 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
    />
  </div>

  <div class="bg-white rounded-lg shadow overflow-hidden">
    {#if loading}
      <div class="p-8 text-center text-gray-500">加载中...</div>
    {:else if filteredProducts.length === 0}
      <div class="p-8 text-center text-gray-500">暂无数据</div>
    {:else}
      <div class="overflow-x-auto">
        <table class="w-full">
          <thead class="bg-gray-50">
            <tr>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">产品名称</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">SKU</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">分类</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">单位</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">当前库存</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">预警阈值</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">状态</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-200">
            {#each filteredProducts as product (product.id)}
              <tr class="{isLowStock(product) ? 'bg-orange-50 hover:bg-orange-100' : 'hover:bg-gray-50'} transition-colors">
                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{product.name}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{product.sku}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{product.category}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{product.unit}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm {isLowStock(product) ? 'text-red-600 font-bold' : 'text-gray-900'}">{product.stock}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{product.warningThreshold}</td>
                <td class="px-6 py-4 whitespace-nowrap">
                  {#if isLowStock(product)}
                    <span class="px-2 py-1 text-xs font-medium bg-red-100 text-red-700 rounded-full">低库存</span>
                  {:else}
                    <span class="px-2 py-1 text-xs font-medium bg-green-100 text-green-700 rounded-full">正常</span>
                  {/if}
                </td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
    {/if}
  </div>
</div>
