import express from 'express'
import { loadDb, saveDb } from '../store.js'
import { MANAGEMENT_ROLES, USER_ROLES, userCollegeIds } from '../utils.js'

const router = express.Router()

router.post('/login', (req, res) => {
  const { email = '', password = '', portal = 'user', collegeId } = req.body || {}
  const db = loadDb()
  const normalized = String(email).trim().toLowerCase()
  const user = db.users.find((item) => item.email.toLowerCase() === normalized)

  if (!user || user.password !== password) {
    return res.status(401).json({ ok: false, error: 'The email or password you entered is incorrect.' })
  }
  if (!user.active) {
    return res.status(403).json({ ok: false, error: 'This account has been deactivated. Contact your administrator.' })
  }
  if (portal === 'management' && !MANAGEMENT_ROLES.includes(user.role)) {
    return res.status(403).json({
      ok: false,
      error: 'This is a user account. Please sign in through the user portal.',
      wrongPortal: 'user',
    })
  }
  if (portal === 'user' && !USER_ROLES.includes(user.role)) {
    return res.status(403).json({
      ok: false,
      error: 'This is a management account. Please use the management sign-in.',
      wrongPortal: 'management',
    })
  }
  if (!collegeId) {
    return res.status(400).json({ ok: false, error: 'Select your college to continue.' })
  }
  const college = db.colleges.find((item) => item.id === collegeId)
  if (!college || !college.active) {
    return res.status(400).json({ ok: false, error: 'The selected college is not available. Choose another college.' })
  }
  if (!userCollegeIds(user).includes(collegeId)) {
    return res.status(403).json({
      ok: false,
      error: `This account is not registered with ${college.name}. Choose the college linked to your account.`,
    })
  }

  // simple token = userId (for demo/prototype backend)
  return res.json({
    ok: true,
    token: user.id,
    user,
    collegeId,
  })
})

router.get('/me', (req, res) => {
  const token = (req.headers.authorization || '').startsWith('Bearer ')
    ? req.headers.authorization.slice(7)
    : null
  if (!token) return res.status(401).json({ ok: false, error: 'Missing token' })
  const db = loadDb()
  const user = db.users.find((u) => u.id === token && u.active)
  if (!user) return res.status(401).json({ ok: false, error: 'Invalid token' })
  res.json({ ok: true, user })
})

export default router
