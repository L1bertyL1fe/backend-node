import { api } from './app.js'
import { db } from './db.js'
import { z } from 'zod'
import { auth, admin } from './login.js'

export const tourData = z.object({
  hotel:z.string().trim().min(1).max(120),
  stars:z.number().int().min(1).max(5),
  nights:z.number().int().min(1).max(365),
  meal:z.enum(['none','breakfast','half','full','all']),
  flight:z.boolean(),
  adults:z.number().int().min(1).max(20),
  title:z.string().trim().min(1).max(150),
  country:z.string().trim().min(1).max(100),
  description:z.string().trim().min(1).max(5000),
  image:z.url({protocol:/^https$/}).max(2048),
  price:z.number().int().positive().max(100000000)
}).strict()

api.post('/tours', auth, admin, async (req,res) => {
  res.status(201).json(await db.tour.create({data:tourData.parse(req.body)}))
})

