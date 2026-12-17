'use client';

import { useI18n } from '@/i18n';
import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  Wallet,
  Building2,
  PlusCircle,
  X,
  ShieldCheck,
  RefreshCw,
  CheckCircle2,
  Users,
  Coins,
  ArrowUpRight,
  Briefcase,
  TrendingUp,
} from 'lucide-react';
import { useApp } from '@/app/store';

interface SharedWalletModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function SharedWalletModal({ isOpen, onClose }: SharedWalletModalProps) {
  const { t, dir, translateMessage } = useI18n();
  const {
    currentUser,
    companyWalletBalance,
    companyData,
    fetchCompanyWallet,
    depositToCompanyWallet,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'overview' | 'deposit'>('overview');
  const [amountInput, setAmountInput] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoadingWallet, setIsLoadingWallet] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (isOpen && currentUser) {
      setIsLoadingWallet(true);
      fetchCompanyWallet(currentUser?.companyId).finally(() => setIsLoadingWallet(false));
    }
  }, [isOpen, currentUser]);

  if (!isOpen || !currentUser || !mounted) return null;

  const currentBalance = companyWalletBalance ?? companyData?.balance ?? 0;
  const companyName = companyData?.companyName || currentUser.orgName || 'Corporate Account';
  const employeeCount = (companyData?.employees?.length) || (currentUser.employees?.length) || 1;
  const totalPassesAllocated = companyData?.totalPassesAllocated || (employeeCount * 5);

  const handleQuickAmount = (val: number) => {
    setAmountInput(val.toString());
  };

  const handleDepositSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseFloat(amountInput);
    if (isNaN(num) || num <= 0) return;

    setIsSubmitting(true);
    setSuccessMessage(null);
    const res = await depositToCompanyWallet(num, currentUser?.companyId || companyData?.id);
    setIsSubmitting(false);

    if (res.success) {
      setSuccessMessage(`Successfully added ${t('common.sar')} ${num.toLocaleString()} to corporate wallet.`);
      setAmountInput('');
      setTimeout(() => {
        setSuccessMessage(null);
        setActiveTab('overview');
      }, 1500);
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-soot/60 backdrop-blur-xs transition-opacity animate-in fade-in duration-200" dir={dir}>
      <div className="bg-plaster-surface w-full max-w-lg rounded-3xl shadow-2xl border border-soot/12 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="px-6 py-5 bg-plaster-dark/40 border-b border-soot/10 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-soot text-plaster flex items-center justify-center font-bold shadow-xs">
              <Building2 size={20} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-serif-display font-normal text-soot">{t('sharedWallet.title')}</h2>
                <span className="text-[10px] px-2.5 py-0.5 rounded-full font-semibold bg-[#E4F4F2] text-soot border border-soot/10 tracking-wide uppercase">
                  {t('sharedWallet.pool')}
                </span>
              </div>
              <p className="text-xs text-moss">{companyName} · All-Access Pass Allocation</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-soot/5 hover:bg-soot/10 text-soot flex items-center justify-center transition-colors cursor-pointer"
            aria-label={t('common.closeModal')}
          >
            <X size={18} />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {/* Main Shared Wallet Balance Card */}
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#132B47] via-[#18456E] to-[#0D6D69] p-6 text-white shadow-xl border border-soot/20">
            <div className="absolute -top-10 -end-10 w-40 h-40 bg-[#F2B03F]/20 rounded-full blur-2xl pointer-events-none" />
            <div className="flex justify-between items-start mb-4">
              <div>
                <span className="text-xs font-semibold text-plaster/70 tracking-wider uppercase flex items-center gap-1.5">
                  <Coins size={14} className="text-[#648099]" />
                  <span>{t('wallet.availableBalance')}</span>
                </span>
                <div className="text-3xl sm:text-4xl font-serif-display font-normal mt-1 tracking-tight text-plaster">
                  <span dir="ltr" className="inline-flex items-baseline gap-2">
                    <span className="text-xl font-sans font-medium text-plaster/70">{t('common.sar')}</span>
                    <span>{currentBalance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                  </span>
                </div>
                <div className="text-xs text-plaster/60 mt-1 font-sans">
                  {t('sharedWallet.subtitle')}
                </div>
              </div>
              <button
                onClick={() => {
                  setIsLoadingWallet(true);
                  fetchCompanyWallet(currentUser?.companyId).finally(() => setIsLoadingWallet(false));
                }}
                disabled={isLoadingWallet}
                className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-plaster transition-colors cursor-pointer"
                title={t('sharedWallet.refresh')}
              >
                <RefreshCw size={15} className={isLoadingWallet ? 'animate-spin' : ''} />
              </button>
            </div>

            <div className="flex items-center gap-3 pt-3 border-t border-white/10">
              <button
                onClick={() => {
                  setActiveTab(activeTab === 'deposit' ? 'overview' : 'deposit');
                  setAmountInput('');
                  setSuccessMessage(null);
                }}
                className="flex-1 py-2.5 px-4 rounded-xl bg-[#E4F4F2] hover:bg-[#CBEAE5] text-soot text-xs font-semibold transition-all flex items-center justify-center gap-2 shadow-sm cursor-pointer"
              >
                <PlusCircle size={15} />
                <span>{activeTab === 'deposit' ? translateMessage('View Overview') : translateMessage('Top Up Wallet')}</span>
              </button>
            </div>
          </div>

          {/* Success Message Alert */}
          {successMessage && (
            <div className="p-3.5 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-900 text-xs font-medium flex items-center gap-2 animate-in fade-in duration-150">
              <CheckCircle2 size={16} className="text-emerald-700 shrink-0" />
              <span>{successMessage}</span>
            </div>
          )}

          {/* Deposit Form */}
          {activeTab === 'deposit' && (
            <form
              onSubmit={handleDepositSubmit}
              className="bg-plaster-dark/30 border border-soot/12 rounded-3xl p-5 space-y-4 animate-in slide-in-from-top-2 duration-200"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-soot flex items-center gap-2">
                  <PlusCircle size={16} className="text-moss" />
                  {t('sharedWallet.topUp')}
                </h3>
                <button
                  type="button"
                  onClick={() => setActiveTab('overview')}
                  className="text-xs text-moss hover:text-soot underline cursor-pointer"
                >
                  {t('common.cancel')}
                </button>
              </div>

              {/* Quick Amount Buttons */}
              <div>
                <label className="block text-xs font-semibold text-soot mb-2">
                  {t('sharedWallet.quickAmount')}
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {[500, 1000, 2500, 5000].map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => handleQuickAmount(val)}
                      className={`py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                        amountInput === val.toString()
                          ? 'bg-soot text-plaster border-soot shadow-xs'
                          : 'bg-plaster-surface border-soot/15 text-soot hover:border-soot/40'
                      }`}
                    >
                      +{val.toLocaleString()}
                    </button>
                  ))}
                </div>
              </div>

              {/* Amount Input */}
              <div>
                <label className="block text-xs font-semibold text-soot mb-1">
                  {t('sharedWallet.depositAmount')}
                </label>
                <div className="relative">
                  <input
                    type="number"
                    min="1"
                    step="any"
                    required
                    placeholder={t('sharedWallet.placeholder')}
                    value={amountInput}
                    onChange={(e) => setAmountInput(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-soot/15 bg-plaster-surface text-soot text-sm focus:outline-none focus:ring-2 focus:ring-soot/20"
                  />
                  <span className="absolute end-3.5 top-2.5 text-xs text-moss font-semibold pointer-events-none">
                    {t('common.sar')}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting || !amountInput || parseFloat(amountInput) <= 0}
                className="w-full py-3 rounded-xl bg-soot hover:bg-soot-light disabled:opacity-50 text-plaster text-xs font-semibold transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
              >
                {isSubmitting ? (
                  <RefreshCw size={16} className="animate-spin text-plaster" />
                ) : (
                  <>
                    <CheckCircle2 size={16} className="text-[#648099]" />
                    <span>{t('wallet.confirmDeposit')}</span>
                  </>
                )}
              </button>
            </form>
          )}

          {/* Quick Metrics Grid for B2B Allocation */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="p-4 rounded-2xl bg-plaster-dark/30 border border-soot/10 flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-[#E4F4F2] text-soot flex items-center justify-center shrink-0 border border-soot/10 shadow-2xs">
                <Users size={18} />
              </div>
              <div>
                <div className="text-xs text-moss font-medium">{t('sharedWallet.enrolled')}</div>
                <div className="text-base font-serif-display font-normal text-soot">{employeeCount} Team Members</div>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-plaster-dark/30 border border-soot/10 flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-[#E4F4F2] text-soot flex items-center justify-center shrink-0 border border-soot/10 shadow-2xs">
                <Briefcase size={18} />
              </div>
              <div>
                <div className="text-xs text-moss font-medium">{t('sharedWallet.allocated')}</div>
                <div className="text-base font-serif-display font-normal text-soot">{totalPassesAllocated} Monthly Passes</div>
              </div>
            </div>
          </div>

          {/* How Shared Wallet Works Info */}
          <div className="p-4 rounded-2xl bg-plaster-dark/20 border border-soot/10 space-y-2 text-xs text-moss">
            <div className="font-semibold text-soot flex items-center gap-1.5">
              <ShieldCheck size={15} className="text-[#4E677E]" />
              <span>{t('sharedWallet.howTitle')}</span>
            </div>
            <ul className="space-y-1.5 list-disc list-inside text-moss leading-relaxed">
              <li>{t('sharedWallet.how1')}</li>
              <li>{t('sharedWallet.how2')}</li>
              <li>{t('sharedWallet.how3')}</li>
            </ul>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 bg-plaster-dark/30 border-t border-soot/10 flex items-center justify-between text-xs text-moss">
          <span>{t('sharedWallet.billing')}</span>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-soot/5 hover:bg-soot/10 text-soot font-medium transition-colors cursor-pointer"
          >
            {t('common.close')}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
