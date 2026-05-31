import express from 'express'
import { authenticate, requireAdmin } from '../middleware/auth.js'

const router = express.Router()

router.get('/monthly', authenticate, requireAdmin, async (req, res) => {
  try {
    const { prisma } = req
    let { year, month } = req.query

    const now = new Date()
    if (!year) year = now.getFullYear()
    if (!month) month = now.getMonth() + 1

    year = parseInt(year)
    month = parseInt(month)

    const startDate = new Date(year, month - 1, 1)
    const endDate = new Date(year, month, 1)

    const [stockIns, stockOuts, products] = await Promise.all([
      prisma.stockIn.findMany({
        where: {
          createdAt: {
            gte: startDate,
            lt: endDate
          }
        },
        include: {
          product: true
        }
      }),
      prisma.stockOut.findMany({
        where: {
          createdAt: {
            gte: startDate,
            lt: endDate
          }
        },
        include: {
          product: true
        }
      }),
      prisma.product.findMany()
    ])

    const totalStockIn = stockIns.reduce((sum, item) => sum + item.quantity, 0)
    const totalStockOut = stockOuts.reduce((sum, item) => sum + item.quantity, 0)
    const netChange = totalStockIn - totalStockOut

    const lowStockCount = products.filter(
      p => p.stock <= p.warningThreshold
    ).length

    const dailyData = []
    const daysInMonth = new Date(year, month, 0).getDate()
    for (let day = 1; day <= daysInMonth; day++) {
      const dayStart = new Date(year, month - 1, day)
      const dayEnd = new Date(year, month - 1, day + 1)

      const dayStockIn = stockIns
        .filter(s => s.createdAt >= dayStart && s.createdAt < dayEnd)
        .reduce((sum, item) => sum + item.quantity, 0)
      const dayStockOut = stockOuts
        .filter(s => s.createdAt >= dayStart && s.createdAt < dayEnd)
        .reduce((sum, item) => sum + item.quantity, 0)

      dailyData.push({
        day,
        stockIn: dayStockIn,
        stockOut: dayStockOut
      })
    }

    const productStockInMap = {}
    stockIns.forEach(item => {
      if (!productStockInMap[item.productId]) {
        productStockInMap[item.productId] = {
          productId: item.productId,
          name: item.product.name,
          quantity: 0
        }
      }
      productStockInMap[item.productId].quantity += item.quantity
    })

    const productStockOutMap = {}
    stockOuts.forEach(item => {
      if (!productStockOutMap[item.productId]) {
        productStockOutMap[item.productId] = {
          productId: item.productId,
          name: item.product.name,
          quantity: 0
        }
      }
      productStockOutMap[item.productId].quantity += item.quantity
    })

    const productStockIn = Object.values(productStockInMap).sort((a, b) => b.quantity - a.quantity)
    const productStockOut = Object.values(productStockOutMap).sort((a, b) => b.quantity - a.quantity)

    const productSummary = products.map(product => {
      const inItem = productStockInMap[product.id]
      const outItem = productStockOutMap[product.id]
      return {
        productId: product.id,
        name: product.name,
        stockIn: inItem ? inItem.quantity : 0,
        stockOut: outItem ? outItem.quantity : 0,
        currentStock: product.stock,
        isLowStock: product.stock <= product.warningThreshold
      }
    }).filter(p => p.stockIn > 0 || p.stockOut > 0)

    res.json({
      success: true,
      data: {
        summary: {
          totalStockIn,
          totalStockOut,
          netChange,
          lowStockCount
        },
        dailyData,
        productStockIn,
        productStockOut,
        productSummary
      },
      message: '获取月度报表成功'
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      data: null,
      message: error.message || '获取月度报表失败'
    })
  }
})

export default router
