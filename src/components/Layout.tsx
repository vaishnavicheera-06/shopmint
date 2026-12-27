import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import {
  BarChart3,
  BookOpen,
  LayoutDashboard,
  Menu,
  Receipt,
  ShoppingBag,
  Store,
  Users,
  X,
  type LucideIcon,
} from 'lucide-react'
import { useLanguage } from '../context/LanguageContext.tsx'
import { useStore } from '../context/StoreContext.tsx'
import type { MessageKey } from '../lib/i18n.ts'
import { ConfirmDialog } from './ConfirmDialog.tsx'
import { cn } from './ui.ts'

const links: { to: string; label: MessageKey; icon: LucideIcon; end?: boolean }[] = [
  { to: '/', label: 'navDashboard', icon: LayoutDashboard, end: true },
  { to: '/customers', label: 'navCustomers', icon: Users },
  { to: '/credit', label: 'navCredit', icon: BookOpen },
  { to: '/sales', label: 'navSales', icon: ShoppingBag },
  { to: '/expenses', label: 'navExpenses', icon: Receipt },
  { to: '/reports', label: 'navReports', icon: BarChart3 },
]

const titles: Record<string, MessageKey> = {
  '/': 'dashboardTitle',
  '/customers': 'customersTitle',
  '/credit': 'creditTitle',
  '/sales': 'salesTitle',
  '/expenses': 'expensesTitle',
  '/reports': 'reportsTitle',
}

export function Layout() {
  const { t, lang, setLang } = useLanguage()
  const { resetDemo } = useStore()
  const location = useLocation()
  const [open, setOpen] = useState(false)
  const [confirmReset, setConfirmReset] = useState(false)

  useEffect(() => {
    setOpen(false)
  }, [location.pathname])

  useEffect(() => {
    const key = titles[location.pathname] ?? 'appName'
    document.title = `ShopMint · ${t(key)}`
  }, [location.pathname, lang, t])

  return (
    <div className="min-h-screen bg-paper text-ink">
      {open ? (
        <button className="fixed inset-0 z-30 bg-navy-950/50 lg:hidden" aria-label={t('closeMenu')} onClick={() => setOpen(false)} />
      ) : null}
      <aside
        className={cn(
          'no-print fixed inset-y-0 left-0 z-40 flex w-72 flex-col bg-navy-900 text-white transition-transform duration-200',
          open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
        )}
      >
        <div className="flex items-center gap-3 px-5 py-6">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-mint-500 text-white">
            <Store size={22} />
          </span>
          <div>
            <p className="text-lg font-semibold tracking-tight">{t('appName')}</p>
            <p className="text-xs text-white/60">{t('tagline')}</p>
          </div>
        </div>
        <nav className="flex-1 space-y-1 px-3" aria-label={t('appName')}>
          {links.map((link) => {
            const Icon = link.icon
            return (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition',
                    isActive ? 'bg-white text-navy-900 shadow-sm' : 'text-white/75 hover:bg-white/10 hover:text-white',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon size={18} className={isActive ? 'text-mint-600' : 'text-white/70'} />
                    {t(link.label)}
                  </>
                )}
              </NavLink>
            )
          })}
        </nav>
        <div className="space-y-3 px-4 pb-5">
          <div>
            <p className="mb-2 text-xs font-medium tracking-wide text-white/50 uppercase">{t('language')}</p>
            <div className="grid grid-cols-2 gap-1 rounded-xl bg-white/10 p-1">
              <button
                type="button"
                aria-pressed={lang === 'en'}
                onClick={() => setLang('en')}
                className={cn(
                  'rounded-lg px-2 py-2 text-sm font-semibold',
                  lang === 'en' ? 'bg-white text-navy-900' : 'text-white/75 hover:text-white',
                )}
              >
                English
              </button>
              <button
                type="button"
                aria-pressed={lang === 'te'}
                onClick={() => setLang('te')}
                className={cn(
                  'rounded-lg px-2 py-2 text-sm font-semibold',
                  lang === 'te' ? 'bg-white text-navy-900' : 'text-white/75 hover:text-white',
                )}
              >
                తెలుగు
              </button>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="w-full rounded-xl px-3 py-2 text-left text-sm text-white/70 hover:bg-white/10 hover:text-white"
          >
            <span className="block font-medium">{t('resetDemo')}</span>
            <span className="block text-xs text-white/45">{t('resetDemoHint')}</span>
          </button>
          <p className="px-1 text-xs text-white/40">{t('savedLocally')}</p>
        </div>
      </aside>
      <div className="app-main lg:pl-72">
        <header className="no-print sticky top-0 z-20 flex items-center gap-3 border-b border-slate-200/80 bg-white/90 px-4 py-3 backdrop-blur lg:hidden">
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-navy-900"
            aria-label={open ? t('closeMenu') : t('openMenu')}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
          <span className="font-semibold text-navy-900">{t('appName')}</span>
        </header>
        <main className="mx-auto min-w-0 max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <Outlet />
        </main>
      </div>
      <ConfirmDialog
        open={confirmReset}
        title={t('resetDemo')}
        body={t('resetConfirm')}
        confirmLabel={t('yesReset')}
        cancelLabel={t('cancel')}
        onClose={() => setConfirmReset(false)}
        onConfirm={() => {
          resetDemo()
          setConfirmReset(false)
        }}
      />
    </div>
  )
}
