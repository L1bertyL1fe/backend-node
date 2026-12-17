import { api } from './app.js'
import { db } from './db.js'
import { auth } from './login.js'

api.get('/bookings', auth, async (_,res) => {
  res.json(await db.booking.findMany({
    where:{userId:res.locals.user.id}, include:{tour:true,review:true}, orderBy:{id:'desc'}
  }))
})
