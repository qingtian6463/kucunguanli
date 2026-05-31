<script>
  import { onMount } from 'svelte'
  import axios from '../utils/axios'
  import { isAdmin } from '../utils/auth'
  import ProductForm from './ProductForm.svelte'

  let products = []
  let loading = false
  let searchKeyword = ''
  let currentPage = 1
  let pageSize = 10
  let total = 0
  let showForm = false
  let editingProduct = null
  let deletingId = null

  $: filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(searchKeyword.toLowerCase()) ||
    p.sku.toLowerCase().includes(searchKeyword.toLowerCase())
  )

  $: totalPages = Math.ceil(total / pageSize)

  async function fetchProducts() {
    loading = true
    try {
      const data = await axios.get('/products', {
        params: { page: currentPage, pageSize }
      })
      products = data.products || data.data || data
      total = data.total || products.length
    } catch (error) {
      console.error('获取产品列表失败:', error)
    } finally {
      loading = false
    }
  }

  function handleAdd() {
    editingProduct = null
    showForm = true
  }

  function handleEdit(product) {
    editingProduct = { ...product }
    showForm = true
  }

  function handleDeleteClick(id) {
    deletingId = id
  }

  function cancelDelete() {
    deletingId = null
  }

  async function confirmDelete() {
    if (!deletingId) return
    try {
      await axios.delete(`/products/${deletingId}`)
      products = products.filter(p => p.id !== deletingId)
      total--
    } catch (error) {
      console.error('删除产品失败:', error)
    } finally {
      deletingId = null
    }
  }

  function handleSaved() {
    showForm = false
    editingProduct = null
    fetchProducts()
  }

  function handleClose() {
    showForm = false
    editingProduct = null
  }

  function goToPage(page) {
    if (page >= 1 && page <= totalPages) {
      currentPage = page
      fetchProducts()
    }
  }

  onMount(fetchProducts)
</script>

<div class="p-6">
  <div class="flex items-center justify-between mb-6">
    <h1 class="text-2xl font-bold text-gray-800">产品管理</h1>
    {#if isAdmin()}
      <button
        on:click={handleAdd}
        class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2">
        <span>+</span>
        <span>新增产品</span>
      </button>
    {/if}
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
      <table class="w-full">
        <thead class="bg-gray-50">
          <tr>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">名称</th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">SKU</th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">分类</th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">单位</th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">当前库存</th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">预警阈值</th>
            {#if isAdmin()}
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">操作</th>
            {/if}
          </tr>
        </thead>
        <tbody class="divide-y divide-gray-200">
          {#each filteredProducts as product (product.id)}
            <tr class="{product.isLowStock ? 'bg-red-50 hover:bg-red-100' : ''}">
              <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{product.name}</td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{product.sku}</td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{product.category}</td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{product.unit}</td>
              <td class="px-6 py-4 whitespace-nowrap text-sm {product.isLowStock ? 'text-red-600 font-medium' : 'text-gray-500'}">{product.stock}</td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{product.warningThreshold}</td>
              {#if isAdmin()}
                <td class="px-6 py-4 whitespace-nowrap text-sm space-x-2">
                  <button
                    on:click={() => handleEdit(product)}
                    class="text-blue-600 hover:text-blue-800 transition-colors">
                    编辑
                  </button>
                  <button
                    on:click={() => handleDeleteClick(product.id)}
                    class="text-red-600 hover:text-red-800 transition-colors">
                    删除
                  </button>
                </td>
              {/if}
            </tr>
          {/each}
        </tbody>
      </table>

      {#if totalPages > 1}
        <div class="px-6 py-4 bg-gray-50 border-t flex items-center justify-between">
          <div class="text-sm text-gray-500">
            共 {total} 条，第 {currentPage}/{totalPages} 页
          </div>
          <div class="flex space-x-2">
            <button
              on:click={() => goToPage(currentPage - 1)}
              disabled={currentPage === 1}
              class="px-3 py-1 border rounded hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
              上一页
            </button>
            {#each Array.from({ length: totalPages }, (_, i) => i + 1) as page}
              <button
                on:click={() => goToPage(page)}
                class="px-3 py-1 border rounded hover:bg-gray-100 transition-colors {page === currentPage ? 'bg-blue-600 text-white border-blue-600' : ''}">
                {page}
              </button>
            {/each}
            <button
              on:click={() => goToPage(currentPage + 1)}
              disabled={currentPage === totalPages}
              class="px-3 py-1 border rounded hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
              下一页
            </button>
          </div>
        </div>
      {/if}
    {/if}
  </div>
</div>

{#if showForm}
  <ProductForm
    product={editingProduct}
    on:saved={handleSaved}
    on:close={handleClose}
  />
{/if}

{#if deletingId}
  <div class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
    <div class="bg-white rounded-lg p-6 max-w-sm w-full mx-4">
      <h3 class="text-lg font-medium text-gray-900 mb-4">确认删除</h3>
      <p class="text-gray-500 mb-6">确定要删除这个产品吗？此操作不可撤销。</p>
      <div class="flex justify-end space-x-3">
        <button
          on:click={cancelDelete}
          class="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
          取消
        </button>
        <button
          on:click={confirmDelete}
          class="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors">
          确认删除
        </button>
      </div>
    </div>
  </div>
{/if}

<style>
  tr:nth-child(even):not(.bg-red-50) {
    background-color: #f9fafb;
  }
  tr:hover:not(.bg-red-50) {
    background-color: #f3f4f6;
  }
  tr.bg-red-50:hover {
    background-color: #fee2e2;
  }
</style>
