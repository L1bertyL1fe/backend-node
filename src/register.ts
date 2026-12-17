import { randomBytes, scrypt } from 'node:crypto'
import { promisify } from 'node:util'
import { z } from 'zod'
import { Prisma } from '@prisma/client'
import { api } from './app.js'
import { db } from './db.js'

export const credentials = z.object({
  email: z.string().trim().email().max(254).toLowerCase(),
  password: z.string().min(8).max(128)
}).strict()

export async function derive(password: string, salt: string) {
  return await promisify(scrypt)(password, salt, 64) as Buffer
}

api.post('/auth/register', async (req, res) => {
  const {email, password} = credentials.parse(req.body)
  const salt = randomBytes(16).toString('hex')
  const hash = salt + ':' + (await derive(password, salt)).toString('hex')
  try {
    const user = await db.user.create({data: {email, hash}, select: {id:true, email:true}})
    res.status(201).json(user)
  } catch (e) {
    if (!(e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002')) throw e
    res.status(409).json({error: 'Email уже занят'})
  }
})
