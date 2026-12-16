'use client';

/**
 * The signed-in workspace shell for the Admin, Space Partner and Organization (HR) portals:
 * a sticky sidebar on the logical start edge (right in Arabic, left in English) with grouped navigation,
 * active pills and badge counters, a slim top utility bar for context and account actions, and a mobile drawer.
 * Public pages and the individual member experience keep the top Navbar instead.
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  LayoutDashboard,
  BarChart3,
  Building2,
  Users,
  CalendarDays,
  Clock,
  Layers,
  Repeat,
  CreditCard,
  Banknote,
  Sparkles,
  LifeBuoy,
  Settings,
  Search,
  Ticket,
  ListChecks,
  UserCircle2,
  Menu,
  X,
  ChevronDown,
  LogOut,
  HelpCircle,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Store,
  Gift,
  type LucideIcon,
} from 'lucide-react';
import { useI18n, type TranslationKey } from '@/i18n';
import { useApp } from '@/app/store';
import type { Screen } from '@/types';
import { listCompanyJoinRequestsApi } from '@/services/api';
import Logo from './Logo';
import Footer from './Footer';
import { ChromeContext } from './Chrome';
import { NotificationButton, CartButton, WalletButton, LoyaltyButton } from './Navbar';
import UserAvatar from '@/components/ui/UserAvatar';
import SharedWalletModal from '@/components/wallet/SharedWalletModal';
import WalletModal from '@/components/wallet/WalletModal';

const cx = (...parts: Array<string | false | null | undefined>) => parts.filter(Boolean).join(' ');

export type PortalRole = 'admin' | 'provider' | 'organization' | 'individual';
type NavItem = {
  screen: Screen;
  label: TranslationKey;
  icon: LucideIcon;
  also?: Screen[];
  badge?: 'partners' | 'tickets' | 'joinRequests';
  /** Company employees never buy passes: their access comes from the company's plan (same rule as the Navbar). */
  hideForEmployees?: boolean;
};
type NavGroup = { label: TranslationKey; items: NavItem[] };

