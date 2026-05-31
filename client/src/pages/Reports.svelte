<script>
  import { onMount, onDestroy } from 'svelte'
  import axios from '../utils/axios'
  import Chart from 'chart.js/auto'

  let year = new Date().getFullYear()
  let month = new Date().getMonth() + 1
  let loading = false
  let error = ''

  let reportData = {
    summary: {
      totalStockIn: 0,
      totalStockOut: 0,
      netChange: 0,
      lowStockCount: 0
    },
    dailyData: [],
    productStockIn: [],
    productStockOut: [],
    productSummary: []
  }

  let dailyChartRef
  let stockInChartRef
  let stockOutChartRef

  let dailyChart = null
  let stockInChart = null
  let stockOutChart = null

  const years = Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - 2 + i)
  const months = Array.from({ length: 12 }, (_, i) => i + 1)

  function destroyCharts() {
    if (dailyChart) {
      dailyChart.destroy()
      dailyChart = null
    }
    if (stockInChart) {
      stockInChart.destroy()
      stockInChart = null
    }
    if (stockOutChart) {
      stockOutChart.destroy()
      stockOutChart = null
    }
  }

  function initCharts() {
    destroyCharts()

    const dailyLabels = reportData.dailyData.map(d => `${d.day}日`)
    const dailyStockIn = reportData.dailyData.map(d => d.stockIn)
    const dailyStockOut = reportData.dailyData.map(d => d.stockOut)

    dailyChart = new Chart(dailyChartRef, {
      type: 'line',
      data: {
        labels: dailyLabels,
        datasets: [
          {
            label: '入库量',
            data: dailyStockIn,
            borderColor: '#10b981',
            backgroundColor: 'rgba(16, 185, 129, 0.1)',
            fill: true,
            tension: 0.4
          },
          {
            label: '出库量',
            data: dailyStockOut,
            borderColor: '#8b5cf6',
            backgroundColor: 'rgba(139, 92, 246, 0.1)',
            fill: true,
            tension: 0.4
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'top'
          }
        },
        scales: {
          y: {
            beginAtZero: true
          }
        }
      }
    })

    const productInLabels = reportData.productStockIn.map(p => p.name)
    const productInData = reportData.productStockIn.map(p => p.quantity)

    stockInChart = new Chart(stockInChartRef, {
      type: 'bar',
      data: {
        labels: productInLabels,
        datasets: [{
          label: '入库量',
          data: productInData,
          backgroundColor: 'rgba(59, 130, 246, 0.8)',
          borderColor: '#3b82f6',
          borderWidth: 1,
          borderRadius: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: false
          }
        },
        scales: {
          y: {
            beginAtZero: true
          }
        }
      }
    })

    const productOutLabels = reportData.productStockOut.map(p => p.name)
    const productOutData = reportData.productStockOut.map(p => p.quantity)

    stockOutChart = new Chart(stockOutChartRef, {
      type: 'bar',
      data: {
        labels: productOutLabels,
        datasets: [{
          label: '出库量',
          data: productOutData,
          backgroundColor: 'rgba(249, 115, 22, 0.8)',
          borderColor: '#f97316',
          borderWidth: 1,
          borderRadius: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: false
          }
        },
        scales: {
          y: {
            beginAtZero: true
          }
        }
      }
    })
  }

  async function fetchReport() {
    loading = true
    error = ''
    try {
      const res = await axios.get('/reports/monthly', {
        params: { year, month }
      })
      reportData = res.data || res
    } catch (err) {
      error = '获取报表数据失败，请稍后重试'
      console.error('获取报表数据失败:', err)
    } finally {
      loading = false
    }
  }

  $: if (year && month) fetchReport()

  $: if (!loading && dailyChartRef && reportData.dailyData) {
    initCharts()
  }

  onMount(() => {
    fetchReport()
  })

  onDestroy(() => {
    destroyCharts()
  })
</script>

