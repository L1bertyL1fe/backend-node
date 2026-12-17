import { timingSafeEqual } from 'node:crypto'
import jwt from 'jsonwebtoken'
import type { RequestHandler } from 'express'
import { credentials, derive } from './register.js'
import { api } from './app.js'
import { db } from './db.js'

const secret = process.env.JWT_SECRET ?? ''
if (secret.length < 32) throw Error('Укажите JWT_SECRET от 32 символов')

api.post('/auth/login', async (req, res) => {
  const {email,password} = credentials.parse(req.body)
  const user = await db.user.findUnique({where:{email}})
  const [salt, hash] = user?.hash.split(':') ?? ['dummy','']
  const key = await derive(password, salt)
  if (!user || !timingSafeEqual(key, Buffer.from(hash,'hex'))) {
    res.status(401).json({error:'Неверная почта или пароль'})
    return
  }
  const token = jwt.sign({id:user.id}, secret, {expiresIn:'1d'})
  res.json({token, user:{id:user.id,email,admin:user.admin}})
})

export const auth: RequestHandler = async (req,res,next) => {
  let id: number
  try {
    const token = req.get('Authorization')?.match(/^Bearer (.+)$/)?.[1]
    const payload = jwt.verify(token ?? '', secret, {algorithms:['HS256']})
    if (typeof payload === 'string' || !Number.isSafeInteger(payload.id)) throw Error()
    id = payload.id
  } catch {
    res.status(401).json({error:'Войдите в аккаунт'})
    return
  }
  const user = await db.user.findUnique({where:{id},select:{id:true,admin:true}})
  if (!user) return void res.sendStatus(401)
  res.locals.user = user
  next()
}

export const admin: RequestHandler = (req,res,next) => {
  if (!res.locals.user.admin) return void res.status(403).json({error:'Недостаточно прав'})
  next()
}