const NAV: Record<PortalRole, NavGroup[]> = {
  admin: [
    {
      label: 'shell.groups.overview',
      items: [
        { screen: 'admin-dashboard', label: 'nav.dashboard', icon: LayoutDashboard },
        { screen: 'admin-reports', label: 'nav.reports', icon: BarChart3 },
      ],
    },
    {
      label: 'shell.groups.marketplace',
      items: [
        { screen: 'admin-spaces', label: 'nav.spaces', icon: Building2 },
        { screen: 'admin-users', label: 'nav.users', icon: Users, badge: 'partners' },
        { screen: 'admin-bookings', label: 'nav.bookings', icon: CalendarDays },
        { screen: 'admin-hourly-bookings', label: 'shell.items.hourlyBookings', icon: Clock },
      ],
    },
    {
      label: 'shell.groups.revenue',
      items: [
        { screen: 'admin-plans', label: 'shell.items.plans', icon: Layers },
        { screen: 'admin-subscriptions', label: 'shell.items.subscriptions', icon: Repeat },
        { screen: 'admin-payments', label: 'shell.items.payments', icon: CreditCard },
        { screen: 'admin-payouts', label: 'shell.items.payouts', icon: Banknote },
      ],
    },
    {
      label: 'shell.groups.engagement',
      items: [
        { screen: 'admin-loyalty-proposals', label: 'nav.loyaltyProposals', icon: Sparkles },
        { screen: 'admin-support', label: 'shell.items.support', icon: LifeBuoy, badge: 'tickets' },
        { screen: 'admin-settings', label: 'shell.items.settings', icon: Settings },
      ],
    },
  ],
  provider: [
    {
      label: 'shell.groups.overview',
      items: [{ screen: 'provider-dashboard', label: 'nav.dashboard', icon: LayoutDashboard }],
    },
    {
      label: 'shell.groups.venues',
      items: [
        { screen: 'provider-spaces', label: 'nav.mySpaces', icon: Building2 },
        { screen: 'provider-bookings', label: 'nav.bookings', icon: CalendarDays },
        { screen: 'provider-loyalty-proposals', label: 'nav.loyaltyProposals', icon: Sparkles },
      ],
    },
    {
      label: 'shell.groups.account',
      items: [
        { screen: 'provider-profile', label: 'shell.items.profile', icon: UserCircle2, also: ['provider-settings'] },
        { screen: 'my-tickets', label: 'nav.myTickets', icon: Ticket },
      ],
    },
  ],
  individual: [
    {
      label: 'shell.groups.overview',
      items: [{ screen: 'ind-dashboard', label: 'nav.dashboard', icon: LayoutDashboard }],
    },
    {
      label: 'shell.groups.workspaces',
      items: [
        { screen: 'browse', label: 'nav.browseSpaces', icon: Search, also: ['space-details', 'booking-flow', 'booking-confirm'] },
        { screen: 'my-bookings', label: 'shell.items.myBookings', icon: CalendarDays, also: ['booking-details'] },
        { screen: 'pricing', label: 'shell.items.passes', icon: Layers, hideForEmployees: true },
        { screen: 'waitlist', label: 'nav.priorityWaitlist', icon: ListChecks },
      ],
    },
    {
      label: 'shell.groups.rewards',
      items: [{ screen: 'loyalty', label: 'nav.loyaltyHub', icon: Gift }],
    },
    {
      label: 'shell.groups.account',
      items: [
        { screen: 'ind-profile', label: 'shell.items.myProfile', icon: UserCircle2, also: ['ind-settings'] },
        { screen: 'my-tickets', label: 'nav.myTickets', icon: Ticket },
      ],
    },
  ],
  organization: [
    {
      label: 'shell.groups.overview',
      items: [{ screen: 'org-dashboard', label: 'nav.dashboard', icon: LayoutDashboard }],
    },
    {
      label: 'shell.groups.workspace',
      items: [
        { screen: 'browse', label: 'nav.browseSpaces', icon: Search, also: ['space-details', 'team-booking'] },
        { screen: 'team-bookings', label: 'nav.bookings', icon: CalendarDays, also: ['company-bookings'] },
        { screen: 'pricing', label: 'nav.passes', icon: Layers },
        { screen: 'waitlist', label: 'nav.waitlist', icon: ListChecks },
      ],
    },
    {
      label: 'shell.groups.people',
      items: [{ screen: 'company-team', label: 'nav.team', icon: Users, badge: 'joinRequests' }],
    },
    {
      label: 'shell.groups.account',
      items: [
        { screen: 'org-profile', label: 'shell.items.companyProfile', icon: Building2, also: ['org-settings'] },
        { screen: 'my-tickets', label: 'nav.myTickets', icon: Ticket },
      ],
    },
  ],
};

/** Labels for screens reached from inside the portal that are not sidebar entries. */
const EXTRA_TITLES: Partial<Record<Screen, TranslationKey>> = {
  browse: 'nav.browseSpaces',
  'space-details': 'nav.browseSpaces',
  'booking-flow': 'nav.browseSpaces',
  contact: 'nav.contactUs',
  notifications: 'nav.notifications',
  'my-tickets': 'nav.myTickets',
  loyalty: 'nav.loyaltyHub',
  waitlist: 'nav.waitlist',
  pricing: 'nav.pricingPlans',
  'privacy-policy': 'footer.privacy',
  'terms-of-service': 'footer.terms',
  legal: 'footer.terms',
};

const COLLAPSE_KEY = 'cp_sidebar_collapsed';

/** The role's navigation, without entries this account may not use. */
function useNavGroups(role: PortalRole): NavGroup[] {
  const { currentUser } = useApp();
  const isEmployee = Boolean(currentUser?.companyId);
  return useMemo(
    () => NAV[role].map((g) => ({ ...g, items: g.items.filter((i) => !(i.hideForEmployees && isEmployee)) })).filter((g) => g.items.length > 0),
    [role, isEmployee],
  );
}