<div class="p-6">
  <div class="flex items-center justify-between mb-6">
    <h1 class="text-2xl font-bold text-gray-800">月度报表</h1>
    <div class="flex items-center space-x-4">
      <div class="flex items-center space-x-2">
        <label class="text-sm font-medium text-gray-700">年份:</label>
        <select
          bind:value={year}
          class="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none">
          {#each years as y}
            <option value={y}>{y}年</option>
          {/each}
        </select>
      </div>
      <div class="flex items-center space-x-2">
        <label class="text-sm font-medium text-gray-700">月份:</label>
        <select
          bind:value={month}
          class="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none">
          {#each months as m}
            <option value={m}>{m}月</option>
          {/each}
        </select>
      </div>
    </div>
  </div>

  {#if error}
    <div class="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg">
      {error}
    </div>
  {/if}

  {#if loading}
    <div class="flex items-center justify-center py-20">
      <div class="text-gray-500">加载中...</div>
    </div>
  {:else}
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      <div class="bg-white rounded-lg shadow p-6 hover:shadow-md transition-shadow">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-gray-500 mb-1">本月入库总量</p>
            <p class="text-3xl font-bold text-green-600">{reportData.summary.totalStockIn}</p>
          </div>
          <div class="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center text-2xl">
            📥
          </div>
        </div>
      </div>

      <div class="bg-white rounded-lg shadow p-6 hover:shadow-md transition-shadow">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-gray-500 mb-1">本月出库总量</p>
            <p class="text-3xl font-bold text-purple-600">{reportData.summary.totalStockOut}</p>
          </div>
          <div class="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center text-2xl">
            📤
          </div>
        </div>
      </div>

      <div class="bg-white rounded-lg shadow p-6 hover:shadow-md transition-shadow">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-gray-500 mb-1">净增量</p>
            <p class="text-3xl font-bold {reportData.summary.netChange >= 0 ? 'text-blue-600' : 'text-red-600'}">
              {reportData.summary.netChange >= 0 ? '+' : ''}{reportData.summary.netChange}
            </p>
          </div>
          <div class="w-12 h-12 {reportData.summary.netChange >= 0 ? 'bg-blue-100' : 'bg-red-100'} rounded-full flex items-center justify-center text-2xl">
            {reportData.summary.netChange >= 0 ? '📈' : '📉'}
          </div>
        </div>
      </div>

      <div class="bg-white rounded-lg shadow p-6 hover:shadow-md transition-shadow">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-gray-500 mb-1">低库存产品数</p>
            <p class="text-3xl font-bold text-red-600">{reportData.summary.lowStockCount}</p>
          </div>
          <div class="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center text-2xl">
            ⚠️
          </div>
        </div>
      </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
      <div class="bg-white rounded-lg shadow p-6">
        <h2 class="text-lg font-semibold text-gray-800 mb-4">每日入库/出库对比</h2>
        <div class="h-80">
          <canvas bind:this={dailyChartRef}></canvas>
        </div>
      </div>

      <div class="bg-white rounded-lg shadow p-6">
        <h2 class="text-lg font-semibold text-gray-800 mb-4">各产品入库量</h2>
        <div class="h-80">
          <canvas bind:this={stockInChartRef}></canvas>
        </div>
      </div>
    </div>

    <div class="grid grid-cols-1 mb-8">
      <div class="bg-white rounded-lg shadow p-6">
        <h2 class="text-lg font-semibold text-gray-800 mb-4">各产品出库量</h2>
        <div class="h-80">
          <canvas bind:this={stockOutChartRef}></canvas>
        </div>
      </div>
    </div>

    <div class="bg-white rounded-lg shadow overflow-hidden">
      <div class="px-6 py-4 border-b bg-gray-50">
        <h2 class="text-lg font-semibold text-gray-800">产品出入库明细</h2>
      </div>
      {#if reportData.productSummary.length === 0}
        <div class="p-8 text-center text-gray-500">暂无数据</div>
      {:else}
        <table class="w-full">
          <thead class="bg-gray-50">
            <tr>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">产品名称</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">入库数量</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">出库数量</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-200">
            {#each reportData.productSummary as item (item.productId)}
              <tr class="hover:bg-gray-50 transition-colors">
                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{item.name}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-green-600 font-medium">{item.stockIn}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-purple-600 font-medium">{item.stockOut}</td>
              </tr>
            {/each}
          </tbody>
        </table>
      {/if}
    </div>
  {/if}
</div>
