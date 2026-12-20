'use client';

import { Lock, ArrowRight } from 'lucide-react';
import { useApp } from '@/app/store';
import { useI18n } from '@/i18n';
import { DashboardLayout } from '@/app/app';
import ProfileSettings from '@/app/individual/ProfileSettings';
import OrgProfile from '@/app/organization/ProfileSettings';
import ProviderProfileSettings from '@/app/provider/ProfileSettings';
import AdminSettings from '@/app/admin/Settings';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';

export default function ProfilePage() {
  const { currentUser, navigate } = useApp();
  const { t } = useI18n();

  if (!currentUser) {
    return (
      <div className="min-h-screen flex flex-col bg-plaster text-soot">
        <Navbar />

        <div className="flex-1 flex flex-col items-center justify-center p-4 sm:p-6 my-auto">
          <div className="w-full max-w-md bg-white rounded-[1.75rem] border border-soot/[0.08] overflow-hidden shadow-float text-center">
            <div className="ui-hero-gradient h-24 relative" aria-hidden="true" />
            <div className="px-8 sm:px-10 pb-10 -mt-8 relative">
            <div className="w-16 h-16 rounded-2xl bg-white text-eucalyptus-dark border border-soot/[0.08] flex items-center justify-center mx-auto mb-5 shadow-ambient">
              <Lock size={24} />
            </div>

            <h1 className="text-2xl sm:text-3xl font-semibold text-soot mb-2">
              {t('profilePage.authRequired')}
            </h1>
            <p className="text-moss text-xs sm:text-sm leading-relaxed mb-8 max-w-xs mx-auto">
              {t('profilePage.authBody')}
            </p>

            <button
              type="button"
              onClick={() => navigate('login')}
              className="btn-primary w-full"
            >
              <span>{t('profilePage.signIn')}</span>
              <ArrowRight size={16} />
            </button>
            </div>
          </div>
        </div>

        <Footer />
      </div>
    );
  }

  return (
    <DashboardLayout role={currentUser.role}>
      {currentUser.role === 'admin' && <AdminSettings />}
      {currentUser.role === 'organization' && <OrgProfile />}
      {currentUser.role === 'provider' && <ProviderProfileSettings />}
      {(currentUser.role === 'individual' || !currentUser.role) && (
        <ProfileSettings mode="profile" />
      )}
    </DashboardLayout>
  );
}
