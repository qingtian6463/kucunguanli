import { PrismaClient } from './generated/prisma/client.ts'
import { PrismaMariaDb } from '@prisma/adapter-mariadb'

let prisma = null

export function getPrisma() {
  if (!prisma) {
    const adapter = new PrismaMariaDb(process.env.DATABASE_URL)
    prisma = new PrismaClient({ adapter })
  }
  return prisma
}

export default getPrisma
