import { api } from './app.js'
import { db } from './db.js'
import { z } from 'zod'
import { auth } from './login.js'
import { Prisma } from '@prisma/client'

api.post('/reviews', auth, async (req,res) => {
  const data = z.object({
    bookingId:z.number().int().positive().max(2147483647),
    rating:z.number().int().min(1).max(5), text:z.string().trim().max(2000).default('')
  }).strict().parse(req.body)
  const booking = await db.booking.findFirst({
    where:{id:data.bookingId,userId:res.locals.user.id,status:'COMPLETED'}
  })
  if (!booking) return void res.status(403).json({error:'Нужна своя завершённая поездка'})
  try {
    res.status(201).json(await db.review.create({data}))
  } catch (e) {
    if (!(e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002')) throw e
    res.status(409).json({error:'Вы уже оставили отзыв'})
  }
})