/** The account's role label, matching the Navbar (employees see their company). */
function useRoleLabel(role: PortalRole) {
  const { t } = useI18n();
  const { currentUser, companyData } = useApp();
  if (role === 'admin') return t('nav.roleAdmin');
  if (role === 'organization') return t('nav.roleOrg');
  if (role === 'provider') return t('nav.roleProvider');
  if (currentUser?.companyId) {
    const company = companyData?.id === currentUser.companyId ? companyData?.companyName : currentUser.orgName;
    if (company) return t('nav.roleEmployee', { company });
  }
  return t('nav.roleIndividual');
}

const PROFILE_SCREEN: Record<PortalRole, Screen> = {
  admin: 'admin-settings',
  organization: 'org-profile',
  provider: 'provider-profile',
  individual: 'ind-profile',
};

function usePortalBadges(role: PortalRole) {
  const { partners, fetchPartners, supportTickets, currentUser } = useApp();
  const [joinRequests, setJoinRequests] = useState(0);
  const userId = currentUser?.id;

  useEffect(() => {
    if (role === 'admin') {
      fetchPartners().catch(() => {});
    }
    // Load once per portal session; the pages refresh their own data
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [role]);

  useEffect(() => {
    if (role !== 'organization' || !userId) return;
    let cancelled = false;
    listCompanyJoinRequestsApi()
      .then((res) => {
        if (!cancelled && res.success && Array.isArray(res.data)) setJoinRequests(res.data.length);
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [role, userId]);

  return {
    partners: partners.filter((p) => p.status === 'PENDING_APPROVAL').length,
    tickets: (supportTickets || []).filter((t) => t.status === 'open').length,
    joinRequests,
  };
}

function SidebarNav({
  role,
  collapsed,
  onNavigate,
  badges,
}: {
  role: PortalRole;
  collapsed: boolean;
  onNavigate?: () => void;
  badges: Record<'partners' | 'tickets' | 'joinRequests', number>;
}) {
  const { t } = useI18n();
  const { nav, navigate } = useApp();
  const groups = useNavGroups(role);
  return (
    <nav aria-label={t('shell.portalNav')} className="flex-1 space-y-6 overflow-y-auto px-3 py-5 [scrollbar-width:thin]">
      {groups.map((group) => (
        <div key={group.label}>
          {collapsed ? (
            <div className="mx-auto mb-2 h-px w-6 bg-white/10" aria-hidden="true" />
          ) : (
            <div className="mb-2 px-3 text-[11px] font-semibold text-white/45">{t(group.label)}</div>
          )}
          <ul className="space-y-0.5">
            {group.items.map((item) => {
              const active = nav.screen === item.screen || Boolean(item.also?.includes(nav.screen));
              const count = item.badge ? badges[item.badge] : 0;
              const Icon = item.icon;
              return (
                <li key={item.screen}>
                  <button
                    type="button"
                    onClick={() => {
                      navigate(item.screen);
                      onNavigate?.();
                    }}
                    aria-current={active ? 'page' : undefined}
                    title={collapsed ? t(item.label) : undefined}
                    className={cx(
                      'group relative flex w-full items-center gap-3 rounded-xl text-start text-sm font-medium transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-eucalyptus/70',
                      collapsed ? 'h-11 justify-center px-0' : 'px-3 py-2.5',
                      active ? 'bg-eucalyptus/[0.18] text-white shadow-[inset_0_0_0_1px_rgba(48,156,143,0.35)]' : 'text-white/70 hover:bg-white/[0.06] hover:text-white',
                    )}
                  >
                    {active && <span aria-hidden="true" className="absolute inset-y-2 start-0 w-[3px] rounded-full bg-eucalyptus" />}
                    <Icon size={18} className={cx('shrink-0', active ? 'text-[#6FD3C6]' : 'text-white/55 group-hover:text-white/85')} aria-hidden="true" />
                    {!collapsed && <span className="min-w-0 flex-1 truncate">{t(item.label)}</span>}
                    {count > 0 && (
                      <span
                        className={cx(
                          'inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-gold px-1.5 text-[10px] font-bold text-soot tabular-nums',
                          collapsed && 'absolute top-1 end-1 h-4 min-w-4 px-1 text-[9px]',
                        )}
                        aria-label={t('shell.pending', { count })}
                      >
                        {count > 99 ? '99+' : count}
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

function SidebarBrand({ collapsed, role }: { collapsed: boolean; role: PortalRole }) {
  const { t } = useI18n();
  const { navigate } = useApp();
  return (
    <div className={cx('flex h-16 shrink-0 items-center border-b border-white/[0.08]', collapsed ? 'justify-center px-2' : 'gap-3 px-5')}>
      <button
        type="button"
        onClick={() => navigate('landing')}
        className="flex min-w-0 items-center gap-3 rounded-xl text-start focus:outline-none focus-visible:ring-2 focus-visible:ring-eucalyptus/70"
        title={t('nav.goHome')}
        aria-label={t('nav.homeAria')}
      >
        <span className="inline-flex shrink-0 items-center justify-center rounded-xl bg-white p-1 shadow-sm">
          <Logo className="!h-7 sm:!h-7" />
        </span>
        {!collapsed && (
          <span className="min-w-0">
            <span className="block truncate text-base font-semibold text-white">{t('common.appName')}</span>
            <span className="block truncate text-[11px] font-medium text-[#8FD9CF]">{t(`shell.portal.${role}` as TranslationKey)}</span>
          </span>
        )}
      </button>
    </div>
  );
}

function AccountMenu({ role }: { role: PortalRole }) {
  const { t } = useI18n();
  const { currentUser, navigate, logout } = useApp();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const roleLabel = useRoleLabel(role);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', esc);
    };
  }, [open]);

  if (!currentUser) return null;
  const profileScreen = PROFILE_SCREEN[role];
  const go = (s: Screen) => {
    navigate(s);
    setOpen(false);
  };
  const itemClass = 'flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-start text-xs font-semibold text-soot transition-colors hover:bg-plaster focus:outline-none focus-visible:bg-plaster';

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={t('nav.profileMenu')}
        aria-expanded={open}
        className="flex items-center gap-2 rounded-full border border-soot/10 bg-white p-1 pe-2 transition-colors hover:border-eucalyptus/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)]"
      >
        <UserAvatar src={currentUser.avatar} name={currentUser.name} size="sm" className="shrink-0" />
        <span className="hidden max-w-[9rem] text-start xl:block">
          <span className="block truncate text-xs font-semibold leading-tight text-soot">{currentUser.name}</span>
          <span className="block truncate text-[10px] font-medium text-moss">{roleLabel}</span>
        </span>
        <ChevronDown size={14} className={cx('text-moss transition-transform', open && 'rotate-180')} aria-hidden="true" />
      </button>
      {open && (
        <div className="absolute end-0 z-[60] mt-2 w-64 rounded-2xl border border-soot/10 bg-white p-2 shadow-2xl">
          <div className="mb-1 border-b border-soot/[0.06] px-3 pb-3 pt-2">
            <div className="truncate text-sm font-semibold text-soot">{currentUser.name}</div>
            <div className="mt-0.5 truncate text-xs text-moss" dir="ltr">{currentUser.email}</div>
            <span className="mt-2 inline-flex rounded-full bg-accent-soft px-2.5 py-0.5 text-[11px] font-semibold text-eucalyptus-dark">{roleLabel}</span>
          </div>
          <button type="button" className={itemClass} onClick={() => go(profileScreen)}>
            <UserCircle2 size={15} className="text-moss" aria-hidden="true" />
            <span>{t('nav.myProfileAccount')}</span>
          </button>
          {role === 'individual' && (
            <button type="button" className={itemClass} onClick={() => go('my-tickets')}>
              <Ticket size={15} className="text-moss" aria-hidden="true" />
              <span>{t('nav.myTickets')}</span>
            </button>
          )}
          <button type="button" className={itemClass} onClick={() => go(role === 'admin' ? 'admin-support' : 'contact')}>
            <HelpCircle size={15} className="text-moss" aria-hidden="true" />
            <span>{t('nav.helpSupport')}</span>
          </button>
          <div className="mt-1 border-t border-soot/[0.06] pt-1">
            <button
              type="button"
              className={cx(itemClass, '!text-red-600 hover:!bg-red-50')}
              onClick={() => {
                setOpen(false);
                logout();
              }}
            >
              <LogOut size={15} aria-hidden="true" />
              <span>{t('nav.signOut')}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function PortalShell({ role, children }: { role: PortalRole; children: React.ReactNode }) {
  const { t } = useI18n();
  const { nav, navigate } = useApp();
  const [collapsed, setCollapsed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [walletOpen, setWalletOpen] = useState(false);
  const badges = usePortalBadges(role);
  const groups = useNavGroups(role);

  useEffect(() => {
    try {
      setCollapsed(localStorage.getItem(COLLAPSE_KEY) === '1');
    } catch {
      /* storage unavailable */
    }
  }, []);

  const toggleCollapsed = () => {
    setCollapsed((c) => {
      try {
        localStorage.setItem(COLLAPSE_KEY, c ? '0' : '1');
      } catch {
        /* storage unavailable */
      }
      return !c;
    });
  };

  // The drawer closes on Escape and never leaves the page scroll locked
  useEffect(() => {
    if (!drawerOpen) return;
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setDrawerOpen(false);
    document.addEventListener('keydown', esc);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', esc);
      document.body.style.overflow = prev;
    };
  }, [drawerOpen]);

  // Section context for the top bar: the group and item of the current screen
  const context = useMemo(() => {
    for (const g of groups) {
      const item = g.items.find((i) => i.screen === nav.screen || i.also?.includes(nav.screen));
      if (item) return { group: t(g.label), title: t(item.label) };
    }
    const extra = EXTRA_TITLES[nav.screen];
    return { group: t(`shell.portal.${role}` as TranslationKey), title: extra ? t(extra) : t('common.appName') };
  }, [nav.screen, role, t, groups]);

  const quickAction =
    role === 'individual'
      ? { label: t('dash.bookSpace'), icon: Search, onClick: () => navigate('browse') }
      : role === 'provider'
      ? { label: t('shell.addSpace'), icon: Plus, onClick: () => navigate('provider-spaces', { add: true }) }
      : role === 'organization'
        ? { label: t('shell.bookForTeam'), icon: Search, onClick: () => navigate('browse') }
        : { label: t('shell.viewMarketplace'), icon: Store, onClick: () => navigate('browse') };
  const QuickIcon = quickAction.icon;

  return (
    <ChromeContext.Provider value={true}>
      <div className="min-h-screen bg-plaster">
        {/* Desktop sidebar, on the logical start edge */}
        <aside
          className={cx(
            'fixed inset-y-0 start-0 z-40 hidden flex-col bg-soot text-white transition-[width] duration-200 lg:flex',
            collapsed ? 'w-[76px]' : 'w-64',
          )}
        >
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_60%_at_0%_100%,rgba(13,109,105,0.35),transparent_60%)]" />
          <div className="relative flex min-h-0 flex-1 flex-col">
            <SidebarBrand collapsed={collapsed} role={role} />
            <SidebarNav role={role} collapsed={collapsed} badges={badges} />
            {/* Bottom padding in RTL keeps the floating language button (bottom-right) clear of the sidebar controls */}
            <div className="shrink-0 border-t border-white/[0.08] p-3 rtl:pb-20">
              <button
                type="button"
                onClick={toggleCollapsed}
                aria-label={collapsed ? t('shell.expand') : t('shell.collapse')}
                title={collapsed ? t('shell.expand') : t('shell.collapse')}
                className={cx(
                  'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-medium text-white/60 transition-colors hover:bg-white/[0.06] hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-eucalyptus/70',
                  collapsed && 'justify-center px-0',
                )}
              >
                {collapsed ? <PanelLeftOpen size={17} className="rtl:-scale-x-100" aria-hidden="true" /> : <PanelLeftClose size={17} className="rtl:-scale-x-100" aria-hidden="true" />}
                {!collapsed && <span>{t('shell.collapse')}</span>}
              </button>
            </div>
          </div>
        </aside>

        {/* Mobile drawer */}
        {drawerOpen && (
          <div className="fixed inset-0 z-[70] lg:hidden" role="dialog" aria-modal="true" aria-label={t('shell.portalNav')}>
            <button type="button" aria-label={t('shell.closeMenu')} className="absolute inset-0 bg-soot/50 backdrop-blur-[2px]" onClick={() => setDrawerOpen(false)} />
            <div className="absolute inset-y-0 start-0 flex w-72 max-w-[85vw] flex-col bg-soot text-white shadow-2xl animate-[reveal_0.2s_ease-out_both]">
              <div className="relative">
                <SidebarBrand collapsed={false} role={role} />
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label={t('shell.closeMenu')}
                  className="absolute end-3 top-1/2 -translate-y-1/2 rounded-lg p-2 text-white/70 hover:bg-white/10 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-eucalyptus/70"
                >
                  <X size={18} aria-hidden="true" />
                </button>
              </div>
              <SidebarNav role={role} collapsed={false} badges={badges} onNavigate={() => setDrawerOpen(false)} />
            </div>
          </div>
        )}

        {/* Workspace column */}
        <div className={cx('flex min-h-screen min-w-0 flex-col transition-[padding] duration-200', collapsed ? 'lg:ps-[76px]' : 'lg:ps-64')}>
          <header className="sticky top-0 z-30 border-b border-soot/[0.08] bg-white/90 backdrop-blur-md">
            <div className="mx-auto flex h-16 max-w-[1400px] items-center gap-3 px-4 sm:px-6 lg:px-8">
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                aria-label={t('nav.toggleMenu')}
                className="-ms-1 rounded-xl p-2 text-soot hover:bg-plaster-dark/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)] lg:hidden"
              >
                <Menu size={21} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => navigate('landing')}
                className="shrink-0 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)] lg:hidden"
                aria-label={t('nav.homeAria')}
              >
                <Logo className="!h-8 sm:!h-8" />
              </button>

              {/* Section context */}
              <div className="hidden min-w-0 flex-1 sm:block">
                <p className="truncate text-[11px] font-semibold text-eucalyptus-dark">{context.group}</p>
                <p className="truncate text-sm font-semibold text-soot">{context.title}</p>
              </div>
              <div className="flex-1 sm:hidden" />

              {/* Utilities */}
              <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
                <button
                  type="button"
                  onClick={quickAction.onClick}
                  className="hidden items-center gap-1.5 rounded-full bg-soot px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-soot-light focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)] md:inline-flex"
                >
                  <QuickIcon size={14} aria-hidden="true" />
                  <span>{quickAction.label}</span>
                </button>
                {(role === 'organization' || role === 'individual') && (
                  <WalletButton onClick={() => setWalletOpen(true)} className={role === 'individual' ? '' : 'hidden sm:flex'} />
                )}
                {role === 'individual' && (
                  <span className="hidden sm:block">
                    <LoyaltyButton />
                  </span>
                )}
                {(role === 'organization' || role === 'individual') && <CartButton />}
                <NotificationButton />
                <AccountMenu role={role} />
              </div>
            </div>
          </header>

          <main className="min-w-0 flex-1">{children}</main>
          <Footer />
        </div>

        {role === 'organization' && <SharedWalletModal isOpen={walletOpen} onClose={() => setWalletOpen(false)} />}
        {role === 'individual' && <WalletModal isOpen={walletOpen} onClose={() => setWalletOpen(false)} />}
      </div>
    </ChromeContext.Provider>
  );
}
