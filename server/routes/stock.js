import express from 'express'
import { authenticate } from '../middleware/auth.js'

const router = express.Router()

router.post('/in', authenticate, async (req, res) => {
  try {
    const { productId, quantity, remark } = req.body
    const { prisma, user } = req

    if (!productId || !quantity || quantity <= 0) {
      return res.status(400).json({
        success: false,
        data: null,
        message: '产品ID和数量不能为空，数量必须大于0'
      })
    }

    const product = await prisma.product.findUnique({
      where: { id: parseInt(productId) }
    })

    if (!product) {
      return res.status(404).json({
        success: false,
        data: null,
        message: '产品不存在'
      })
    }

    const result = await prisma.$transaction(async (tx) => {
      const stockIn = await tx.stockIn.create({
        data: {
          productId: parseInt(productId),
          quantity: parseInt(quantity),
          operatorId: user.id,
          remark: remark || ''
        },
        include: {
          product: true,
          operator: {
            select: {
              id: true,
              username: true,
              role: true
            }
          }
        }
      })

      const updatedProduct = await tx.product.update({
        where: { id: parseInt(productId) },
        data: {
          stock: {
            increment: parseInt(quantity)
          }
        }
      })

      return { stockIn, updatedProduct }
    })

    res.json({
      success: true,
      data: {
        stockIn: result.stockIn,
        product: {
          ...result.updatedProduct,
          isLowStock: result.updatedProduct.stock <= result.updatedProduct.warningThreshold
        }
      },
      message: '入库成功'
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      data: null,
      message: error.message || '入库失败'
    })
  }
})

router.post('/out', authenticate, async (req, res) => {
  try {
    const { productId, quantity, remark } = req.body
    const { prisma, user } = req

    if (!productId || !quantity || quantity <= 0) {
      return res.status(400).json({
        success: false,
        data: null,
        message: '产品ID和数量不能为空，数量必须大于0'
      })
    }

    const product = await prisma.product.findUnique({
      where: { id: parseInt(productId) }
    })

    if (!product) {
      return res.status(404).json({
        success: false,
        data: null,
        message: '产品不存在'
      })
    }

    if (product.stock < parseInt(quantity)) {
      return res.status(400).json({
        success: false,
        data: null,
        message: `库存不足，当前库存：${product.stock}，出库数量：${quantity}`
      })
    }

    const result = await prisma.$transaction(async (tx) => {
      const stockOut = await tx.stockOut.create({
        data: {
          productId: parseInt(productId),
          quantity: parseInt(quantity),
          operatorId: user.id,
          remark: remark || ''
        },
        include: {
          product: true,
          operator: {
            select: {
              id: true,
              username: true,
              role: true
            }
          }
        }
      })

      const updatedProduct = await tx.product.update({
        where: { id: parseInt(productId) },
        data: {
          stock: {
            decrement: parseInt(quantity)
          }
        }
      })

      return { stockOut, updatedProduct }
    })

    res.json({
      success: true,
      data: {
        stockOut: result.stockOut,
        product: {
          ...result.updatedProduct,
          isLowStock: result.updatedProduct.stock <= result.updatedProduct.warningThreshold
        }
      },
      message: '出库成功'
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      data: null,
      message: error.message || '出库失败'
    })
  }
})

router.get('/in', authenticate, async (req, res) => {
  try {
    const { prisma } = req
    const { page = 1, pageSize = 20 } = req.query

    const skip = (parseInt(page) - 1) * parseInt(pageSize)
    const take = parseInt(pageSize)

    const [stockIns, total] = await Promise.all([
      prisma.stockIn.findMany({
        skip,
        take,
        orderBy: { createdAt: 'desc' },
        include: {
          product: true,
          operator: {
            select: {
              id: true,
              username: true,
              role: true
            }
          }
        }
      }),
      prisma.stockIn.count()
    ])

    res.json({
      success: true,
      data: {
        list: stockIns,
        pagination: {
          page: parseInt(page),
          pageSize: parseInt(pageSize),
          total,
          totalPages: Math.ceil(total / parseInt(pageSize))
        }
      },
      message: '获取入库记录成功'
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      data: null,
      message: error.message || '获取入库记录失败'
    })
  }
})

router.get('/out', authenticate, async (req, res) => {
  try {
    const { prisma } = req
    const { page = 1, pageSize = 20 } = req.query

    const skip = (parseInt(page) - 1) * parseInt(pageSize)
    const take = parseInt(pageSize)

    const [stockOuts, total] = await Promise.all([
      prisma.stockOut.findMany({
        skip,
        take,
        orderBy: { createdAt: 'desc' },
        include: {
          product: true,
          operator: {
            select: {
              id: true,
              username: true,
              role: true
            }
          }
        }
      }),
      prisma.stockOut.count()
    ])

    res.json({
      success: true,
      data: {
        list: stockOuts,
        pagination: {
          page: parseInt(page),
          pageSize: parseInt(pageSize),
          total,
          totalPages: Math.ceil(total / parseInt(pageSize))
        }
      },
      message: '获取出库记录成功'
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      data: null,
      message: error.message || '获取出库记录失败'
    })
  }
})

export default router
