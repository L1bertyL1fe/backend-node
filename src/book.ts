import { api } from './app.js'
import { db } from './db.js'
import { z } from 'zod'
import { auth } from './login.js'
import { tourId } from './details.js'

api.post('/bookings', auth, async (req,res) => {
  const input = z.object({tourId,date:z.iso.date()}).strict().parse(req.body)
  const date = new Date(input.date)
  if (date <= new Date()) return void res.status(400).json({error:'Выберите будущую дату'})
  const booking = await db.$transaction(async tx => {
    const tour = await tx.tour.findFirst({where:{id:input.tourId,archived:false}})
    if (!tour) return null
    return tx.booking.create({data:{
      tourId:tour.id, price:tour.price, userId:res.locals.user.id, date
    }})
  })
  if (!booking) return void res.sendStatus(404)
  res.status(201).json(booking)
})
