<script>
  import { createEventDispatcher } from 'svelte'
  import axios from '../utils/axios'

  export let product = null

  const dispatch = createEventDispatcher()

  let form = {
    name: '',
    sku: '',
    category: '',
    unit: '',
    initialStock: 0,
    warningThreshold: 10
  }

  let saving = false
  let errors = {}

  $: if (product) {
    form = {
      name: product.name || '',
      sku: product.sku || '',
      category: product.category || '',
      unit: product.unit || '',
      initialStock: product.stock || 0,
      warningThreshold: product.warningThreshold || 10
    }
  }

  $: isEdit = !!product

  function validate() {
    errors = {}
    if (!form.name.trim()) errors.name = '请输入产品名称'
    if (!form.sku.trim()) errors.sku = '请输入SKU'
    if (!form.category.trim()) errors.category = '请输入分类'
    if (!form.unit.trim()) errors.unit = '请输入单位'
    if (form.initialStock < 0) errors.initialStock = '初始库存不能为负数'
    if (form.warningThreshold < 0) errors.warningThreshold = '预警阈值不能为负数'
    return Object.keys(errors).length === 0
  }

  async function handleSubmit() {
    if (!validate()) return

    saving = true
    try {
      if (isEdit) {
        await axios.put(`/products/${product.id}`, form)
      } else {
        await axios.post('/products', form)
      }
      dispatch('saved')
    } catch (error) {
      console.error('保存失败:', error)
      if (error.response?.data?.message) {
        errors.submit = error.response.data.message
      } else {
        errors.submit = '保存失败，请重试'
      }
    } finally {
      saving = false
    }
  }

  function handleClose() {
    dispatch('close')
  }
</script>

<div class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" on:click|self={handleClose}>
  <div class="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
    <div class="px-6 py-4 border-b flex items-center justify-between">
      <h3 class="text-lg font-medium text-gray-900">
        {isEdit ? '编辑产品' : '新增产品'}
      </h3>
      <button on:click={handleClose} class="text-gray-400 hover:text-gray-600 text-2xl leading-none">
        &times;
      </button>
    </div>

    <form on:submit|preventDefault={handleSubmit} class="p-6 space-y-4">
      {#if errors.submit}
        <div class="p-3 bg-red-50 border border-red-200 text-red-600 rounded-lg text-sm">
          {errors.submit}
        </div>
      {/if}

      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">产品名称</label>
        <input
          type="text"
          bind:value={form.name}
          class="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none {errors.name ? 'border-red-500' : 'border-gray-300'}"
          placeholder="请输入产品名称"
        />
        {#if errors.name}
          <p class="mt-1 text-sm text-red-500">{errors.name}</p>
        {/if}
      </div>

      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">SKU</label>
        <input
          type="text"
          bind:value={form.sku}
          class="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none {errors.sku ? 'border-red-500' : 'border-gray-300'}"
          placeholder="请输入SKU"
        />
        {#if errors.sku}
          <p class="mt-1 text-sm text-red-500">{errors.sku}</p>
        {/if}
      </div>

      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">分类</label>
        <input
          type="text"
          bind:value={form.category}
          class="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none {errors.category ? 'border-red-500' : 'border-gray-300'}"
          placeholder="请输入分类"
        />
        {#if errors.category}
          <p class="mt-1 text-sm text-red-500">{errors.category}</p>
        {/if}
      </div>

      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">单位</label>
        <input
          type="text"
          bind:value={form.unit}
          class="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none {errors.unit ? 'border-red-500' : 'border-gray-300'}"
          placeholder="请输入单位，如：个、件、箱"
        />
        {#if errors.unit}
          <p class="mt-1 text-sm text-red-500">{errors.unit}</p>
        {/if}
      </div>

      <div class="grid grid-cols-2 gap-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">{isEdit ? '当前库存' : '初始库存'}</label>
          <input
            type="number"
            bind:value={form.initialStock}
            min="0"
            class="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none {errors.initialStock ? 'border-red-500' : 'border-gray-300'}"
          />
          {#if errors.initialStock}
            <p class="mt-1 text-sm text-red-500">{errors.initialStock}</p>
          {/if}
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">预警阈值</label>
          <input
            type="number"
            bind:value={form.warningThreshold}
            min="0"
            class="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none {errors.warningThreshold ? 'border-red-500' : 'border-gray-300'}"
          />
          {#if errors.warningThreshold}
            <p class="mt-1 text-sm text-red-500">{errors.warningThreshold}</p>
          {/if}
        </div>
      </div>

      <div class="flex justify-end space-x-3 pt-4">
        <button
          type="button"
          on:click={handleClose}
          class="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
          取消
        </button>
        <button
          type="submit"
          disabled={saving}
          class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
          {saving ? '保存中...' : '保存'}
        </button>
      </div>
    </form>
  </div>
</div>
