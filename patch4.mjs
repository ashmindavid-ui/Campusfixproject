import fs from 'fs';
const p='D:/Campusfix-frontend-main/Campusfix-frontend-main/src/pages/admin/SubmissionDetail.jsx';
let s=fs.readFileSync(p,'utf8');
const reps=[
[`  const handleAccept = () => {\n    if (!assignee.trim()) return\n    acceptSubmission(submission.id, {`, `  const handleAccept = async () => {\n    if (!assignee.trim()) return\n    await acceptSubmission(submission.id, {`],
[`  const handleReject = () => {\n    if (rejectReason.trim().length < 12) return\n    rejectSubmission(submission.id, rejectReason.trim())`, `  const handleReject = async () => {\n    if (rejectReason.trim().length < 12) return\n    await rejectSubmission(submission.id, rejectReason.trim())`],
[`  const handleRequestInfo = () => {\n    if (infoMessage.trim().length < 8) return\n    requestInfo(submission.id, infoMessage.trim())`, `  const handleRequestInfo = async () => {\n    if (infoMessage.trim().length < 8) return\n    await requestInfo(submission.id, infoMessage.trim())`],
[`  const handleResolve = () => {\n    if (resolveNote.trim().length < 12) return\n    resolveSubmission(submission.id, resolveNote.trim())`, `  const handleResolve = async () => {\n    if (resolveNote.trim().length < 12) return\n    await resolveSubmission(submission.id, resolveNote.trim())`],
[`  const handleAssign = () => {\n    if (!assignee.trim()) return\n    assignSubmission(submission.id, { departmentId: assignDept, assignee })`, `  const handleAssign = async () => {\n    if (!assignee.trim()) return\n    await assignSubmission(submission.id, { departmentId: assignDept, assignee })`],
[`onClick={() => startProgress(submission.id)}`, `onClick={async () => { await startProgress(submission.id) }}`],
[`onClick={() => {\n                closeSubmission(submission.id)`, `onClick={async () => {\n                await closeSubmission(submission.id)`],
];
for(const [a,b] of reps){ if(!s.includes(a)){console.error('MISS',a.slice(0,40));} else s=s.replace(a,b); }
fs.writeFileSync(p,s); console.log('ok');
