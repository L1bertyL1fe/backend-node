import { api } from './app.js'
import { db } from './db.js'
import { z } from 'zod'
import { auth, admin } from './login.js'

api.patch('/admin/bookings/:id', auth, admin, async (req,res) => {
  const id = z.coerce.number().int().positive().max(2147483647).parse(req.params.id)
  const {status} = z.object({status:z.enum(['CONFIRMED','CANCELLED','COMPLETED'])}).parse(req.body)
  const [booking] = await db.booking.updateManyAndReturn({
    where:{id,status:{in:status === 'CONFIRMED' ? ['PENDING'] :
      status === 'COMPLETED' ? ['CONFIRMED'] : ['PENDING','CONFIRMED']}},
    data:{status}
  })
  if (!booking) return void res.status(409).json({error:'Нельзя изменить статус'})
  res.json(booking)
})
