import express from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { authenticate } from '../middleware/auth.js'

const router = express.Router()

router.post('/register', async (req, res) => {
  try {
    const { username, password, role } = req.body
    const { prisma } = req

    if (!username || !password) {
      return res.status(400).json({
        success: false,
        data: null,
        message: '用户名和密码不能为空'
      })
    }

    const existingUser = await prisma.user.findUnique({
      where: { username }
    })

    if (existingUser) {
      return res.status(400).json({
        success: false,
        data: null,
        message: '用户名已存在'
      })
    }

    const hashedPassword = await bcrypt.hash(password, 10)

    const user = await prisma.user.create({
      data: {
        username,
        password: hashedPassword,
        role: role || 'WAREHOUSE'
      }
    })

    const { password: _, ...userWithoutPassword } = user
    userWithoutPassword.role = userWithoutPassword.role.toLowerCase()

    res.json({
      success: true,
      data: userWithoutPassword,
      message: '注册成功'
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      data: null,
      message: error.message || '注册失败'
    })
  }
})

router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body
    const { prisma } = req

    if (!username || !password) {
      return res.status(400).json({
        success: false,
        data: null,
        message: '用户名和密码不能为空'
      })
    }

    const user = await prisma.user.findUnique({
      where: { username }
    })

    if (!user) {
      return res.status(400).json({
        success: false,
        data: null,
        message: '用户名或密码错误'
      })
    }

    const isValidPassword = await bcrypt.compare(password, user.password)
    if (!isValidPassword) {
      return res.status(400).json({
        success: false,
        data: null,
        message: '用户名或密码错误'
      })
    }

    const token = jwt.sign(
      { userId: user.id, username: user.username, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    )

    const { password: _, ...userWithoutPassword } = user
    userWithoutPassword.role = userWithoutPassword.role.toLowerCase()

    res.json({
      success: true,
      data: {
        token,
        user: userWithoutPassword
      },
      message: '登录成功'
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      data: null,
      message: error.message || '登录失败'
    })
  }
})

router.get('/me', authenticate, async (req, res) => {
  try {
    const { password: _, ...userWithoutPassword } = req.user
    userWithoutPassword.role = userWithoutPassword.role.toLowerCase()
    res.json({
      success: true,
      data: userWithoutPassword,
      message: '获取用户信息成功'
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      data: null,
      message: error.message || '获取用户信息失败'
    })
  }
})

export default router
