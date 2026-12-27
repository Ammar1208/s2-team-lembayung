// Run against the local Firestore emulator only. No live project or keys required.
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { after, before, test } from 'node:test'
import { deleteApp, initializeApp } from 'firebase/app'
import {
  collection, connectFirestoreEmulator, deleteDoc, disableNetwork, doc, enableNetwork,
  getDocFromServer, getDocsFromServer, getFirestore, serverTimestamp, setDoc, setLogLevel,
  updateDoc,
} from 'firebase/firestore'
import { sendMessage, watchMessages } from '../src/features/order-chat/messages.js'

const projectId = 'demo-campuseats'
const run = randomUUID()
const apps = []
setLogLevel('silent')

function client(uid) {
  const app = initializeApp({ projectId }, uid || 'guest')
  apps.push(app)
  const db = getFirestore(app)
  connectFirestoreEmulator(db, '127.0.0.1', 8080, uid ? { mockUserToken: { sub: uid } } : {})
  return db
}

const student = client('student')
const vendor = client('vendor')
const outsider = client('outsider')
const admin = client('admin')
const guest = client()
const denied = (action) => assert.rejects(action, { code: 'permission-denied' })
const orderRef = (db) => doc(db, 'orders', run)
const messageRef = (db, id) => doc(orderRef(db), 'messages', id)
const orderData = {
  studentUid: 'student', vendorOwnerUid: 'vendor', vendorId: run,
  status: 'Received', createdAt: serverTimestamp(),
}
let order

async function seed(path, fields) {
  const res = await fetch(`http://127.0.0.1:8080/v1/projects/${projectId}/databases/(default)/documents/${path}`, {
    method: 'PATCH', headers: { Authorization: 'Bearer owner', 'Content-Type': 'application/json' },
    body: JSON.stringify({ fields }),
  })
  assert.ok(res.ok, await res.text())
}

before(async () => {
  await seed('users/admin', { role: { stringValue: 'admin' } })
  await seed('vendors/' + run, { ownerUid: { stringValue: 'vendor' } })
  await setDoc(orderRef(student), orderData)
  order = { id: run, ...(await getDocFromServer(orderRef(student))).data() }
})
after(() => Promise.all(apps.map(app => deleteApp(app))))

function waitForMessages(db, matches) {
  return new Promise((resolve, reject) => {
    const stop = watchMessages(db, run, order.createdAt, ({ messages }) => {
      if (matches(messages)) {
        stop()
        resolve(messages)
      }
    }, reject)
  })
}

test('student and vendor can exchange messages and only they can read them', async () => {
  const sent = await sendMessage(student, order, 'student', '  Ready?  ')
  await waitForMessages(vendor, messages => messages.some(m => m.text === 'Ready?'))
  await sendMessage(vendor, order, 'vendor', 'Yes')
  const messages = await waitForMessages(student, list => list.length === 2)
  assert.deepEqual(messages.map(m => m.text), ['Ready?', 'Yes'])
  for (const db of [guest, outsider, admin]) {
    await denied(getDocFromServer(messageRef(db, sent.id)))
    await denied(waitForMessages(db, () => true))
    await denied(sendMessage(db, order, db.app.name, 'Hi'))
  }
  await denied(updateDoc(sent, { text: 'Edit' }))
  await denied(deleteDoc(sent))
})

test('invalid messages, forged senders, stale orders and unfiltered queries are rejected', async () => {
  const valid = { text: 'Hi', senderUid: 'student', createdAt: serverTimestamp(), orderCreatedAt: order.createdAt }
  for (const changes of [
    { senderUid: 'vendor' }, { text: ' \n\t' }, { text: 'a'.repeat(1001) },
    { text: 12 }, { createdAt: new Date(0) }, { orderCreatedAt: new Date(0) }, { extra: true },
  ]) {
    await denied(setDoc(messageRef(student, randomUUID()), { ...valid, ...changes }))
  }
  await denied(getDocsFromServer(collection(orderRef(student), 'messages')))
  await denied(sendMessage(student, { ...order, id: randomUUID() }, 'student', 'No parent'))
})

test('participants cannot be reassigned and normal order actions still work', async () => {
  await denied(setDoc(doc(student, 'orders', randomUUID()), { ...orderData, vendorOwnerUid: 'outsider' }))
  await denied(updateDoc(orderRef(student), { vendorOwnerUid: 'outsider' }))
  await denied(updateDoc(orderRef(vendor), { studentUid: 'outsider' }))
  await denied(updateDoc(orderRef(admin), { createdAt: serverTimestamp() }))
  await updateDoc(orderRef(student), { pickupTime: '12:30' })
  await updateDoc(orderRef(vendor), { status: 'Preparing' })
})

test('offline writes appear pending and sync just once after reconnecting', async () => {
  await disableNetwork(student)
  const sent = sendMessage(student, order, 'student', 'On my way')
  try {
    await waitForMessages(student, list => list.some(m => m.text === 'On my way' && m.pending))
  } finally {
    await enableNetwork(student)
  }
  await sent
  const messages = await waitForMessages(vendor, list => list.some(m => m.text === 'On my way'))
  assert.equal(messages.filter(m => m.text === 'On my way').length, 1)
})

test('reusing a cancelled order ID cannot expose its old chat', async () => {
  const id = randomUUID()
  const ref = doc(student, 'orders', id)
  await setDoc(ref, orderData)
  const old = { id, ...(await getDocFromServer(ref)).data() }
  const message = await sendMessage(student, old, 'student', 'Private')
  await deleteDoc(ref)
  await denied(getDocFromServer(message))
  await setDoc(doc(outsider, 'orders', id), { ...orderData, studentUid: 'outsider' })
  await denied(getDocFromServer(doc(outsider, message.path)))
})

test('a different order at the same shop has its own conversation', async () => {
  const id = randomUUID()
  const ref = doc(outsider, 'orders', id)
  await setDoc(ref, { ...orderData, studentUid: 'outsider' })
  const other = { id, ...(await getDocFromServer(ref)).data() }
  const message = await sendMessage(outsider, other, 'outsider', 'Other order')
  await denied(getDocFromServer(doc(student, message.path)))
  await denied(sendMessage(student, other, 'student', 'Wrong order'))
  assert.equal((await getDocFromServer(doc(vendor, message.path))).data().text, 'Other order')
})

test('ownerless demo shops still accept orders but have no chat', async () => {
  const id = randomUUID()
  await seed('vendors/' + id, { ownerUid: { nullValue: null } })
  const ref = doc(student, 'orders', id)
  await setDoc(ref, { ...orderData, vendorId: id, vendorOwnerUid: null })
  const unassigned = { id, ...(await getDocFromServer(ref)).data() }
  await denied(sendMessage(student, unassigned, 'student', 'No vendor'))
})
