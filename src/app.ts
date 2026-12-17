import express, { Router, type ErrorRequestHandler } from 'express'
import { ZodError } from 'zod'

export const app = express()
export const api = Router()
app.disable('x-powered-by')
app.use(express.json({limit: '32kb'}))
app.use('/api', api)
api.get('/health', (_, res) => res.json({ok: true}))
app.use((_, res) => res.status(404).json({error: 'Маршрут не найден'}))
const errors: ErrorRequestHandler = (err, _, res, next) => {
  if (res.headersSent) return next(err)
  if (err instanceof ZodError) {
    res.status(400).json({error: 'Проверьте поля', fields: err.issues.map(i => i.path)})
    return
  }
  const status = err.status === 413 ? 413 : err.status === 400 ? 400 : 500
  if (status === 500) console.error(err)
  res.status(status).json({error: status === 500 ? 'Ошибка сервера' : 'Некорректный запрос'})
}
app.use(errors)
