'use client';

import { useI18n } from '@/i18n';
import { useSpaceText } from '@/i18n/space-text';
import React, { useState, useRef } from 'react';
import {
  User,
  Settings,
  Mail,
  Phone,
  Calendar,
  Shield,
  Edit3,
  Check,
  Trash2,
  Upload,
  Lock,
  GraduationCap,
  CreditCard,
  Plus,
  Sparkles,
  MapPin,
  AlertCircle,
  Clock,
  ArrowRight,
  Globe,
  AtSign,
  FileText
} from 'lucide-react';
import { useApp } from '@/app/store';
import CompanyMembershipCard from '@/components/company/CompanyMembershipCard';
import CompanyJoinRequestCard from '@/components/company/CompanyJoinRequestCard';
import UserAvatar from '@/components/ui/UserAvatar';
import Modal from '@/components/ui/Modal';
import { PaymentCard } from '@/types';

export default function ProfileSettings({ mode = 'profile' }: { mode?: 'profile' | 'settings' }) {
  const { t, translateMessage, formatDate, localizeTime } = useI18n();
  const sx = useSpaceText();
  const { currentUser, updateCurrentUser, navigate, nav, showToast, addPaymentCard, bookings, companyData } = useApp();

  const [activeTab, setActiveTab] = useState<'profile' | 'settings'>(
    mode || (nav.screen === 'ind-settings' ? 'settings' : 'profile')
  );

  // Edit Profile Modal State
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  // Edit Form Fields (Exact existing Individual fields preserved)
  const [editName, setEditName] = useState(currentUser?.name || '');
  const [editUsername, setEditUsername] = useState(
    currentUser?.username || currentUser?.name?.toLowerCase().replace(/[^a-z0-9_]/g, '') || ''
  );
  const [editPhone, setEditPhone] = useState(currentUser?.phone || '');
  const [editUniversity, setEditUniversity] = useState(currentUser?.university || '');
  const [editCity, setEditCity] = useState(currentUser?.city || '');
  const [editBio, setEditBio] = useState(currentUser?.bio || '');
  const [editAvatar, setEditAvatar] = useState(currentUser?.avatar || '');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Add Payment Card Modal State
  const [isAddCardOpen, setIsAddCardOpen] = useState(false);
  const [cardHolder, setCardHolder] = useState(currentUser?.name || '');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardBrand, setCardBrand] = useState<'Visa' | 'Mastercard' | 'Mada'>('Visa');
  const [cardErrors, setCardErrors] = useState<Record<string, string>>({});

  // Password Security Form State
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordSaved, setPasswordSaved] = useState(false);
  const [passwordErrors, setPasswordErrors] = useState<Record<string, string>>({});

  // Notifications & Privacy Settings
  const [notifications, setNotifications] = useState({
    bookings: true,
    promotions: false,
    updates: true,
    waitlist: true,
  });
  const [privacy, setPrivacy] = useState({ profileVisible: true, showBookings: false });

  if (!currentUser) return null;

  const usernameDisplay = currentUser.username || currentUser.name.toLowerCase().replace(/[^a-z0-9_]/g, '') || 'user';
  const savedCards: PaymentCard[] = currentUser.savedCards || [
    { id: 'card-1', brand: 'Visa', last4: '4242', holderName: currentUser.name, expiry: '08/28' },
    { id: 'card-2', brand: 'Mada', last4: '8890', holderName: currentUser.name, expiry: '11/27' },
  ];

  const userBookings = bookings.filter(b => b.userId === currentUser.id);

  const handleOpenEdit = () => {
    setEditName(currentUser.name || '');
    setEditUsername(currentUser.username || usernameDisplay);
    setEditPhone(currentUser.phone || '');
    setEditUniversity(currentUser.university || '');
    setEditCity(currentUser.city || '');
    setEditBio(currentUser.bio || '');
    setEditAvatar(currentUser.avatar || '');
    setErrors({});
    setIsEditModalOpen(true);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      showToast('Image file size must be less than 5MB', 'error');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        setEditAvatar(reader.result);
        showToast('Photo selected. Click "Save Changes" to apply.', 'info');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRemovePhoto = () => {
    setEditAvatar('');
    showToast('Profile photo reset to default.', 'info');
  };

  const validateProfile = () => {
    const newErrors: Record<string, string> = {};
    if (!editName.trim()) newErrors.name = 'Full name is required';
    if (!editUsername.trim()) newErrors.username = 'Username is required';
    else if (!/^[a-zA-Z0-9_]+$/.test(editUsername)) {
      newErrors.username = 'Username can only contain letters, numbers, and underscores';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateProfile()) return;

    setIsSaving(true);
    setTimeout(() => {
      updateCurrentUser({
        name: editName.trim(),
        username: editUsername.trim().toLowerCase(),
        phone: editPhone.trim(),
        university: editUniversity.trim(),
        city: editCity.trim(),
        bio: editBio.trim(),
        avatar: editAvatar,
      });
      setIsSaving(false);
      setIsEditModalOpen(false);
      showToast('Individual profile updated successfully!', 'success');
    }, 350);
  };

  const handleAddCardSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!cardNumber.trim() || cardNumber.replace(/\s/g, '').length < 15) errs.number = 'Enter a valid 16-digit card number';
    if (!cardExpiry.trim() || !/^\d{2}\/\d{2}$/.test(cardExpiry)) errs.expiry = 'Enter expiry date in MM/YY format';
    if (!cardHolder.trim()) errs.holder = 'Cardholder name is required';

    setCardErrors(errs);
    if (Object.keys(errs).length > 0) return;

    const newCard = addPaymentCard({
      brand: cardBrand,
      last4: cardNumber.replace(/\s/g, '').slice(-4),
      holderName: cardHolder.trim(),
      expiry: cardExpiry.trim(),
    });

    const updated = [...savedCards, newCard];
    updateCurrentUser({ savedCards: updated });
    setIsAddCardOpen(false);
    setCardNumber('');
    setCardExpiry('');
    showToast(`${cardBrand} card ending in ${newCard.last4} added successfully!`, 'success');
  };

  const handlePasswordChangeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const pErrs: Record<string, string> = {};
    if (!currentPassword) pErrs.current = 'Current password is required';
    if (!newPassword) pErrs.new = 'New password is required';
    else if (newPassword.length < 6) pErrs.new = 'New password must be at least 6 characters';
    if (!confirmPassword) pErrs.confirm = 'Please confirm your new password';
    else if (newPassword && newPassword !== confirmPassword) pErrs.confirm = 'New passwords do not match';

    setPasswordErrors(pErrs);
    if (Object.keys(pErrs).length > 0) return;

    setPasswordSaved(true);
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setPasswordErrors({});
    showToast('Security password updated successfully!', 'success');
    setTimeout(() => setPasswordSaved(false), 3000);
  };

  return (
    <div className="portal-page max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      {/* Top Header Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-[1.75rem] sm:text-4xl leading-tight text-soot font-semibold">
            {activeTab === 'profile' ? t('ind.ps.memberProfile') : translateMessage('Account Settings')}
          </h1>
          <p className="text-moss text-xs sm:text-sm mt-1 font-normal">
            {t('ind.ps.manageYourPersonalIdentityContact')}
          </p>
        </div>

        {/* Tab Toggle */}
        <div className="inline-flex items-center gap-2 bg-white rounded-full p-1.5 border border-soot/8 shadow-xs self-start sm:self-auto">
          <button
            type="button"
            onClick={() => {
              setActiveTab('profile');
              navigate('ind-profile');
            }}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-medium transition-all ${
              activeTab === 'profile'
                ? 'bg-[#E4F4F2] text-soot shadow-xs border border-soot/5'
                : 'text-moss hover:text-soot'
            }`}
          >
            <User size={15} />
            <span>{t('ind.ps.memberProfile')}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('settings');
              navigate('ind-settings');
            }}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-medium transition-all ${
              activeTab === 'settings'
                ? 'bg-[#E4F4F2] text-soot shadow-xs border border-soot/5'
                : 'text-moss hover:text-soot'
            }`}
          >
            <Settings size={15} />
            <span>{t('ind.ps.settings')}</span>
          </button>
        </div>
      </div>

      {activeTab === 'profile' ? (
        <div className="space-y-7">
          <CompanyMembershipCard />
          {/* Card 1: Main User Header Card */}
          <div className="bg-white rounded-[1.25rem] border border-soot/[0.08] shadow-sm overflow-hidden">
            {/* Top Patterned Decorative Banner */}
            <div className="h-32 sm:h-40 w-full relative bg-gradient-to-r from-[#EAF3F5] via-[#E4F2F0] to-[#DCECEB] border-b border-soot/6 overflow-hidden">
              <div
                className="absolute inset-0 opacity-15"
                style={{
                  backgroundImage: `radial-gradient(#132B47 1px, transparent 1px)`,
                  backgroundSize: '16px 16px',
                }}
              />
            </div>

            {/* Profile Content Details */}
            <div className="px-6 sm:px-8 pb-8 pt-0 relative">
              {/* Header Row: Avatar */}
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 -mt-16 sm:-mt-20 mb-6">
                <div className="relative inline-block self-start">
                  <UserAvatar
                    src={currentUser.avatar}
                    name={currentUser.name}
                    size="2xl"
                    ring={true}
                  />
                </div>
              </div>

              {/* User Name, Role Badge, Location */}
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-3">
                  <h2
                    className="text-2xl sm:text-3xl font-normal text-soot tracking-tight"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    {currentUser.name}
                  </h2>

                  {/* Account Role Badge */}
                  <span className="inline-flex items-center px-3.5 py-1 rounded-full text-xs font-medium bg-[#E4F4F2] text-soot border border-soot/6">
                    {currentUser.companyId && (companyData?.id === currentUser.companyId ? companyData?.companyName : currentUser.orgName)
                      ? t('nav.roleEmployee', { company: companyData?.id === currentUser.companyId ? companyData?.companyName : currentUser.orgName })
                      : t('ind.ps.individualMember')}
                  </span>

                  {/* Membership tier badge: only for members who actually hold a pass */}
                  {(currentUser.membershipTier || currentUser.hasActivePass) && (
                    <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-medium bg-white text-moss border border-soot/10">
                      <Check size={12} className="text-moss" />
                      <span>{currentUser.membershipTier ? translateMessage(`${currentUser.membershipTier} Member`) : translateMessage('All-Access Pass Holder')}</span>
                    </span>
                  )}
                </div>

                <div className="text-xs sm:text-sm text-moss font-normal flex flex-wrap items-center gap-3">
                  <span>@{usernameDisplay}</span>
                  <span>•</span>
                  <span>{currentUser.city || translateMessage('Riyadh, Saudi Arabia')}</span>
                  {currentUser.university && (
                    <>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <GraduationCap size={13} className="text-moss/80" />
                        <span>{currentUser.university}</span>
                      </span>
                    </>
                  )}
                  <span>•</span>
                  <span>{translateMessage(`${userBookings.length} Total Bookings`)}</span>
                </div>

                {currentUser.bio && (
                  <p className="text-xs sm:text-sm text-soot/80 font-normal pt-2 max-w-2xl leading-relaxed">
                    {currentUser.bio}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Card 2: Personal Information Section Card */}
          <div className="bg-white rounded-[1.25rem] border border-soot/[0.08] p-6 sm:p-7 shadow-[0_1px_2px_rgba(19,43,71,0.04)]">
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-soot/8 gap-4 flex-wrap">
              <div>
                <h3 className="text-xl font-normal text-soot" style={{ fontFamily: 'var(--font-display)' }}>
                  {t('ind.ps.personalInformation')}
                </h3>
                <p className="text-moss text-xs mt-0.5 font-normal">{t('ind.ps.officialPersonalProfileDetailsAnd')}</p>
              </div>
              <button
                type="button"
                onClick={handleOpenEdit}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#E4F4F2] text-soot hover:bg-[#CBEAE5] text-xs sm:text-sm font-medium transition-all shadow-xs border border-soot/8 cursor-pointer active:scale-98"
              >
                <Edit3 size={15} />
                <span>{t('ind.ps.editProfile')}</span>
              </button>
            </div>

            {/* Information Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
              {/* Full Name */}
              <div className="bg-white rounded-2xl p-4 border border-soot/[0.08] shadow-[0_1px_2px_rgba(19,43,71,0.04)] transition-all hover:border-eucalyptus/25 hover:shadow-ambient">
                <div className="text-[11px] font-medium text-moss mb-1 flex items-center gap-1.5">
                  <User size={13} className="text-moss/80" />
                  {t('ind.ps.fullName')}
                </div>
                <div className="text-sm sm:text-base font-normal text-soot">
                  {currentUser.name}
                </div>
              </div>

              {/* Username */}
              <div className="bg-white rounded-2xl p-4 border border-soot/[0.08] shadow-[0_1px_2px_rgba(19,43,71,0.04)] transition-all hover:border-eucalyptus/25 hover:shadow-ambient">
                <div className="text-[11px] font-medium text-moss mb-1 flex items-center gap-1.5">
                  <AtSign size={13} className="text-moss/80" />
                  {t('ind.ps.username')}
                </div>
                <div className="text-sm sm:text-base font-normal text-soot">
                  @{usernameDisplay}
                </div>
              </div>

              {/* Registered Email */}
              <div className="bg-white rounded-2xl p-4 border border-soot/[0.08] shadow-[0_1px_2px_rgba(19,43,71,0.04)] transition-all hover:border-eucalyptus/25 hover:shadow-ambient">
                <div className="text-[11px] font-medium text-moss mb-1 flex items-center gap-1.5">
                  <Mail size={13} className="text-moss/80" />
                  {t('ind.ps.registeredEmailAddress')}
                </div>
                <div className="text-sm sm:text-base font-normal text-soot truncate" title={currentUser.email}>
                  {currentUser.email}
                </div>
              </div>

              {/* Phone Number */}
              <div className="bg-white rounded-2xl p-4 border border-soot/[0.08] shadow-[0_1px_2px_rgba(19,43,71,0.04)] transition-all hover:border-eucalyptus/25 hover:shadow-ambient">
                <div className="text-[11px] font-medium text-moss mb-1 flex items-center gap-1.5">
                  <Phone size={13} className="text-moss/80" />
                  {t('ind.ps.contactPhoneNumber')}
                </div>
                <div className="text-sm sm:text-base font-normal text-soot">
                  {currentUser.phone || '—'}
                </div>
              </div>

              {/* University / Education */}
              <div className="bg-white rounded-2xl p-4 border border-soot/[0.08] shadow-[0_1px_2px_rgba(19,43,71,0.04)] transition-all hover:border-eucalyptus/25 hover:shadow-ambient">
                <div className="text-[11px] font-medium text-moss mb-1 flex items-center gap-1.5">
                  <GraduationCap size={13} className="text-moss/80" />
                  {t('ind.ps.universityEducation')}
                </div>
                <div className="text-sm sm:text-base font-normal text-soot">
                  {currentUser.university || '—'}
                </div>
              </div>

              {/* Location */}
              <div className="bg-white rounded-2xl p-4 border border-soot/[0.08] shadow-[0_1px_2px_rgba(19,43,71,0.04)] transition-all hover:border-eucalyptus/25 hover:shadow-ambient">
                <div className="text-[11px] font-medium text-moss mb-1 flex items-center gap-1.5">
                  <MapPin size={13} className="text-moss/80" />
                  {t('ind.ps.operatingCityLocation')}
                </div>
                <div className="text-sm sm:text-base font-normal text-soot">
                  {currentUser.city || translateMessage('Riyadh, Saudi Arabia')}
                </div>
              </div>

              {/* Bio Summary */}
              <div className="bg-[#F6F8FA] rounded-2xl p-4 border border-soot/6 sm:col-span-2 transition-all hover:border-soot/12">
                <div className="text-[11px] font-medium text-moss mb-1 flex items-center gap-1.5">
                  <FileText size={13} className="text-moss/80" />
                  {t('ind.ps.personalBioWorkspaceFocus')}
                </div>
                <div className="text-sm font-normal text-soot leading-relaxed">
                  {currentUser.bio || translateMessage('No bio added yet.')}
                </div>
              </div>

              {/* Member Since */}
              <div className="bg-[#F6F8FA] rounded-2xl p-4 border border-soot/6 sm:col-span-2 transition-all hover:border-soot/12">
                <div className="text-[11px] font-medium text-moss mb-1 flex items-center gap-1.5">
                  <Calendar size={13} className="text-moss/80" />
                  {t('ind.ps.memberSince')}
                </div>
                <div className="text-sm font-normal text-soot">
                  {currentUser.joinDate || translateMessage('March 2024')}
                </div>
              </div>
            </div>
          </div>

          {/* Members outside a company team can ask to join theirs */}
          <CompanyJoinRequestCard showJoinForm />

          {/* Card 3: Active Bookings Overview */}
          <div className="bg-white rounded-[1.25rem] border border-soot/[0.08] p-6 sm:p-7 shadow-[0_1px_2px_rgba(19,43,71,0.04)]">
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-soot/8 gap-4 flex-wrap">
              <div>
                <h3 className="text-xl font-normal text-soot" style={{ fontFamily: 'var(--font-display)' }}>
                  {translateMessage(`My Workspace Activity (${userBookings.length})`)}
                </h3>
                <p className="text-moss text-xs mt-0.5 font-normal">{t('ind.ps.recentReservationsAndPassCheck')}</p>
              </div>
              <button
                type="button"
                onClick={() => navigate('my-bookings')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#E4F4F2] text-soot hover:bg-[#CBEAE5] text-xs sm:text-sm font-medium transition-all shadow-xs border border-soot/8 cursor-pointer active:scale-98"
              >
                <span>{t('ind.ps.viewAllBookings')}</span>
                <ArrowRight size={14} />
              </button>
            </div>

            {userBookings.length === 0 ? (
              <div className="text-center py-10 text-moss text-sm">
                {t('ind.ps.noActiveBookingsFoundExplore')}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {userBookings.slice(0, 4).map(b => (
                  <div
                    key={b.id}
                    className="flex items-center gap-4 p-4 rounded-2xl bg-[#F6F8FA] border border-soot/6 hover:border-soot/12 transition-all cursor-pointer"
                    onClick={() => navigate('my-bookings')}
                  >
                    <img
                      src={b.spaceImage}
                      alt={sx.bookingName(b)}
                      className="w-14 h-14 rounded-2xl object-cover shrink-0 border border-soot/8"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-soot truncate">{sx.bookingName(b)}</div>
                      <div className="text-xs text-moss flex items-center gap-1 mt-0.5">
                        <MapPin size={11} />
                        <span>{sx.bookingCity(b)} · <span className="capitalize">{b.plan === 'hourly' ? t(b.durationHours === 1 ? 'booking.hourlyHrs' : 'booking.hourlyHrsMany', { count: b.durationHours || 1 }) : t(('booking.plan.' + b.plan) as never)}</span></span>
                      </div>
                      <div className="text-xs font-medium text-soot mt-1">
                        {b.startDate} {b.plan === 'hourly' && (b.startTime || b.endTime) ? `· ${localizeTime(b.startTime || '09:00 AM')} – ${localizeTime(b.endTime || '05:00 PM')}` : ''}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Individual Settings Tab */
        <div className="space-y-6">
          {/* Notification Preferences */}
          <div className="bg-white rounded-[1.25rem] border border-soot/[0.08] p-6 sm:p-7 shadow-[0_1px_2px_rgba(19,43,71,0.04)]">
            <h3 className="text-xl font-normal text-soot mb-1" style={{ fontFamily: 'var(--font-display)' }}>
              {t('ind.ps.notificationPreferences')}
            </h3>
            <p className="text-moss text-xs mb-6 font-normal">{t('ind.ps.manageSmsAndEmailAlerts')}</p>

            <div className="space-y-4 divide-y divide-soot/6">
              {[
                { key: 'bookings', label: 'Booking confirmations & reminders', desc: 'Real-time updates regarding your reservations and desk check-ins' },
                { key: 'waitlist', label: 'Waitlist & space availability alerts', desc: 'Get notified immediately when high-demand workspaces open up' },
                { key: 'updates', label: 'Pass features & monthly statements', desc: 'Receive summaries of your monthly usage and platform updates' },
                { key: 'promotions', label: 'Partner network discounts & perks', desc: 'Special offers from newly onboarded coworking venues' },
              ].map(item => (
                <div key={item.key} className="flex items-center justify-between pt-4 first:pt-0">
                  <div className="pe-4">
                    <div className="text-sm font-medium text-soot">{translateMessage(item.label)}</div>
                    <div className="text-xs text-moss mt-0.5 font-normal">{translateMessage(item.desc)}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setNotifications(prev => ({
                        ...prev,
                        [item.key]: !prev[item.key as keyof typeof notifications],
                      }))
                    }
                    className={`relative w-12 h-6 rounded-full transition-colors cursor-pointer shrink-0 ${
                      notifications[item.key as keyof typeof notifications] ? 'bg-soot' : 'bg-soot/15'
                    }`}
                  >
                    <div
                      className={`w-4 h-4 rounded-full bg-white transition-transform ${
                        notifications[item.key as keyof typeof notifications] ? 'translate-x-7 rtl:-translate-x-7' : 'translate-x-1 rtl:-translate-x-1'
                      }`}
                    />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Security & Password */}
          <div className="bg-white rounded-[1.25rem] border border-soot/[0.08] p-6 sm:p-7 shadow-[0_1px_2px_rgba(19,43,71,0.04)]">
            <h3 className="text-xl font-normal text-soot mb-1" style={{ fontFamily: 'var(--font-display)' }}>
              {t('ind.ps.securityPassword')}
            </h3>
            <p className="text-moss text-xs mb-6 font-normal">{t('ind.ps.updateYourLoginCredentialsAnd')}</p>

            <form onSubmit={handlePasswordChangeSubmit} className="space-y-4 max-w-lg">
              <div>
                <label className="block text-xs font-medium text-soot mb-1.5">
                  {t('ind.ps.currentPassword')} <span className="text-red-500">*</span>
                </label>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={e => {
                    setCurrentPassword(e.target.value);
                    if (passwordErrors.current) setPasswordErrors(p => ({ ...p, current: '' }));
                  }}
                  placeholder="••••••••"
                  className={`w-full px-4 py-2.5 rounded-2xl border ${
                    passwordErrors.current ? 'border-rose-500 ring-2 ring-rose-500/20 bg-rose-50/20' : 'border-soot/12 bg-white'
                  } text-soot text-sm outline-none focus:border-soot transition-all shadow-2xs font-normal`}
                />
                {passwordErrors.current && (
                  <p className="text-rose-600 text-xs mt-1 font-medium flex items-center gap-1">
                    <span>*</span> {translateMessage(passwordErrors.current)}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-soot mb-1.5">
                  {t('ind.ps.newPassword')} <span className="text-red-500">*</span>
                </label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={e => {
                    setNewPassword(e.target.value);
                    if (passwordErrors.new) setPasswordErrors(p => ({ ...p, new: '' }));
                  }}
                  placeholder="••••••••"
                  className={`w-full px-4 py-2.5 rounded-2xl border ${
                    passwordErrors.new ? 'border-rose-500 ring-2 ring-rose-500/20 bg-rose-50/20' : 'border-soot/12 bg-white'
                  } text-soot text-sm outline-none focus:border-soot transition-all shadow-2xs font-normal`}
                />
                {passwordErrors.new && (
                  <p className="text-rose-600 text-xs mt-1 font-medium flex items-center gap-1">
                    <span>*</span> {translateMessage(passwordErrors.new)}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-soot mb-1.5">
                  {t('ind.ps.confirmNewPassword')} <span className="text-red-500">*</span>
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={e => {
                    setConfirmPassword(e.target.value);
                    if (passwordErrors.confirm) setPasswordErrors(p => ({ ...p, confirm: '' }));
                  }}
                  placeholder="••••••••"
                  className={`w-full px-4 py-2.5 rounded-2xl border ${
                    passwordErrors.confirm ? 'border-rose-500 ring-2 ring-rose-500/20 bg-rose-50/20' : 'border-soot/12 bg-white'
                  } text-soot text-sm outline-none focus:border-soot transition-all shadow-2xs font-normal`}
                />
                {passwordErrors.confirm && (
                  <p className="text-rose-600 text-xs mt-1 font-medium flex items-center gap-1">
                    <span>*</span> {translateMessage(passwordErrors.confirm)}
                  </p>
                )}
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#E4F4F2] text-soot hover:bg-[#CBEAE5] text-xs sm:text-sm font-medium transition-all shadow-xs border border-soot/8 cursor-pointer active:scale-98"
                >
                  <Lock size={14} />
                  <span>{t('ind.ps.updatePassword')}</span>
                </button>
              </div>
            </form>
          </div>

          {/* Payment Methods */}
          <div className="bg-white rounded-[1.25rem] border border-soot/[0.08] p-6 sm:p-7 shadow-[0_1px_2px_rgba(19,43,71,0.04)]">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-soot/8 gap-4 flex-wrap">
              <div>
                <h3 className="text-xl font-normal text-soot" style={{ fontFamily: 'var(--font-display)' }}>
                  {t('ind.ps.savedPaymentCards')}
                </h3>
                <p className="text-moss text-xs mt-0.5 font-normal">{t('ind.ps.creditMadaCardsSavedFor')}</p>
              </div>
              <button
                type="button"
                onClick={() => setIsAddCardOpen(true)}
                className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-[#E4F4F2] text-soot hover:bg-[#CBEAE5] text-xs sm:text-sm font-medium transition-all shadow-xs border border-soot/8 cursor-pointer active:scale-98"
              >
                <Plus size={14} />
                <span>{t('ind.ps.addNewCard')}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {savedCards.map(card => (
                <div key={card.id} className="p-4 rounded-2xl bg-[#F6F8FA] border border-soot/8 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-white border border-soot/10 flex items-center justify-center font-bold text-xs text-soot shadow-2xs">
                      {translateMessage(card.brand)}
                    </div>
                    <div>
                      <div className="text-sm font-medium text-soot">•••• •••• •••• {card.last4}</div>
                      <div className="text-xs text-moss">{t('ind.ps.expires')} {card.expiry}</div>
                    </div>
                  </div>
                  <span className="text-xs text-moss font-medium">{t('ind.ps.default')}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Danger Zone */}
          <div className="bg-white rounded-3xl border border-red-200 p-6 sm:p-8 shadow-sm">
            <h3 className="text-xl font-normal text-red-600 mb-1" style={{ fontFamily: 'var(--font-display)' }}>
              {t('ind.ps.dangerZone')}
            </h3>
            <p className="text-moss text-xs mb-6 font-normal">
              {t('ind.ps.deletingYourIndividualMemberAccount')}
            </p>
            <button
              type="button"
              onClick={() => showToast('To close your member account, please contact member support.', 'error')}
              className="btn-danger"
            >
              <AlertCircle size={15} />
              <span>{t('ind.ps.deleteMemberAccount')}</span>
            </button>
          </div>
        </div>
      )}

      {/* Edit Individual Profile Modal */}
      <Modal
        open={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title={t('ind.ps.editMemberProfile')}
        size="lg"
      >
        <form onSubmit={handleSaveProfile} className="space-y-6">
          {/* Avatar Section */}
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 p-5 rounded-2xl bg-[#F6F8FA] border border-soot/8">
            <div className="relative shrink-0">
              <UserAvatar
                src={editAvatar}
                name={editName || currentUser.name}
                size="xl"
                ring={true}
              />
            </div>

            <div className="flex-1 min-w-0 text-center sm:text-start space-y-2.5">
              <div>
                <div className="text-sm font-medium text-soot">{t('ind.ps.profilePhoto')}</div>
                <p className="text-xs text-moss font-normal mt-0.5">
                  {t('ind.ps.uploadAClearPortraitOr')}
                </p>
              </div>

              {/* Side-by-Side Action Buttons */}
              <div className="flex flex-row items-center justify-center sm:justify-start gap-3 pt-1 flex-nowrap">
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleImageUpload}
                  accept="image/png,image/jpeg,image/jpg,image/webp"
                  className="hidden"
                />

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="h-10 px-5 rounded-full bg-[#E4F4F2] text-soot hover:bg-[#CBEAE5] text-xs sm:text-sm font-medium transition-all shadow-xs border border-soot/8 cursor-pointer inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
                >
                  <Upload size={14} className="shrink-0" />
                  <span>{t('ind.ps.uploadPhoto')}</span>
                </button>

                {editAvatar && (
                  <button
                    type="button"
                    onClick={handleRemovePhoto}
                    className="h-10 px-4 rounded-full border border-red-200 text-red-600 hover:bg-red-50 text-xs sm:text-sm font-medium transition-colors cursor-pointer inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0"
                  >
                    <Trash2 size={14} className="shrink-0" />
                    <span>{t('ind.ps.remove')}</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Form Fields Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Full Name */}
            <div>
              <label className="block text-xs font-medium text-soot mb-1.5">
                {t('ind.ps.fullName')} <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={editName}
                onChange={e => setEditName(e.target.value)}
                placeholder={t('ind.ps.eGHadelTurki')}
                className={`w-full px-4 py-3 rounded-2xl border ${
                  errors.name ? 'border-red-400 bg-red-50/20' : 'border-soot/12 bg-white'
                } text-soot text-sm outline-none focus:border-soot transition-all shadow-2xs font-normal`}
              />
              {errors.name && <p className="text-red-500 text-xs mt-1 font-normal">{translateMessage(errors.name)}</p>}
            </div>

            {/* Username */}
            <div>
              <label className="block text-xs font-medium text-soot mb-1.5">
                {t('ind.ps.username')} <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={editUsername}
                onChange={e => setEditUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
                placeholder={t('ind.ps.eGHadelT')}
                className={`w-full px-4 py-3 rounded-2xl border ${
                  errors.username ? 'border-red-400 bg-red-50/20' : 'border-soot/12 bg-white'
                } text-soot text-sm outline-none focus:border-soot transition-all shadow-2xs font-normal`}
              />
              {errors.username && <p className="text-red-500 text-xs mt-1 font-normal">{translateMessage(errors.username)}</p>}
            </div>

            {/* Registered Email (Disabled) */}
            <div>
              <label className="block text-xs font-medium text-soot mb-1.5">
                {t('ind.ps.registeredEmail')}
              </label>
              <input
                type="email"
                value={currentUser.email}
                disabled
                className="w-full px-4 py-3 rounded-2xl border border-soot/8 bg-soot/5 text-moss text-sm cursor-not-allowed shadow-2xs font-normal"
              />
            </div>

            {/* Phone Number */}
            <div>
              <label className="block text-xs font-medium text-soot mb-1.5">
                {t('ind.ps.phoneNumber')}
              </label>
              <input
                type="text"
                value={editPhone}
                onChange={e => setEditPhone(e.target.value)}
                placeholder="+966 55 123 4567"
                className="w-full px-4 py-3 rounded-2xl border border-soot/12 bg-white text-soot text-sm outline-none focus:border-soot transition-all shadow-2xs font-normal"
              />
            </div>

            {/* University / Education */}
            <div>
              <label className="block text-xs font-medium text-soot mb-1.5">
                {t('ind.ps.universityEducation')}
              </label>
              <input
                type="text"
                value={editUniversity}
                onChange={e => setEditUniversity(e.target.value)}
                placeholder={t('ind.ps.eGKingSaudUniversity')}
                className="w-full px-4 py-3 rounded-2xl border border-soot/12 bg-white text-soot text-sm outline-none focus:border-soot transition-all shadow-2xs font-normal"
              />
            </div>

            {/* Operating City */}
            <div>
              <label className="block text-xs font-medium text-soot mb-1.5">
                {t('ind.ps.cityLocation')}
              </label>
              <input
                type="text"
                value={editCity}
                onChange={e => setEditCity(e.target.value)}
                placeholder={translateMessage('e.g. Riyadh, Saudi Arabia')}
                className="w-full px-4 py-3 rounded-2xl border border-soot/12 bg-white text-soot text-sm outline-none focus:border-soot transition-all shadow-2xs font-normal"
              />
            </div>

            {/* Bio */}
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-soot mb-1.5">
                {t('ind.ps.personalBioFocus')}
              </label>
              <textarea
                value={editBio}
                onChange={e => setEditBio(e.target.value)}
                rows={3}
                placeholder={t('ind.ps.shareAShortBioRegarding')}
                className="w-full px-4 py-3 rounded-2xl border border-soot/12 bg-white text-soot text-sm outline-none focus:border-soot transition-all shadow-2xs resize-none font-normal"
              />
            </div>
          </div>

          {/* Modal Actions */}
          <div className="flex items-center justify-end gap-3 pt-5 border-t border-soot/8">
            <button
              type="button"
              onClick={() => setIsEditModalOpen(false)}
              className="px-6 py-3 rounded-full border border-soot/15 text-soot text-xs sm:text-sm font-medium hover:bg-soot/5 transition-all bg-white cursor-pointer"
            >
              {t('ind.ps.cancel')}
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="px-7 py-3 rounded-full bg-[#E4F4F2] text-soot hover:bg-[#CBEAE5] text-xs sm:text-sm font-medium transition-all shadow-xs border border-soot/8 cursor-pointer disabled:opacity-50 active:scale-98"
            >
              {isSaving ? t('ind.ps.saving') : t('ind.ps.saveChanges')}
            </button>
          </div>
        </form>
      </Modal>

      {/* Add Payment Card Modal */}
      <Modal
        open={isAddCardOpen}
        onClose={() => setIsAddCardOpen(false)}
        title={t('ind.ps.addPaymentCard')}
        size="md"
      >
        <form onSubmit={handleAddCardSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-soot mb-1.5">{t('ind.ps.cardBrand')}</label>
            <div className="grid grid-cols-3 gap-2">
              {(['Visa', 'Mastercard', 'Mada'] as const).map(b => (
                <button
                  key={b}
                  type="button"
                  onClick={() => setCardBrand(b)}
                  className={`py-2 px-3 rounded-xl border text-xs font-semibold text-center transition-all cursor-pointer ${
                    cardBrand === b
                      ? 'bg-soot text-plaster border-soot shadow-2xs'
                      : 'bg-white border-soot/12 text-moss hover:text-soot'
                  }`}
                >
                  {translateMessage(b)}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-soot mb-1.5">{t('ind.ps.cardholderName')}</label>
            <input
              type="text"
              value={cardHolder}
              onChange={e => setCardHolder(e.target.value)}
              placeholder={t('ind.ps.nameOnCard')}
              className={`w-full px-4 py-2.5 rounded-2xl border ${
                cardErrors.holder ? 'border-red-400 bg-red-50/20' : 'border-soot/12 bg-white'
              } text-soot text-sm outline-none focus:border-soot`}
            />
            {cardErrors.holder && <p className="text-red-500 text-xs mt-1">{translateMessage(cardErrors.holder)}</p>}
          </div>

          <div>
            <label className="block text-xs font-medium text-soot mb-1.5">{t('ind.ps.cardNumber')}</label>
            <input
              type="text"
              value={cardNumber}
              onChange={e => setCardNumber(e.target.value.replace(/\D/g, '').replace(/(\d{4})(?=\d)/g, '$1 '))}
              maxLength={19}
              placeholder="4242 •••• •••• 4242"
              className={`w-full px-4 py-2.5 rounded-2xl border ${
                cardErrors.number ? 'border-red-400 bg-red-50/20' : 'border-soot/12 bg-white'
              } text-soot text-sm outline-none focus:border-soot`}
            />
            {cardErrors.number && <p className="text-red-500 text-xs mt-1">{translateMessage(cardErrors.number)}</p>}
          </div>

          <div>
            <label className="block text-xs font-medium text-soot mb-1.5">{t('ind.ps.expiryDateMmYy')}</label>
            <input
              type="text"
              value={cardExpiry}
              onChange={e => setCardExpiry(e.target.value)}
              maxLength={5}
              placeholder="MM/YY"
              className={`w-full px-4 py-2.5 rounded-2xl border ${
                cardErrors.expiry ? 'border-red-400 bg-red-50/20' : 'border-soot/12 bg-white'
              } text-soot text-sm outline-none focus:border-soot`}
            />
            {cardErrors.expiry && <p className="text-red-500 text-xs mt-1">{translateMessage(cardErrors.expiry)}</p>}
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-soot/8">
            <button
              type="button"
              onClick={() => setIsAddCardOpen(false)}
              className="px-5 py-2.5 rounded-full border border-soot/15 text-soot text-xs font-medium hover:bg-soot/5 bg-white cursor-pointer"
            >
              {t('ind.ps.cancel')}
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-full bg-[#E4F4F2] text-soot hover:bg-[#CBEAE5] text-xs font-medium shadow-xs border border-soot/8 cursor-pointer"
            >
              {t('ind.ps.saveCard')}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
