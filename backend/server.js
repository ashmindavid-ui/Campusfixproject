import express from 'express'
import cors from 'cors'
import authRoutes from './routes/auth.js'
import apiRoutes from './routes/api.js'

const app = express()
const PORT = process.env.PORT || 4000

app.use(cors({ origin: ['http://localhost:5173', 'http://127.0.0.1:5173'], credentials: false }))
app.use(express.json({ limit: '2mb' }))

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'campusfix-backend', time: new Date().toISOString() })
})

app.use('/api/auth', authRoutes)
app.use('/api', apiRoutes)

app.use((err, _req, res, _next) => {
  console.error(err)
  res.status(500).json({ ok: false, error: 'Internal server error' })
})

app.listen(PORT, () => {
  console.log(`CampusFix backend running on http://localhost:${PORT}`)
})
