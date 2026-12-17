import { app } from './app.js'
import './routes.js'

const port = Number(process.env.PORT ?? 3000)
app.listen(port, () => console.log('TravelGo API, порт', port))
