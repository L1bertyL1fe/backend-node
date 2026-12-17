import { api } from './app.js'
import { db } from './db.js'
import { z } from 'zod'
export const tourId = z.coerce.number().int().positive().max(2147483647)

api.get('/tours/:id', async (req,res) => {
  const id = tourId.parse(req.params.id)
  const tour = await db.tour.findFirst({where:{id,archived:false}})
  if (!tour) return void res.sendStatus(404)
  const reviews = await db.review.findMany({
    where:{booking:{tourId:id}}, select:{id:true,rating:true,text:true},orderBy:{id:'desc'}
  })
  res.json({...tour,reviews})
})
