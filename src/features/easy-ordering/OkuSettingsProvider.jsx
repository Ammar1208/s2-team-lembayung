import { createContext, useContext, useEffect, useState } from 'react'
import { doc, getDoc, setDoc } from 'firebase/firestore'
import { db } from '../../firebase.js'
import { AuthContext } from '../../context/auth-context.js'

const STORAGE_KEY = 'campuseats-oku-settings'
const DEFAULT_SETTINGS = { largeText: false, highContrast: false }

const OkuSettingsContext = createContext(null)

function readLocalSettings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } : DEFAULT_SETTINGS
  } catch {
    return DEFAULT_SETTINGS
  }
}

export function OkuSettingsProvider({ children }) {
  const { user } = useContext(AuthContext)
  const [settings, setSettings] = useState(readLocalSettings)
  const [syncStatus, setSyncStatus] = useState('idle') // 'idle' | 'saved' | 'offline'

  // Apply accessibility classes to <html> whenever settings change
  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('oku-large-text', settings.largeText)
    root.classList.toggle('oku-high-contrast', settings.highContrast)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings))
  }, [settings])

  // Load saved settings from Firestore when the user signs in
  useEffect(() => {
    if (!user) return
    let cancelled = false

    async function loadFromFirestore() {
      try {
        const ref = doc(db, 'users', user.uid, 'settings', 'oku')
        const snap = await getDoc(ref)
        if (!cancelled && snap.exists()) {
          setSettings({ ...DEFAULT_SETTINGS, ...snap.data() })
        }
      } catch {
        // Offline or network error: keep localStorage settings
      }
    }

    loadFromFirestore()
    return () => {
      cancelled = true
    }
  }, [user])

  async function updateSetting(key, value) {
    const next = { ...settings, [key]: value }
    setSettings(next)

    if (!user) return

    if (!navigator.onLine) {
      setSyncStatus('offline')
      return
    }

    try {
      const ref = doc(db, 'users', user.uid, 'settings', 'oku')
      await setDoc(ref, next, { merge: true })
      setSyncStatus('saved')
    } catch {
      setSyncStatus('offline')
    }
  }

  return (
    <OkuSettingsContext.Provider value={{ settings, updateSetting, syncStatus }}>
      {children}
    </OkuSettingsContext.Provider>
  )
}

export function useOkuSettings() {
  const ctx = useContext(OkuSettingsContext)
  if (!ctx) throw new Error('useOkuSettings must be used inside OkuSettingsProvider')
  return ctx
}