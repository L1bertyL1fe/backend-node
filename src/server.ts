import './delete-review.js'
import './review.js'
import './status.js'
import './all-bookings.js'
import './my-bookings.js'
import './book.js'
import './archive-tour.js'
import './edit-tour.js'
import './create-tour.js'
import './details.js'
import './catalog.js'
import { app } from './app.js'

const port = Number(process.env.PORT ?? 3000)
app.listen(port, () => console.log('TravelGo API, порт', port))
import './register.js'
import './login.js'
