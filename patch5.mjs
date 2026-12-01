import fs from 'fs';
const p='D:/Campusfix-frontend-main/Campusfix-frontend-main/src/pages/admin/SubmissionDetail.jsx';
let s=fs.readFileSync(p,'utf8');
const r=(a,b)=>{if(s.includes(a)){s=s.replace(a,b);console.log('ok')}else console.log('miss',a.slice(0,30))};
r('  const handleAccept = () => {','  const handleAccept = async () => {');
r('    acceptSubmission(submission.id, {','    await acceptSubmission(submission.id, {');
r('  const handleReject = () => {','  const handleReject = async () => {');
r('    rejectSubmission(submission.id, rejectReason.trim())','    await rejectSubmission(submission.id, rejectReason.trim())');
r('  const handleResolve = () => {','  const handleResolve = async () => {');
r('    resolveSubmission(submission.id, resolveNote.trim())','    await resolveSubmission(submission.id, resolveNote.trim())');
r('  const handleAssign = () => {','  const handleAssign = async () => {');
r('    assignSubmission(submission.id, { departmentId: assignDept, assignee })','    await assignSubmission(submission.id, { departmentId: assignDept, assignee })');
// requestInfo - find actual
r('  const handleRequestInfo = () => {','  const handleRequestInfo = async () => {');
r('    requestInfo(submission.id, infoMessage.trim())','    await requestInfo(submission.id, infoMessage.trim())');
fs.writeFileSync(p,s);
