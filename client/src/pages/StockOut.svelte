<script>
  import { onMount } from 'svelte'
  import axios from '../utils/axios'

  let products = []
  let stockOutRecords = []
  let loading = false
  let submitting = false
  let form = {
    productId: '',
    quantity: '',
    remark: ''
  }
  let errors = {}
  let successMessage = ''

  $: selectedProduct = products.find(p => p.id === Number(form.productId))
  $: currentStock = selectedProduct?.stock || 0

  async function fetchProducts() {
    try {
      const data = await axios.get('/products', { params: { pageSize: 1000 } })
      products = data.products || data.data || data
    } catch (error) {
      console.error('获取产品列表失败:', error)
    }
  }

  async function fetchStockOutRecords() {
    loading = true
    try {
      const data = await axios.get('/stock/out')
      stockOutRecords = data.data?.list || data.list || []
    } catch (error) {
      console.error('获取出库记录失败:', error)
    } finally {
      loading = false
    }
  }

  function validate() {
    errors = {}
    if (!form.productId) errors.productId = '请选择产品'
    if (!form.quantity || form.quantity <= 0) errors.quantity = '出库数量必须大于0'
    if (form.productId && form.quantity && Number(form.quantity) > currentStock) {
      errors.quantity = `出库数量不能超过当前库存(${currentStock})`
    }
    return Object.keys(errors).length === 0
  }

  async function handleSubmit() {
    if (!validate()) return

    submitting = true
    successMessage = ''
    try {
      await axios.post('/stock/out', {
        productId: Number(form.productId),
        quantity: Number(form.quantity),
        remark: form.remark
      })
      successMessage = '出库成功'
      form = { productId: '', quantity: '', remark: '' }
      fetchProducts()
      fetchStockOutRecords()
      setTimeout(() => successMessage = '', 3000)
    } catch (error) {
      console.error('出库失败:', error)
      if (error.response?.data?.message) {
        errors.submit = error.response.data.message
      } else {
        errors.submit = '出库失败，请重试'
      }
    } finally {
      submitting = false
    }
  }

  function formatDate(dateStr) {
    const date = new Date(dateStr)
    return date.toLocaleString('zh-CN')
  }

  onMount(() => {
    fetchProducts()
    fetchStockOutRecords()
  })
</script>

<div class="p-6">
  <h1 class="text-2xl font-bold text-gray-800 mb-6">出库管理</h1>

  <div class="bg-white rounded-lg shadow p-6 mb-6">
    <h2 class="text-lg font-medium text-gray-800 mb-4">新增出库</h2>

    {#if successMessage}
      <div class="p-3 bg-green-50 border border-green-200 text-green-600 rounded-lg text-sm mb-4">
        {successMessage}
      </div>
    {/if}

    {#if errors.submit}
      <div class="p-3 bg-red-50 border border-red-200 text-red-600 rounded-lg text-sm mb-4">
        {errors.submit}
      </div>
    {/if}

    <form on:submit|preventDefault={handleSubmit} class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">选择产品</label>
        <select
          bind:value={form.productId}
          class="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none {errors.productId ? 'border-red-500' : 'border-gray-300'}">
          <option value="">请选择产品</option>
          {#each products as product (product.id)}
            <option value={product.id}>{product.name} (库存: {product.stock})</option>
          {/each}
        </select>
        {#if errors.productId}
          <p class="mt-1 text-sm text-red-500">{errors.productId}</p>
        {/if}
      </div>

      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">出库数量</label>
        <input
          type="number"
          bind:value={form.quantity}
          min="1"
          max={currentStock || undefined}
          placeholder="请输入出库数量"
          class="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none {errors.quantity ? 'border-red-500' : 'border-gray-300'}"
        />
        {#if errors.quantity}
          <p class="mt-1 text-sm text-red-500">{errors.quantity}</p>
        {/if}
        {#if selectedProduct && !errors.quantity}
          <p class="mt-1 text-sm text-gray-500">当前库存: <span class="font-medium text-blue-600">{currentStock}</span></p>
        {/if}
      </div>

      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">备注</label>
        <input
          type="text"
          bind:value={form.remark}
          placeholder="可选"
          class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
        />
      </div>

      <div class="flex items-end">
        <button
          type="submit"
          disabled={submitting}
          class="w-full px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
          {submitting ? '提交中...' : '确认出库'}
        </button>
      </div>
    </form>
  </div>

  <div class="bg-white rounded-lg shadow overflow-hidden">
    <h2 class="text-lg font-medium text-gray-800 p-6 border-b">出库记录</h2>

    {#if loading}
      <div class="p-8 text-center text-gray-500">加载中...</div>
    {:else if stockOutRecords.length === 0}
      <div class="p-8 text-center text-gray-500">暂无出库记录</div>
    {:else}
      <div class="overflow-x-auto">
        <table class="w-full">
          <thead class="bg-gray-50">
            <tr>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">时间</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">产品名称</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">SKU</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">数量</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">操作人</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">备注</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-200">
            {#each stockOutRecords as record (record.id)}
              <tr class="hover:bg-gray-50 transition-colors">
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{formatDate(record.createdAt)}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{record.product?.name}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{record.product?.sku}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-red-600">-{record.quantity}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{record.operator?.username}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{record.remark || '-'}</td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
    {/if}
  </div>
</div>
