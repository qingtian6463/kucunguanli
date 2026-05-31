import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import { getPrisma } from './prisma.js'

import authRoutes from './routes/auth.js'
import productRoutes from './routes/products.js'
import stockRoutes from './routes/stock.js'
import reportRoutes from './routes/reports.js'
import dashboardRoutes from './routes/dashboard.js'

const prisma = getPrisma()
const app = express()
const PORT = process.env.PORT || 3001

app.use(cors())
app.use(express.json())

app.use((req, res, next) => {
  req.prisma = prisma
  next()
})

app.use('/api/auth', authRoutes)
app.use('/api/products', productRoutes)
app.use('/api/stock', stockRoutes)
app.use('/api/reports', reportRoutes)
app.use('/api/dashboard', dashboardRoutes)

app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    data: { status: 'ok' },
    message: 'Server is running'
  })
})

app.use((err, req, res, next) => {
  console.error(err)
  res.status(500).json({
    success: false,
    data: null,
    message: err.message || 'Internal Server Error'
  })
})

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`)
})

export default app
