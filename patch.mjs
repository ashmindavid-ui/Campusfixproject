import fs from 'fs';
const p = 'D:/Campusfix-frontend-main/Campusfix-frontend-main/src/context/AppContext.jsx';
let s = fs.readFileSync(p, 'utf8');
const rep = (a,b)=>{ if(!s.includes(a)){console.error('MISS:'+a.slice(0,60)); process.exit(1);} s=s.replace(a,b); };

rep(`  const acceptSubmission = useCallback(
    (submissionId, { departmentId, assignee, note }) => {`,
`  const acceptSubmission = useCallback(
    async (submissionId, { departmentId, assignee, note }) => {
      if (apiMode) { try { await api.action(submissionId, 'accept', { departmentId, assignee, note }); await refreshFromApi(session?.collegeId); toast({ title: 'Submission accepted', description: \`Assigned to \${assignee}.\` }); return { ok: true } } catch(e){ return { ok:false, error:e.message } } }`);

rep(`    [currentUser, db.departments, db.submissions, managementUpdate],
  )

  const rejectSubmission = useCallback(
    (submissionId, reason) => {`,
`    [apiMode, currentUser, db.departments, db.submissions, managementUpdate, refreshFromApi, session?.collegeId, toast],
  )

  const rejectSubmission = useCallback(
    async (submissionId, reason) => {
      if (apiMode) { try { await api.action(submissionId, 'reject', { reason }); await refreshFromApi(session?.collegeId); toast({ title: 'Submission rejected', tone: 'info' }); return { ok: true } } catch(e){ return { ok:false, error:e.message } } }`);

rep(`    [db.submissions, managementUpdate],
  )

  const requestInfo = useCallback(
    (submissionId, message) => {`,
`    [apiMode, db.submissions, managementUpdate, refreshFromApi, session?.collegeId, toast],
  )

  const requestInfo = useCallback(
    async (submissionId, message) => {
      if (apiMode) { try { await api.action(submissionId, 'request-info', { message }); await refreshFromApi(session?.collegeId); toast({ title: 'Information requested' }); return { ok: true } } catch(e){ return { ok:false, error:e.message } } }`);

rep(`    [managementUpdate],
  )

  const assignSubmission = useCallback(
    (submissionId, { departmentId, assignee }) => {`,
`    [apiMode, managementUpdate, refreshFromApi, session?.collegeId, toast],
  )

  const assignSubmission = useCallback(
    async (submissionId, { departmentId, assignee }) => {
      if (apiMode) { try { await api.action(submissionId, 'assign', { departmentId, assignee }); await refreshFromApi(session?.collegeId); toast({ title: 'Assignment updated' }); return { ok: true } } catch(e){ return { ok:false, error:e.message } } }`);

rep(`    [db.departments, managementUpdate],
  )

  const startProgress = useCallback(
    (submissionId) => {`,
`    [apiMode, db.departments, managementUpdate, refreshFromApi, session?.collegeId, toast],
  )

  const startProgress = useCallback(
    async (submissionId) => {
      if (apiMode) { try { await api.action(submissionId, 'progress'); await refreshFromApi(session?.collegeId); toast({ title: 'Marked in progress' }); return { ok: true } } catch(e){ return { ok:false, error:e.message } } }`);

rep(`    [db.submissions, managementUpdate],
  )

  const resolveSubmission = useCallback(
    (submissionId, note) => {`,
`    [apiMode, db.submissions, managementUpdate, refreshFromApi, session?.collegeId, toast],
  )

  const resolveSubmission = useCallback(
    async (submissionId, note) => {
      if (apiMode) { try { await api.action(submissionId, 'resolve', { note }); await refreshFromApi(session?.collegeId); toast({ title: 'Marked as resolved' }); return { ok: true } } catch(e){ return { ok:false, error:e.message } } }`);

rep(`    [db.submissions, managementUpdate],
  )

  const closeSubmission = useCallback(
    (submissionId) => {`,
`    [apiMode, db.submissions, managementUpdate, refreshFromApi, session?.collegeId, toast],
  )

  const closeSubmission = useCallback(
    async (submissionId) => {
      if (apiMode) { try { await api.action(submissionId, 'close'); await refreshFromApi(session?.collegeId); toast({ title: 'Case closed' }); return { ok: true } } catch(e){ return { ok:false, error:e.message } } }`);

rep(`    [db.submissions, managementUpdate],
  )

  const userCloseSubmission = useCallback(
    (submissionId, { score, comment }) => {`,
`    [apiMode, db.submissions, managementUpdate, refreshFromApi, session?.collegeId, toast],
  )

  const userCloseSubmission = useCallback(
    async (submissionId, { score, comment }) => {
      if (apiMode) { try { await api.action(submissionId, 'close', { score, comment }); await refreshFromApi(session?.collegeId); toast({ title: 'Case closed' }); return { ok: true } } catch(e){ return { ok:false, error:e.message } } }`);

rep(`    [currentUser, db.submissions, toast],
  )

  const rateSubmission = useCallback(`,
`    [apiMode, currentUser, db.submissions, refreshFromApi, session?.collegeId, toast],
  )

  const rateSubmission = useCallback(`);

fs.writeFileSync(p, s);
console.log('ok');
