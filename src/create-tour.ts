import { api } from './app.js'
import { db } from './db.js'
import { z } from 'zod'
import { auth, admin } from './login.js'

export const tourData = z.object({
  title:z.string().trim().min(1).max(150),
  country:z.string().trim().min(1).max(100),
  description:z.string().trim().min(1).max(5000),
  image:z.url({protocol:/^https$/}).max(2048),
  price:z.number().int().positive().max(100000000)
}).strict()

api.post('/tours', auth, admin, async (req,res) => {
  res.status(201).json(await db.tour.create({data:tourData.parse(req.body)}))
})
