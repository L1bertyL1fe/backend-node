import { api } from './app.js'
import { db } from './db.js'
import { auth, admin } from './login.js'

api.get('/admin/bookings', auth, admin, async (_,res) => {
  res.json(await db.booking.findMany({
    include:{tour:true,review:true,user:{select:{email:true}}},orderBy:{id:'desc'}
  }))
})
