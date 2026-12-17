import { api } from './app.js'
import { db } from './db.js'
import { z } from 'zod'

api.get('/tours', async (req,res) => {
  const country = z.string().trim().max(100).optional().parse(req.query.country)
  res.json(await db.tour.findMany({
    where:{archived:false,country:country || undefined}, orderBy:{id:'desc'}
  }))
})
