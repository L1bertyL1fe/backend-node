import { api } from './app.js'
import { db } from './db.js'
import { z } from 'zod'
import { auth, admin } from './login.js'

api.delete('/reviews/:id', auth, admin, async (req,res) => {
  const id = z.coerce.number().int().positive().max(2147483647).parse(req.params.id)
  const {count} = await db.review.deleteMany({where:{id}})
  res.sendStatus(count ? 204 : 404)
})
