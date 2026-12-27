import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { translate, type Lang, type MessageKey } from '../lib/i18n.ts'

const LANG_KEY = 'shopmint.lang'

type LanguageValue = {
  lang: Lang
  setLang: (lang: Lang) => void
  t: (key: MessageKey) => string
}

const LanguageContext = createContext<LanguageValue | null>(null)

function readLang(): Lang {
  try {
    return localStorage.getItem(LANG_KEY) === 'te' ? 'te' : 'en'
  } catch {
    return 'en'
  }
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(readLang)

  useEffect(() => {
    document.documentElement.lang = lang
    try {
      localStorage.setItem(LANG_KEY, lang)
    } catch {
      // Language still applies for this visit if storage is blocked.
    }
  }, [lang])

  const value = useMemo<LanguageValue>(
    () => ({
      lang,
      setLang,
      t: (key) => translate(lang, key),
    }),
    [lang],
  )

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

export function useLanguage(): LanguageValue {
  const value = useContext(LanguageContext)
  if (!value) throw new Error('useLanguage must be used within LanguageProvider')
  return value
}
