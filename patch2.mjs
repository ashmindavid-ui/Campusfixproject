import fs from 'fs';
function patch(p, pairs){ let s=fs.readFileSync(p,'utf8'); for(const [a,b] of pairs){ if(!s.includes(a)){console.error('MISS',p,a.slice(0,40)); process.exit(1);} s=s.replace(a,b);} fs.writeFileSync(p,s); console.log('ok',p); }
const base='D:/Campusfix-frontend-main/Campusfix-frontend-main/src';
patch(base+'/pages/user/forms/ComplaintForm.jsx', [
  ['  const handleSubmit = (event) => {\n    event.preventDefault()\n    if (!validate()) {\n      window.scrollTo({ top: 0, behavior: \'smooth\' })\n      return\n    }\n    setSubmitting(true)\n    const result = createSubmission({',
   '  const handleSubmit = async (event) => {\n    event.preventDefault()\n    if (!validate()) {\n      window.scrollTo({ top: 0, behavior: \'smooth\' })\n      return\n    }\n    setSubmitting(true)\n    const result = await createSubmission({']
]);
patch(base+'/pages/user/forms/FeedbackForm.jsx', [
  ['  const handleSubmit = (event) => {\n    event.preventDefault()\n    if (!validate()) {\n      window.scrollTo({ top: 0, behavior: \'smooth\' })\n      return\n    }\n    setSubmitting(true)\n    const result = createSubmission({',
   '  const handleSubmit = async (event) => {\n    event.preventDefault()\n    if (!validate()) {\n      window.scrollTo({ top: 0, behavior: \'smooth\' })\n      return\n    }\n    setSubmitting(true)\n    const result = await createSubmission({']
]);
patch(base+'/pages/user/forms/SuggestionForm.jsx', [
  ['  const handleSubmit = (event) => {\n    event.preventDefault()\n    if (!validate()) {\n      window.scrollTo({ top: 0, behavior: \'smooth\' })\n      return\n    }\n    setSubmitting(true)\n    const result = createSubmission({',
   '  const handleSubmit = async (event) => {\n    event.preventDefault()\n    if (!validate()) {\n      window.scrollTo({ top: 0, behavior: \'smooth\' })\n      return\n    }\n    setSubmitting(true)\n    const result = await createSubmission({']
]);
patch(base+'/components/submissions/MessageThread.jsx', [
  ['  const handleSend = (event) => {\n    event.preventDefault()\n    const result = addMessage(submission.id, text, allowInternal && mode === \'internal\')',
   '  const handleSend = async (event) => {\n    event.preventDefault()\n    const result = await addMessage(submission.id, text, allowInternal && mode === \'internal\')']
]);
patch(base+'/pages/user/SubmissionDetail.jsx', [
  ['  const handleClose = () => {\n    userCloseSubmission(submission.id, { score: rating, comment: comment.trim() })\n    setCloseOpen(false)\n    setComment(\'\')\n  }',
   '  const handleClose = async () => {\n    await userCloseSubmission(submission.id, { score: rating, comment: comment.trim() })\n    setCloseOpen(false)\n    setComment(\'\')\n  }']
]);
