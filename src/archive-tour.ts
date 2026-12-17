import { api } from './app.js'
import { db } from './db.js'
import { auth, admin } from './login.js'
import { tourId } from './details.js'

api.delete('/tours/:id', auth, admin, async (req,res) => {
  const id = tourId.parse(req.params.id)
  const {count} = await db.tour.updateMany({where:{id,archived:false},data:{archived:true}})
  res.sendStatus(count ? 204 : 404)
})
