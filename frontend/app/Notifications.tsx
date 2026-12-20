'use client';

import { useI18n } from '@/i18n';
import React, { useState } from 'react';
import {
  Bell,
  CheckCheck,
  CalendarDays,
  Info,
  Clock,
  XCircle,
  CreditCard,
  ShieldAlert,
  Trash2,
  CheckCircle2,
  RotateCcw,
} from 'lucide-react';
import { useApp } from '@/app/store';
import { PageIntro } from '@/components/ui/Dashboard';
import { formatRelativeTime } from '@/i18n/relative-time';

export default function Notifications() {
  const { t, translateMessage, lang, formatDate } = useI18n();
  const {
    notifications,
    markAllNotificationsRead,
    markNotificationRead,
    toggleNotificationRead,
    deleteNotification,
    clearAllNotifications,
    navigate,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'all' | 'unread' | 'bookings' | 'reminders' | 'system'>('all');

  const iconFor = (type: string) => {
    switch (type) {
      case 'booking':
        return <CalendarDays size={18} className="text-eucalyptus-dark" />;
      case 'cancelled':
        return <XCircle size={18} className="text-rose-500" />;
      case 'reminder':
        return <Clock size={18} className="text-brand-gold-dark" />;
      case 'payment':
        return <CreditCard size={18} className="text-soot" />;
      case 'system':
        return <ShieldAlert size={18} className="text-soot-light" />;
      default:
        return <Info size={18} className="text-eucalyptus-dark" />;
    }
  };

  const badgeBg = (type: string, read: boolean) => {
    if (read) return 'bg-soot/8 text-moss';
    switch (type) {
      case 'booking':
        return 'bg-accent-soft text-eucalyptus-dark';
      case 'cancelled':
        return 'bg-rose-100 text-rose-800';
      case 'reminder':
        return 'bg-brand-gold-soft text-brand-gold-dark';
      case 'payment':
        return 'bg-soot/[0.06] text-soot';
      case 'system':
        return 'bg-mist-light text-soot-light';
      default:
        return 'bg-accent-soft text-eucalyptus-dark';
    }
  };

  // Filtered notifications logic
  const filteredNotifications = notifications.filter((n: any) => {
    if (activeTab === 'unread') return !n.read;
    if (activeTab === 'bookings') return n.type === 'booking' || n.type === 'cancelled';
    if (activeTab === 'reminders') return n.type === 'reminder' || n.type === 'payment';
    if (activeTab === 'system') return n.type === 'system' || n.type === 'info';
    return true;
  });

  const unreadCount = notifications.filter((n: any) => !n.read).length;

  const formatWhen = (value: string) => formatRelativeTime(value, lang, formatDate, translateMessage);
  const typeLabel = (type: string) => {
    const key = `notifPage.type.${type}`;
    const label = t(key as never);
    return label === key ? type : label;
  };

  return (
    <div className="portal-page max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Top Header */}
      <PageIntro
        icon={Bell}
        title={t('nav.notifications')}
        badge={unreadCount > 0 ? (
          <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-accent-soft text-eucalyptus-dark border border-eucalyptus/25">
            {t('notifPage.newCount', { count: unreadCount })}
          </span>
        ) : undefined}
        subtitle={t('notifPage.subtitle')}
        actions={
          <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllNotificationsRead}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-soot/[0.1] bg-white text-xs font-semibold text-soot hover:border-eucalyptus/40 hover:text-eucalyptus-dark transition-colors shadow-[0_1px_2px_rgba(19,43,71,0.04)] cursor-pointer"
              >
                <CheckCheck size={14} /> {t('nav.markAllRead')}
              </button>
            )}

            {notifications.length > 0 && (
              <button
                type="button"
                onClick={clearAllNotifications}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-rose-200 bg-rose-50/50 text-xs font-medium text-rose-700 hover:bg-rose-100/70 transition-colors cursor-pointer"
                title={t('notifPage.clearAllTitle')}
              >
                <Trash2 size={14} /> {t('notifPage.clearAll')}
              </button>
            )}
          </div>
        }
      />

      {/* Filter Tabs */}
      <div className="flex items-center gap-1 rounded-2xl border border-soot/[0.08] bg-white p-1.5 shadow-[0_1px_2px_rgba(19,43,71,0.04)] overflow-x-auto scrollbar-none">
        {[
          { id: 'all', label: t('notifPage.tabAll'), count: notifications.length },
          { id: 'unread', label: t('notifPage.tabUnread'), count: unreadCount },
          { id: 'bookings', label: t('nav.bookings'), count: notifications.filter((n: any) => n.type === 'booking' || n.type === 'cancelled').length },
          { id: 'reminders', label: t('notifPage.tabReminders'), count: notifications.filter((n: any) => n.type === 'reminder' || n.type === 'payment').length },
          { id: 'system', label: t('notifPage.tabSystem'), count: notifications.filter((n: any) => n.type === 'system' || n.type === 'info').length },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === tab.id
                ? 'bg-soot text-white shadow-xs'
                : 'text-moss hover:text-soot hover:bg-plaster'
            }`}
          >
            <span>{tab.label}</span>
            <span className={`px-1.5 py-0.5 text-[10px] rounded-full ${
              activeTab === tab.id ? 'bg-white/20 text-white' : 'bg-soot/8 text-soot'
            }`}>
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Notifications List Container */}
      <div className="bg-white rounded-[1.25rem] border border-soot/[0.08] shadow-[0_1px_2px_rgba(19,43,71,0.04)] overflow-hidden">
        {filteredNotifications.length === 0 ? (
          <div className="py-20 text-center px-4">
            <span className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-accent-soft text-eucalyptus-dark"><Bell size={26} aria-hidden="true" /></span>
            <h3 className="text-base font-semibold text-soot">{t('notifPage.none')}</h3>
            <p className="text-sm text-moss max-w-sm mx-auto mt-1">
              {activeTab === 'unread'
                ? t('notifPage.caughtUp')
                : t('notifPage.noneInSection')}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-soot/5">
            {filteredNotifications.map((notification: any) => (

              <div
                key={notification.id}
                className={`group flex items-start gap-3.5 p-4 sm:p-5 transition-all ${
                  notification.read ? 'bg-white hover:bg-plaster' : 'bg-accent-soft/40 hover:bg-accent-soft/70'
                }`}
              >
                {/* Icon Badge */}
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-2xs ${badgeBg(notification.type, notification.read)}`}>
                  {iconFor(notification.type)}
                </div>

                {/* Notification Content */}
                <div
                  className="flex-1 min-w-0 cursor-pointer"
                  onClick={() => {
                    markNotificationRead(notification.id);
                    if (notification.link === 'my-tickets') navigate('my-tickets');
                  }}
                >
                  <div className="flex items-start justify-between gap-3">
                    <h2 className={`text-sm ${notification.read ? 'font-medium text-soot' : 'font-bold text-soot'}`}>
                      {translateMessage(notification.title)}
                    </h2>
                    {!notification.read && (
                      <span className="w-2.5 h-2.5 rounded-full bg-accent shrink-0 mt-1 ring-4 ring-accent-soft" title={t('notifPage.tabUnread')} />
                    )}
                  </div>
                  <p className="text-sm text-moss mt-1 leading-relaxed">{translateMessage(notification.message)}</p>
                  <div className="flex items-center gap-3 mt-2 text-xs text-moss/70 font-medium">
                    <span>{formatWhen(notification.createdAt)}</span>
                    <span className="px-2 py-0.5 rounded-md bg-plaster-dark text-soot/80 text-[11px]">
                      {typeLabel(notification.type)}
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100 transition-opacity shrink-0">
                  <button
                    type="button"
                    onClick={() => toggleNotificationRead(notification.id)}
                    className="p-2 rounded-lg text-moss hover:text-soot hover:bg-soot/10 transition-colors cursor-pointer"
                    title={notification.read ? t('notifPage.markUnread') : t('notifPage.markRead')}
                  >
                    {notification.read ? <RotateCcw size={15} /> : <CheckCircle2 size={15} className="text-emerald-600" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteNotification(notification.id)}
                    className="p-2 rounded-lg text-moss hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                    title={t('notifPage.delete')}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}