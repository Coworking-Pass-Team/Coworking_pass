'use client';

import { useI18n } from '@/i18n';
import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { 
  Wallet, ArrowDownLeft, ArrowUpRight, PlusCircle, MinusCircle, 
  X, ShieldCheck, RefreshCw, CheckCircle2, History 
} from 'lucide-react';
import { useApp, type WalletSnapshot } from '@/app/store';
import ListSkeleton from '@/components/ui/ListSkeleton';

interface WalletModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function WalletModal({ isOpen, onClose }: WalletModalProps) {
  const { t, dir, translateMessage } = useI18n();
  const { currentUser, walletTransactions, fetchWallet, depositToWallet, withdrawFromWallet } = useApp();
  const [activeTab, setActiveTab] = useState<'overview' | 'deposit' | 'withdraw'>('overview');
  const [amountInput, setAmountInput] = useState<string>('');
  const [descriptionInput, setDescriptionInput] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoadingWallet, setIsLoadingWallet] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [companyFunds, setCompanyFunds] = useState<Pick<WalletSnapshot, 'companyCredit' | 'companySpendLimit' | 'companySpentThisMonth'> | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (isOpen && currentUser?.id) {
      setIsLoadingWallet(true);
      fetchWallet(currentUser.id).then((w) => w && setCompanyFunds(w)).finally(() => setIsLoadingWallet(false));
    }
  }, [isOpen, currentUser?.id]);

  if (!isOpen || !currentUser || !mounted) return null;

  const currentBalance = currentUser.walletBalance || 0;

  const handleQuickAmount = (val: number) => {
    setAmountInput(val.toString());
  };

  const handleDepositSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseFloat(amountInput);
    if (isNaN(num) || num <= 0) return;

    setIsSubmitting(true);
    const res = await depositToWallet(num, descriptionInput.trim() || undefined);
    setIsSubmitting(false);

    if (res.success) {
      setAmountInput('');
      setDescriptionInput('');
      setActiveTab('overview');
    }
  };

  const handleWithdrawSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseFloat(amountInput);
    if (isNaN(num) || num <= 0) return;
    if (num > currentBalance) return;

    setIsSubmitting(true);
    const res = await withdrawFromWallet(num, descriptionInput.trim() || undefined);
    setIsSubmitting(false);

    if (res.success) {
      setAmountInput('');
      setDescriptionInput('');
      setActiveTab('overview');
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs transition-opacity animate-in fade-in duration-200" dir={dir}>
      <div className="bg-[#FFFFFF] dark:bg-[#1A1F20] w-full max-w-lg rounded-3xl shadow-2xl border border-[#132B47]/15 dark:border-white/10 overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="px-6 py-5 bg-plaster-dark/50 dark:bg-[#132B47] border-b border-[#132B47]/10 dark:border-white/10 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-accent-soft text-accent flex items-center justify-center font-bold">
              <Wallet size={20} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-soot dark:text-white">{t('wallet.title')}</h2>
              <p className="text-xs text-soot/60 dark:text-white/60">{t('wallet.subtitle')}</p>
            </div>
          </div>
          <button aria-label={t('common.close')}
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-black/5 dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/20 text-soot dark:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">

          {/* Balance Card */}
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#132B47] via-[#18456E] to-[#0D6D69] p-6 text-white shadow-xl">
            <div className="absolute top-0 end-0 w-36 h-36 bg-[#F2B03F]/15 rounded-full blur-2xl pointer-events-none" />
            <div className="flex justify-between items-start mb-4">
              <div>
                <span className="text-xs font-medium text-emerald-200/80 tracking-wide uppercase">{t('wallet.availableBalance')}</span>
                <div className="text-3xl font-extrabold mt-1 tracking-tight">
                  <span dir="ltr" className="inline-flex items-baseline gap-1.5">
                    <span className="text-lg font-semibold text-emerald-300">{t('common.sar')}</span>
                    <span>{currentBalance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                  </span>
                </div>
                {companyFunds && (companyFunds.companyCredit > 0 || companyFunds.companySpendLimit !== null) && (
                  <div className="text-[11px] text-emerald-100/80 mt-1.5 space-y-0.5" data-testid="wallet-company-funds">
                    <div>{t('wallet.companyFunds', { currency: t('common.sar'), amount: companyFunds.companyCredit.toLocaleString('en-US', { maximumFractionDigits: 2 }) })}</div>
                    {companyFunds.companySpendLimit !== null && (
                      <div>{t('wallet.companyLimit', { currency: t('common.sar'), left: Math.max(0, companyFunds.companySpendLimit - companyFunds.companySpentThisMonth).toLocaleString('en-US', { maximumFractionDigits: 2 }), limit: companyFunds.companySpendLimit.toLocaleString('en-US', { maximumFractionDigits: 2 }) })}</div>
                    )}
                  </div>
                )}
              </div>
              <button
                onClick={() => {
                  if (currentUser?.id) {
                    setIsLoadingWallet(true);
                    fetchWallet(currentUser.id).then((w) => w && setCompanyFunds(w)).finally(() => setIsLoadingWallet(false));
                  }
                }}
                disabled={isLoadingWallet}
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
                title={t('wallet.refresh')}
              >
                <RefreshCw size={16} className={isLoadingWallet ? 'animate-spin' : ''} />
              </button>
            </div>

            <div className="flex items-center gap-3 pt-3 border-t border-white/10">
              <button
                onClick={() => {
                  setActiveTab(activeTab === 'deposit' ? 'overview' : 'deposit');
                  setAmountInput('');
                  setDescriptionInput('');
                }}
                className="flex-1 py-2.5 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold transition-all flex items-center justify-center gap-2 shadow-md cursor-pointer"
              >
                <PlusCircle size={16} />
                <span>{t('wallet.topUp')}</span>
              </button>
              <button
                onClick={() => {
                  setActiveTab(activeTab === 'withdraw' ? 'overview' : 'withdraw');
                  setAmountInput('');
                  setDescriptionInput('');
                }}
                className="flex-1 py-2.5 px-4 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <MinusCircle size={16} />
                <span>{t('wallet.withdraw')}</span>
              </button>
            </div>
          </div>

          {/* Form Tabs for Deposit / Withdraw */}
          {activeTab === 'deposit' && (
            <form onSubmit={handleDepositSubmit} className="bg-emerald-500/5 dark:bg-emerald-500/10 border border-emerald-500/20 rounded-2xl p-5 space-y-4 animate-in slide-in-from-top-2 duration-200">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-emerald-900 dark:text-emerald-300 flex items-center gap-2">
                  <PlusCircle size={16} />
                  {t('wallet.topUpBalance')}
                </h3>
                <button
                  type="button"
                  onClick={() => setActiveTab('overview')}
                  className="text-xs text-soot/60 dark:text-white/60 hover:underline"
                >
                  {t('common.cancel')}
                </button>
              </div>

              {/* Quick Amount Buttons */}
              <div>
                <label className="block text-xs font-semibold text-soot/70 dark:text-white/70 mb-2">{translateMessage('Quick Amounts (‎⃁)')}</label>
                <div className="grid grid-cols-4 gap-2">
                  {[50, 100, 250, 500].map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => handleQuickAmount(val)}
                      className={`py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                        amountInput === val.toString()
                          ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                          : 'bg-white dark:bg-white/5 border-soot/15 text-soot dark:text-white hover:border-emerald-500'
                      }`}
                    >
                      {t('wallet.quickAmount', { amount: val })}
                    </button>
                  ))}
                </div>
              </div>

              {/* Amount Input */}
              <div>
                <label className="block text-xs font-semibold text-soot/70 dark:text-white/70 mb-1">{translateMessage('Amount (‎⃁)')}</label>
                <input
                  type="number"
                  min="1"
                  step="any"
                  required
                  placeholder={t('wallet.enterAmount')}
                  value={amountInput}
                  onChange={(e) => setAmountInput(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-soot/15 dark:border-white/15 bg-white dark:bg-[#0D1F35] text-soot dark:text-white text-sm focus:outline-none focus:border-emerald-500"
                />
              </div>

              {/* Description Input */}
              <div>
                <label className="block text-xs font-semibold text-soot/70 dark:text-white/70 mb-1">{translateMessage('Description / Notes (Optional)')}</label>
                <input
                  type="text"
                  placeholder={t('wallet.notesTopUp')}
                  value={descriptionInput}
                  onChange={(e) => setDescriptionInput(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-soot/15 dark:border-white/15 bg-white dark:bg-[#0D1F35] text-soot dark:text-white text-sm focus:outline-none focus:border-emerald-500"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting || !amountInput || parseFloat(amountInput) <= 0}
                className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
              >
                {isSubmitting ? (
                  <RefreshCw size={16} className="animate-spin" />
                ) : (
                  <>
                    <CheckCircle2 size={16} />
                    <span>{t('wallet.confirmDeposit')}</span>
                  </>
                )}
              </button>
            </form>
          )}

          {activeTab === 'withdraw' && (
            <form onSubmit={handleWithdrawSubmit} className="bg-amber-500/5 dark:bg-amber-500/10 border border-amber-500/20 rounded-2xl p-5 space-y-4 animate-in slide-in-from-top-2 duration-200">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-amber-900 dark:text-amber-300 flex items-center gap-2">
                  <MinusCircle size={16} />
                  {t('wallet.withdrawFunds')}
                </h3>
                <button
                  type="button"
                  onClick={() => setActiveTab('overview')}
                  className="text-xs text-soot/60 dark:text-white/60 hover:underline"
                >
                  {t('common.cancel')}
                </button>
              </div>

              {/* Amount Input */}
              <div>
                <label className="block text-xs font-semibold text-soot/70 dark:text-white/70 mb-1">{translateMessage('Amount to Withdraw (‎⃁)')}</label>
                <input
                  type="number"
                  min="1"
                  max={currentBalance}
                  step="any"
                  required
                  placeholder={t('wallet.availablePlaceholder', { amount: currentBalance })}
                  value={amountInput}
                  onChange={(e) => setAmountInput(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-soot/15 dark:border-white/15 bg-white dark:bg-[#0D1F35] text-soot dark:text-white text-sm focus:outline-none focus:border-amber-500"
                />
              </div>

              {/* Description Input */}
              <div>
                <label className="block text-xs font-semibold text-soot/70 dark:text-white/70 mb-1">{t('wallet.notes')}</label>
                <input
                  type="text"
                  placeholder={t('wallet.notesWithdraw')}
                  value={descriptionInput}
                  onChange={(e) => setDescriptionInput(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-soot/15 dark:border-white/15 bg-white dark:bg-[#0D1F35] text-soot dark:text-white text-sm focus:outline-none focus:border-amber-500"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting || !amountInput || parseFloat(amountInput) <= 0 || parseFloat(amountInput) > currentBalance}
                className="w-full py-3 rounded-xl bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white text-xs font-bold transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
              >
                {isSubmitting ? (
                  <RefreshCw size={16} className="animate-spin" />
                ) : (
                  <>
                    <CheckCircle2 size={16} />
                    <span>{t('wallet.confirmWithdrawal')}</span>
                  </>
                )}
              </button>
            </form>
          )}

          {/* Transactions History List */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-soot dark:text-white flex items-center gap-2">
                <History size={16} className="text-moss" />
                {t('wallet.recentTransactions')}
              </h3>
              <span className="text-xs text-soot/60 dark:text-white/60 font-medium">
                {t(walletTransactions.length === 1 ? 'wallet.transactionsCount' : 'wallet.transactionsCountMany', { count: walletTransactions.length })}
              </span>
            </div>

            {walletTransactions.length === 0 && isLoadingWallet ? (
              <ListSkeleton rows={3} compact label={t('common.loading')} />
            ) : walletTransactions.length === 0 ? (
              <div className="p-8 text-center bg-white/50 dark:bg-white/5 rounded-2xl border border-dashed border-soot/15 dark:border-white/10">
                <Wallet className="mx-auto mb-2 text-soot/30 dark:text-white/30" size={32} />
                <p className="text-xs text-soot/60 dark:text-white/60 font-medium">{t('wallet.noTransactions')}</p>
              </div>
            ) : (
              <div className="space-y-2.5 max-h-60 overflow-y-auto ps-1">
                {walletTransactions.map((tx) => {
                  const txTypeUpper = (tx.type || '').toString().toUpperCase();
                  const descRaw = tx.description || '';
                  const descLower = descRaw.toLowerCase();

                  const isPositive =
                    txTypeUpper === 'DEPOSIT' ||
                    txTypeUpper === 'REFUND' ||
                    descLower.includes('refund') ||
                    descLower.includes('استرجاع') ||
                    descLower.includes('إيداع') ||
                    descLower.includes('top-up');

                  const isRefund = txTypeUpper === 'REFUND' || descLower.includes('refund') || descLower.includes('استرجاع');
                  const isDeposit = txTypeUpper === 'DEPOSIT' || descLower.includes('top-up') || descLower.includes('إيداع');

                  let formattedDesc = descRaw;
                  if (!formattedDesc) {
                    formattedDesc = isDeposit ? t('wallet.descTopUp') : isRefund ? t('wallet.descRefund') : t('wallet.descWithdrawal');
                  } else {
                    formattedDesc = formattedDesc
                      .replace(/شحن رصيد المحفظة/g, 'Wallet Top-up')
                      .replace(/خصم من المحفظة/g, 'Wallet Withdrawal')
                      .replace(/استرجاع مبلغ الحجز الملغى/g, 'Refund for cancelled booking')
                      .replace(/استرجاع حجز/g, 'Booking refund')
                      .replace(/إيداع/g, 'Deposit')
                      .replace(/سحب/g, 'Withdrawal');
                  }

                  const displayBalanceAfter = Math.abs(tx.balanceAfter || 0);

                  return (
                    <div
                      key={tx.id}
                      className="p-3.5 rounded-xl bg-white dark:bg-[#202627] border border-soot/10 dark:border-white/10 flex items-center justify-between shadow-2xs hover:shadow-xs transition-shadow"
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                          isDeposit 
                            ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' 
                            : isRefund
                            ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400'
                            : 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
                        }`}>
                          {isPositive ? <ArrowDownLeft size={18} /> : <ArrowUpRight size={18} />}
                        </div>
                        <div>
                          <div className="text-xs font-bold text-soot dark:text-white">
                            {translateMessage(formattedDesc)}
                          </div>
                          <div className="text-[10px] text-soot/50 dark:text-white/50 flex items-center gap-2 mt-0.5">
                            <span>{new Date(tx.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                            {tx.referenceId && <span className="font-mono">#{tx.referenceId.slice(-8)}</span>}
                          </div>
                        </div>
                      </div>

                      <div className="text-end">
                        <div className={`text-sm font-extrabold ${
                          isPositive ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                        }`}>
                          {isPositive ? '+' : '-'}{tx.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })} ‎⃁
                        </div>
                        <div className="text-[10px] text-soot/50 dark:text-white/50">
                          Balance after: {t('common.sar')} {displayBalanceAfter.toLocaleString('en-US')}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-plaster-dark/40 dark:bg-[#132B47] border-t border-[#132B47]/10 dark:border-white/10 flex items-center justify-between text-xs text-soot/60 dark:text-white/60 shrink-0">
          <div className="flex items-center gap-1.5">
            <ShieldCheck size={14} className="text-emerald-600 dark:text-emerald-400" />
            <span>{t('wallet.secure')}</span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-soot/10 dark:bg-white/10 hover:bg-soot/20 dark:hover:bg-white/20 text-soot dark:text-white font-semibold transition-colors cursor-pointer"
          >
            {t('common.close')}
          </button>
        </div>

      </div>
    </div>,
    document.body
  );
}
