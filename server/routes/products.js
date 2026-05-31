import express from 'express'
import { authenticate, requireAdmin } from '../middleware/auth.js'

const router = express.Router()

router.get('/', authenticate, async (req, res) => {
  try {
    const { prisma } = req
    const products = await prisma.product.findMany({
      orderBy: { createdAt: 'desc' }
    })

    const productsWithLowStock = products.map(product => ({
      ...product,
      isLowStock: product.stock <= product.warningThreshold
    }))

    res.json({
      success: true,
      data: productsWithLowStock,
      message: '获取产品列表成功'
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      data: null,
      message: error.message || '获取产品列表失败'
    })
  }
})

router.get('/low-stock', authenticate, requireAdmin, async (req, res) => {
  try {
    const { prisma } = req
    const products = await prisma.product.findMany({
      where: {
        stock: {
          lte: prisma.product.fields.warningThreshold
        }
      },
      orderBy: { stock: 'asc' }
    })

    const productsWithLowStock = products.map(product => ({
      ...product,
      isLowStock: true
    }))

    res.json({
      success: true,
      data: productsWithLowStock,
      message: '获取低库存产品成功'
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      data: null,
      message: error.message || '获取低库存产品失败'
    })
  }
})

router.post('/', authenticate, requireAdmin, async (req, res) => {
  try {
    const { name, sku, category, unit, stock, warningThreshold } = req.body
    const { prisma } = req

    if (!name || !sku || !category || !unit) {
      return res.status(400).json({
        success: false,
        data: null,
        message: '名称、SKU、分类、单位不能为空'
      })
    }

    const existingProduct = await prisma.product.findUnique({
      where: { sku }
    })

    if (existingProduct) {
      return res.status(400).json({
        success: false,
        data: null,
        message: 'SKU已存在'
      })
    }

    const product = await prisma.product.create({
      data: {
        name,
        sku,
        category,
        unit,
        stock: stock || 0,
        warningThreshold: warningThreshold || 10
      }
    })

    res.json({
      success: true,
      data: {
        ...product,
        isLowStock: product.stock <= product.warningThreshold
      },
      message: '创建产品成功'
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      data: null,
      message: error.message || '创建产品失败'
    })
  }
})

router.put('/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params
    const { name, sku, category, unit, stock, warningThreshold } = req.body
    const { prisma } = req

    const productId = parseInt(id)
    if (isNaN(productId)) {
      return res.status(400).json({
        success: false,
        data: null,
        message: '无效的产品ID'
      })
    }

    const existingProduct = await prisma.product.findUnique({
      where: { id: productId }
    })

    if (!existingProduct) {
      return res.status(404).json({
        success: false,
        data: null,
        message: '产品不存在'
      })
    }

    if (sku && sku !== existingProduct.sku) {
      const skuExists = await prisma.product.findUnique({
        where: { sku }
      })
      if (skuExists) {
        return res.status(400).json({
          success: false,
          data: null,
          message: 'SKU已存在'
        })
      }
    }

    const product = await prisma.product.update({
      where: { id: productId },
      data: {
        name: name || existingProduct.name,
        sku: sku || existingProduct.sku,
        category: category || existingProduct.category,
        unit: unit || existingProduct.unit,
        stock: stock !== undefined ? stock : existingProduct.stock,
        warningThreshold: warningThreshold !== undefined ? warningThreshold : existingProduct.warningThreshold
      }
    })

    res.json({
      success: true,
      data: {
        ...product,
        isLowStock: product.stock <= product.warningThreshold
      },
      message: '更新产品成功'
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      data: null,
      message: error.message || '更新产品失败'
    })
  }
})

router.delete('/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params
    const { prisma } = req

    const productId = parseInt(id)
    if (isNaN(productId)) {
      return res.status(400).json({
        success: false,
        data: null,
        message: '无效的产品ID'
      })
    }

    const existingProduct = await prisma.product.findUnique({
      where: { id: productId }
    })

    if (!existingProduct) {
      return res.status(404).json({
        success: false,
        data: null,
        message: '产品不存在'
      })
    }

    await prisma.stockIn.deleteMany({
      where: { productId }
    })

    await prisma.stockOut.deleteMany({
      where: { productId }
    })

    await prisma.product.delete({
      where: { id: productId }
    })

    res.json({
      success: true,
      data: null,
      message: '删除产品成功'
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      data: null,
      message: error.message || '删除产品失败'
    })
  }
})

export default router
