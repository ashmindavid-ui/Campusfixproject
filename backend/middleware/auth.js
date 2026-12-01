import { loadDb } from '../store.js'

export function getTokenFromHeader(req) {
  const h = req.headers.authorization || ''
  if (!h.startsWith('Bearer ')) return null
  return h.slice(7)
}

export function authRequired(req, res, next) {
  const token = getTokenFromHeader(req)
  if (!token) return res.status(401).json({ ok: false, error: 'Missing token' })

  const db = loadDb()
  const user = db.users.find((u) => u.id === token && u.active)
  if (!user) return res.status(401).json({ ok: false, error: 'Invalid or inactive token' })
  req.user = user
  req.db = db
  next()
}

export function requireRoles(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ ok: false, error: 'Not allowed' })
    }
    next()
  }
}
