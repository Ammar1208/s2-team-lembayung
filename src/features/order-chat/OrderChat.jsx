// Feature: Order chat
// Owner: 2413979

import { useEffect, useId, useRef, useState } from 'react'
import { db } from '../../firebase.js'
import { useAuth } from '../../hooks/useAuth.js'
import { MAX_MESSAGE_LENGTH, sendMessage, watchMessages } from './messages.js'
import './order-chat.css'

const timeFormat = new Intl.DateTimeFormat('en-MY', { dateStyle: 'medium', timeStyle: 'short' })

function Conversation({ order, uid, recipient, children }) {
  const [thread, setThread] = useState(null)
  const [failed, setFailed] = useState(false)
  const [offline, setOffline] = useState(!navigator.onLine)
  const log = useRef(null)
  const { id, createdAt } = order

  useEffect(() => {
    const update = () => setOffline(!navigator.onLine)
    window.addEventListener('online', update)
    window.addEventListener('offline', update)
    const unsubscribe = watchMessages(db, id, createdAt, setThread, () => setFailed(true))
    return () => {
      unsubscribe()
      window.removeEventListener('online', update)
      window.removeEventListener('offline', update)
    }
  }, [id, createdAt])

  const lastId = thread?.messages.at(-1)?.id
  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight
  }, [lastId])

  if (failed) return <p className="field-error" role="alert">Chat unavailable. Close and reopen to retry.</p>
  if (!thread) return <p className="muted" role="status">Loading messages…</p>

  return (
    <>
      {(offline || thread.cached) && (
        <p className="pending-badge" role="status">
          {offline ? 'Offline.' : 'Connecting…'} Messages will sync when connected.
        </p>
      )}
      <div ref={log} className="chat-log" role="log" aria-label="Order messages" tabIndex={0}>
        {!thread.messages.length && (
          <p className="muted">{thread.cached ? 'No messages saved here yet.' : 'No messages yet. Ask about this order or pickup.'}</p>
        )}
        {thread.messages.map(({ id, senderUid, text, pending, createdAt }) => {
          const mine = senderUid === uid
          return (
            <div key={id} className={mine ? 'chat-bubble chat-mine' : 'chat-bubble'}>
              <strong>{mine ? 'You' : recipient}</strong>
              <p dir="auto">{text}</p>
              <small>{pending ? 'Pending' : timeFormat.format(createdAt.toDate())}</small>
            </div>
          )
        })}
      </div>
      {children}
    </>
  )
}

export default function OrderChat({ order }) {
  const { user } = useAuth()
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState('')
  const [sendError, setSendError] = useState(false)
  const input = useRef(null)
  const panelId = useId()
  const student = user?.uid === order.studentUid
  if (!user || (!student && user.uid !== order.vendorOwnerUid)) return null
  if (!order.vendorOwnerUid || !order.createdAt) {
    return <p className="muted">Order chat unavailable {order.vendorOwnerUid ? 'until the order syncs.' : 'for shops without a vendor account.'}</p>
  }
  const recipient = student ? order.vendorName || 'Vendor' : order.studentName || 'Student'

  function submit(event) {
    event.preventDefault()
    if (!draft.trim()) return
    setSendError(false)
    setDraft('')
    input.current.focus()
    // Firestore acknowledges writes only after reconnecting. Keep typing meanwhile.
    sendMessage(db, order, user.uid, draft).catch(() => {
      setDraft((current) => current || draft)
      setSendError(true)
    })
  }

  return (
    <div className="order-chat">
      <button type="button" className="chat-toggle" aria-expanded={open}
        aria-controls={panelId} onClick={() => setOpen(!open)}>
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor"
          strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">
          <path d="M5 3h14a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H9l-6 4V5a2 2 0 0 1 2-2Z" />
          <path d="M7 9h10M7 13h6" />
        </svg>
        {open ? 'Close chat' : 'Order chat'}
      </button>
      <section id={panelId} hidden={!open} aria-label={`Order chat with ${recipient}`}>
        <h3>Chat with {recipient}</h3>
        {open && (
          <Conversation order={order} uid={user.uid} recipient={recipient}>
            <form className="chat-compose" onSubmit={submit}>
              <input ref={input} aria-label="Message" placeholder="Type a message…" autoComplete="off"
                maxLength={MAX_MESSAGE_LENGTH} value={draft} onChange={(e) => setDraft(e.target.value)} />
              <button type="submit" className="btn btn-small" disabled={!draft.trim()}>Send</button>
            </form>
            {draft.length >= MAX_MESSAGE_LENGTH - 100 && (
              <small>{MAX_MESSAGE_LENGTH - draft.length} characters left</small>
            )}
          </Conversation>
        )}
      </section>
      {sendError && <p className="field-error" role="alert">Message not sent. Check your access and try again.</p>}
    </div>
  )
}
