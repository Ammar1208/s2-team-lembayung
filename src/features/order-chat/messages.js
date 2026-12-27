// Feature: Order chat
// Owner: 2413979

import { addDoc, collection, onSnapshot, query, serverTimestamp, where } from 'firebase/firestore'

export const MAX_MESSAGE_LENGTH = 1000

export function watchMessages(db, orderId, orderCreatedAt, onChange, onError) {
  const thread = query(
    collection(db, 'orders', orderId, 'messages'),
    where('orderCreatedAt', '==', orderCreatedAt),
  )
  return onSnapshot(thread, { includeMetadataChanges: true }, (snapshot) => {
    // Sort locally to avoid a composite index. Estimate timestamps until sent.
    const messages = snapshot.docs.map((doc) => ({
      ...doc.data({ serverTimestamps: 'estimate' }),
      id: doc.id,
      pending: doc.metadata.hasPendingWrites,
    }))
    messages.sort((a, b) => a.createdAt.toMillis() - b.createdAt.toMillis())
    onChange({ messages, cached: snapshot.metadata.fromCache })
  }, onError)
}

export async function sendMessage(db, order, senderUid, draft) {
  const text = draft.trim()
  if (!text || text.length > MAX_MESSAGE_LENGTH) throw new Error('Invalid message length')
  return addDoc(collection(db, 'orders', order.id, 'messages'), {
    senderUid,
    text,
    createdAt: serverTimestamp(),
    orderCreatedAt: order.createdAt,
  })
}
