import express from 'express'
import { authenticate } from '../middleware/auth.js'

const router = express.Router()

router.get('/stats', authenticate, async (req, res) => {
  try {
    const { prisma } = req

    const now = new Date()
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)
    const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 1)

    const [
      totalProducts,
      lowStockCount,
      stockInAggregate,
      stockOutAggregate
    ] = await Promise.all([
      prisma.product.count(),
      prisma.product.count({
        where: {
          stock: {
            lte: prisma.product.fields.warningThreshold
          }
        }
      }),
      prisma.stockIn.aggregate({
        _sum: { quantity: true },
        where: {
          createdAt: {
            gte: monthStart,
            lt: monthEnd
          }
        }
      }),
      prisma.stockOut.aggregate({
        _sum: { quantity: true },
        where: {
          createdAt: {
            gte: monthStart,
            lt: monthEnd
          }
        }
      })
    ])

    const thisMonthStockIn = stockInAggregate._sum.quantity || 0
    const thisMonthStockOut = stockOutAggregate._sum.quantity || 0

    const lowStockProducts = await prisma.product.findMany({
      where: {
        stock: {
          lte: prisma.product.fields.warningThreshold
        }
      },
      orderBy: { stock: 'asc' },
      take: 5
    })

    res.json({
      success: true,
      data: {
        totalProducts,
        lowStockCount,
        thisMonthStockIn,
        thisMonthStockOut,
        lowStockProducts: lowStockProducts.map(p => ({
          ...p,
          isLowStock: true
        }))
      },
      message: '获取仪表盘统计成功'
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      data: null,
      message: error.message || '获取仪表盘统计失败'
    })
  }
})

export default router
