import fs from 'fs';
const p='D:/Campusfix-frontend-main/Campusfix-frontend-main/src/context/AppContext.jsx';
let s=fs.readFileSync(p,'utf8');
const r=(a,b)=>{if(s.includes(a)){s=s.replace(a,b);console.log('ok')}else console.log('miss',a.slice(0,40))};
r(`  const saveProfile = useCallback(
    (patch) => {
      if (!currentUser) return { ok: false, error: 'Not signed in.' }
      setDb((prev) => ({
        ...prev,
        users: prev.users.map((user) =>
          user.id === currentUser.id ? { ...user, ...patch } : user,
        ),
      }))
      toast({ title: 'Profile updated', description: 'Your changes have been saved.' })
      return { ok: true }
    },
    [currentUser, toast],
  )`,
`  const saveProfile = useCallback(
    async (patch) => {
      if (!currentUser) return { ok: false, error: 'Not signed in.' }
      if (apiMode) {
        try { await api.saveProfile(patch); await refreshFromApi(session?.collegeId); toast({ title: 'Profile updated', description: 'Your changes have been saved.' }); return { ok: true } } catch(e){ return { ok:false, error:e.message } }
      }
      setDb((prev) => ({
        ...prev,
        users: prev.users.map((user) => user.id === currentUser.id ? { ...user, ...patch } : user),
      }))
      toast({ title: 'Profile updated', description: 'Your changes have been saved.' })
      return { ok: true }
    },
    [apiMode, currentUser, refreshFromApi, session?.collegeId, toast],
  )`);
r(`  const changePassword = useCallback(
    (current, next) => {
      if (!currentUser) return { ok: false, error: 'Not signed in.' }
      if (currentUser.password !== current) {
        return { ok: false, error: 'Your current password is incorrect.' }
      }
      if (next.length < 8) return { ok: false, error: 'Use at least 8 characters.' }
      setDb((prev) => ({
        ...prev,
        users: prev.users.map((user) =>
          user.id === currentUser.id ? { ...user, password: next } : user,
        ),
      }))
      toast({ title: 'Password changed', description: 'Use your new password next time you sign in.' })
      return { ok: true }
    },
    [currentUser, toast],
  )`,
`  const changePassword = useCallback(
    async (current, next) => {
      if (!currentUser) return { ok: false, error: 'Not signed in.' }
      if (apiMode) {
        try { await api.changePassword({ current, next }); toast({ title: 'Password changed', description: 'Use your new password next time you sign in.' }); return { ok: true } } catch(e){ return { ok:false, error:e.message } }
      }
      if (currentUser.password !== current) {
        return { ok: false, error: 'Your current password is incorrect.' }
      }
      if (next.length < 8) return { ok: false, error: 'Use at least 8 characters.' }
      setDb((prev) => ({
        ...prev,
        users: prev.users.map((user) => user.id === currentUser.id ? { ...user, password: next } : user),
      }))
      toast({ title: 'Password changed', description: 'Use your new password next time you sign in.' })
      return { ok: true }
    },
    [apiMode, currentUser, toast],
  )`);
fs.writeFileSync(p,s);
