import fs from 'fs';
const p='D:/Campusfix-frontend-main/Campusfix-frontend-main/src/components/submissions/MessageThread.jsx';
let s=fs.readFileSync(p,'utf8');
s=s.replace(
`  const handleSend = () => {
    const trimmed = text.trim()
    if (!trimmed) return
    const result = addMessage(submission.id, text, allowInternal && mode === 'internal')
    if (result.ok) setText('')
  }`,
`  const handleSend = async () => {
    const trimmed = text.trim()
    if (!trimmed) return
    const result = await addMessage(submission.id, text, allowInternal && mode === 'internal')
    if (result.ok) setText('')
  }`);
fs.writeFileSync(p,s); console.log('ok');
