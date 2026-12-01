import { useMemo, useState } from 'react'
import { Lock, MessageSquare, Send } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { cn, relativeTime } from '../../lib/utils'
import { Avatar } from '../ui/Avatar'
import { Button } from '../ui/Button'

export function MessageThread({
  submission,
  allowInternal = false,
  canReply = true,
  disabledMessage = 'This conversation is closed.',
}) {
  const { currentUser, addMessage } = useApp()
  const [mode, setMode] = useState('public')
  const [text, setText] = useState('')
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)

  const messages = useMemo(() => {
    const items = [...submission.messages].sort((a, b) => new Date(a.at) - new Date(b.at))
    return allowInternal ? items : items.filter((message) => !message.internal)
  }, [submission.messages, allowInternal])

  const handleSend = () => {
    if (text.trim().length < 2) {
      setError('Write a short message before sending.')
      return
    }
    setSending(true)
    const result = addMessage(submission.id, text, allowInternal && mode === 'internal')
    setSending(false)
    if (result.ok) {
      setText('')
      setError('')
    } else {
      setError(result.error || 'Could not send your message.')
    }
  }

  return (
    <section id="conversation" className="card overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
        <div>
          <h2 className="flex items-center gap-2 text-[14px] font-bold text-ink-900">
            <MessageSquare size={16} className="text-ink-400" />
            Conversation
            <span className="rounded-full bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-ink-500">
              {messages.filter((message) => !message.internal).length}
            </span>
          </h2>
          <p className="mt-0.5 text-[11.5px] text-ink-400">
            {allowInternal
              ? 'Public replies notify the submitter. Internal notes stay with your team.'
              : 'Messages here are visible to you and the campus team.'}
          </p>
        </div>
        {allowInternal ? (
          <div className="flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
            <button
              type="button"
              onClick={() => setMode('public')}
              className={cn(
                'rounded-md px-2.5 py-1.5 text-[11px] font-semibold transition',
                mode === 'public' ? 'bg-white text-ink-900 shadow-sm' : 'text-ink-500',
              )}
            >
              Public reply
            </button>
            <button
              type="button"
              onClick={() => setMode('internal')}
              className={cn(
                'inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-[11px] font-semibold transition',
                mode === 'internal' ? 'bg-white text-amber-700 shadow-sm' : 'text-ink-500',
              )}
            >
              <Lock size={11} />
              Internal note
            </button>
          </div>
        ) : null}
      </div>

      <div className="scrollbar-thin max-h-[430px] space-y-4 overflow-y-auto bg-slate-50/40 px-5 py-5">
        {messages.length ? (
          messages.map((message) => {
            const mine = message.authorId === currentUser?.id
            const displayName =
              submission.anonymous && !mine && allowInternal
                ? 'Anonymous submitter'
                : mine
                  ? 'You'
                  : message.authorName
            return (
              <div key={message.id} className={cn('flex gap-2.5', mine && 'flex-row-reverse')}>
                <Avatar
                  name={submission.anonymous && !mine && allowInternal ? 'Anonymous' : message.authorName}
                  size="sm"
                  className="mt-0.5"
                />
                <div className={cn('max-w-[82%] sm:max-w-[75%]', mine && 'text-right')}>
                  <div
                    className={cn(
                      'inline-block whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-left text-[12.5px] leading-relaxed',
                      message.internal
                        ? 'border border-amber-200 bg-amber-50 text-amber-900'
                        : mine
                          ? 'bg-brand-600 text-white'
                          : 'border border-slate-200 bg-white text-ink-700',
                    )}
                  >
                    {message.internal ? (
                      <span className="mb-1 flex items-center gap-1 text-[9.5px] font-bold uppercase tracking-wide text-amber-700">
                        <Lock size={10} />
                        Internal note
                      </span>
                    ) : null}
                    {message.message}
                  </div>
                  <p className="mt-1 px-1 text-[10px] text-ink-400">
                    {displayName} · {relativeTime(message.at)}
                  </p>
                </div>
              </div>
            )
          })
        ) : (
          <div className="py-8 text-center">
            <p className="text-[12.5px] font-medium text-ink-500">No messages yet</p>
            <p className="mt-0.5 text-[11.5px] text-ink-400">
              {allowInternal
                ? 'Reply to the submitter or leave a note for your team.'
                : 'The campus team will post updates here.'}
            </p>
          </div>
        )}
      </div>

      <div className="border-t border-slate-100 p-4 sm:p-5">
        {canReply ? (
          <>
            <textarea
              value={text}
              onChange={(event) => {
                setText(event.target.value)
                setError('')
              }}
              onKeyDown={(event) => {
                if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') handleSend()
              }}
              rows={3}
              placeholder={
                allowInternal && mode === 'internal'
                  ? 'Add a private note for the management team…'
                  : 'Write a reply…'
              }
              className={cn(
                'input-base resize-none',
                allowInternal && mode === 'internal' && 'border-amber-200 bg-amber-50/30 focus:border-amber-400 focus:ring-amber-500/10',
              )}
            />
            <div className="mt-2.5 flex items-center justify-between gap-3">
              <p className="text-[10.5px] text-ink-400">
                {error ? (
                  <span className="font-medium text-rose-600">{error}</span>
                ) : (
                  <>Ctrl + Enter to send</>
                )}
              </p>
              <Button
                size="sm"
                onClick={handleSend}
                loading={sending}
                icon={Send}
                variant={allowInternal && mode === 'internal' ? 'secondary' : 'primary'}
              >
                {allowInternal && mode === 'internal' ? 'Save note' : 'Send reply'}
              </Button>
            </div>
          </>
        ) : (
          <p className="flex items-center gap-2 text-[12px] text-ink-400">
            <Lock size={13} />
            {disabledMessage}
          </p>
        )}
      </div>
    </section>
  )
}
