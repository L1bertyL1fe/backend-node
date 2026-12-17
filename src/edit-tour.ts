import { api } from './app.js'
import { db } from './db.js'
import { z } from 'zod'
import { auth, admin } from './login.js'
import { tourData } from './create-tour.js'
import { tourId } from './details.js'

api.patch('/tours/:id', auth, admin, async (req,res) => {
  const id = tourId.parse(req.params.id)
  const data = tourData.partial().refine(v => Object.keys(v).length > 0).parse(req.body)
  const [tour] = await db.tour.updateManyAndReturn({where:{id,archived:false},data})
  if (!tour) return void res.sendStatus(404)
  res.json(tour)
})
