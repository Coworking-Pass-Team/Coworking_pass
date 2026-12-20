'use client';

import { useI18n } from '@/i18n';
import React, { useState, useEffect } from 'react';
import { 
  CreditCard, 
  Plus, 
  CheckCircle2, 
  Users, 
  Building2, 
  Sparkles, 
  Calendar, 
  AlertCircle,
  RefreshCw,
  Search,
  Tag,
  Edit3,
  Trash2
} from 'lucide-react';
import { useApp } from '@/app/store';
import { 
  getMembershipPlansApi, 
  createMembershipPlanApi, 
  updateMembershipPlanApi,
  deleteMembershipPlanApi,
  MembershipPlan 
} from '@/services/api';
import Modal from '@/components/ui/Modal';
import PriceTag from '@/components/ui/PriceTag';
import { PortalHero, SegmentTabs, Toolbar, heroGhostBtn, heroPrimaryBtn, portalPageClass, toolbarInputClass } from '@/components/ui/PortalKit';

export default function MembershipPlansAdmin({ embedded = false }: { embedded?: boolean } = {}) {
  const { t, translateMessage, formatDate } = useI18n();
  const { showToast } = useApp();
  const [plans, setPlans] = useState<MembershipPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState<'ALL' | 'B2C' | 'B2B'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Create Modal State
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [planName, setPlanName] = useState('');
  const [planType, setPlanType] = useState<'B2C' | 'B2B'>('B2C');
  const [totalVisitsAllowed, setTotalVisitsAllowed] = useState<number | ''>(30);
  const [price, setPrice] = useState<number | ''>(1500);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  // Edit Modal State
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingPlanId, setEditingPlanId] = useState<string | null>(null);
  const [editPlanName, setEditPlanName] = useState('');
  const [editPlanType, setEditPlanType] = useState<'B2C' | 'B2B'>('B2C');
  const [editTotalVisitsAllowed, setEditTotalVisitsAllowed] = useState<number | ''>(30);
  const [editPrice, setEditPrice] = useState<number | ''>(1500);
  const [editSubmitting, setEditSubmitting] = useState(false);
  const [editFormError, setEditFormError] = useState('');

  const fetchPlans = async () => {
    setLoading(true);
    const res = await getMembershipPlansApi();
    if (res.success && res.data) {
      setPlans(res.data);
    } else {
      showToast(res.error || 'Failed to fetch membership plans', 'error');
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchPlans();
  }, []);

  const handleCreatePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!planName.trim()) {
      setFormError('Please provide a descriptive plan name.');
      return;
    }
    if (!totalVisitsAllowed || Number(totalVisitsAllowed) <= 0) {
      setFormError('Please enter a valid number of allowed visits.');
      return;
    }
    if (price === '' || Number(price) < 0) {
      setFormError('Please enter a valid price in ‎⃁.');
      return;
    }

    setSubmitting(true);

    const result = await createMembershipPlanApi({
      planName: planName.trim(),
      type: planType,
      totalVisitsAllowed: Number(totalVisitsAllowed),
      price: Number(price),
    });

    if (result.success && result.data) {
      showToast(`Membership plan "${result.data.planName}" created successfully!`, 'success');
      setPlans(prev => [result.data!, ...prev]);
      setIsCreateModalOpen(false);
      setPlanName('');
      setPlanType('B2C');
      setTotalVisitsAllowed(30);
      setPrice(1500);
    } else {
      setFormError(result.error || 'Failed to create membership plan.');
    }

    setSubmitting(false);
  };

  const handleOpenEdit = (plan: MembershipPlan) => {
    setEditingPlanId(plan.id);
    setEditPlanName(plan.planName);
    setEditPlanType(plan.type === 'B2B' ? 'B2B' : 'B2C');
    setEditTotalVisitsAllowed(plan.totalVisitsAllowed);
    setEditPrice(plan.price);
    setEditFormError('');
    setIsEditModalOpen(true);
  };

  const handleUpdatePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPlanId) return;
    setEditFormError('');

    if (!editPlanName.trim()) {
      setEditFormError('Plan name is required.');
      return;
    }
    if (!editTotalVisitsAllowed || Number(editTotalVisitsAllowed) <= 0) {
      setEditFormError('Allowed visits must be greater than 0.');
      return;
    }
    if (editPrice === '' || Number(editPrice) < 0) {
      setEditFormError('Price must be a valid positive amount.');
      return;
    }

    setEditSubmitting(true);

    const result = await updateMembershipPlanApi(editingPlanId, {
      planName: editPlanName.trim(),
      type: editPlanType,
      totalVisitsAllowed: Number(editTotalVisitsAllowed),
      price: Number(editPrice),
    });

    if (result.success && result.data) {
      showToast(`Plan "${result.data.planName}" updated successfully!`, 'success');
      setPlans(prev => prev.map(p => p.id === editingPlanId ? result.data! : p));
      setIsEditModalOpen(false);
      setEditingPlanId(null);
    } else {
      setEditFormError(result.error || 'Failed to update plan.');
    }

    setEditSubmitting(false);
  };

  const handleDeletePlan = async (plan: MembershipPlan) => {
    if (!window.confirm(t('admin.plans.deleteConfirm', { name: translateMessage(plan.planName) }))) return;

    const res = await deleteMembershipPlanApi(plan.id);
    if (res.success) {
      showToast(`Plan "${plan.planName}" deleted successfully`, 'info');
      setPlans(prev => prev.filter(p => p.id !== plan.id));
    } else {
      showToast(res.error || 'Failed to delete plan', 'error');
    }
  };

  const filteredPlans = plans.filter(p => {
    const matchesType = filterType === 'ALL' || p.type === filterType;
    const matchesSearch = p.planName.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesType && matchesSearch;
  });

  return (
    <div className={embedded ? 'space-y-6' : portalPageClass}>
      <PortalHero
        variant={embedded ? 'panel' : 'hero'}
        icon={CreditCard}
        eyebrow={t('admin.mp.productCatalog')}
        title={t('admin.mp.membershipPlans')}
        subtitle={t('admin.mp.configureB2cIndividualPassesAnd')}
        actions={
          <>
            <button type="button" onClick={fetchPlans} className={heroGhostBtn} title={t('admin.mp.refreshPlansList')} aria-label={t('admin.mp.refreshPlansList')}>
              <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
            </button>
            <button type="button" onClick={() => setIsCreateModalOpen(true)} className={heroPrimaryBtn}>
              <Plus size={16} />
              <span>{t('admin.mp.createPlan')}</span>
            </button>
          </>
        }
        stats={[
          { key: 'all', icon: Tag, label: translateMessage('All Audiences'), value: plans.length, onClick: () => setFilterType('ALL'), active: filterType === 'ALL' },
          { key: 'b2c', icon: Users, label: translateMessage('B2C (Individual)'), value: plans.filter(p => p.type !== 'B2B').length, onClick: () => setFilterType('B2C'), active: filterType === 'B2C' },
          { key: 'b2b', icon: Building2, label: translateMessage('B2B (Corporate)'), value: plans.filter(p => p.type === 'B2B').length, onClick: () => setFilterType('B2B'), active: filterType === 'B2B' },
          { key: 'top', icon: Sparkles, label: t('portal.mp.topPrice'), value: <PriceTag amount={plans.reduce((m, p) => Math.max(m, Number(p.price) || 0), 0)} />, accent: 'gold' },
        ]}
      />

      <Toolbar className="md:justify-between">
        <SegmentTabs
          className="border-0 shadow-none p-0 bg-transparent"
          ariaLabel={t('admin.mp.membershipPlans')}
          items={(['ALL', 'B2C', 'B2B'] as const).map(k => ({ id: k, label: k === 'ALL' ? translateMessage('All Audiences') : k === 'B2C' ? translateMessage('B2C (Individual)') : translateMessage('B2B (Corporate)') }))}
          value={filterType}
          onChange={setFilterType}
        />
        <div className="relative w-full md:w-72">
          <Search size={14} className="absolute start-3.5 top-1/2 -translate-y-1/2 text-moss pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('admin.mp.searchPlans')}
            className={toolbarInputClass}
          />
        </div>
      </Toolbar>

      {/* Plans Grid */}
      {loading && plans.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-[1.25rem] border border-soot/[0.08]">
          <RefreshCw size={24} className="animate-spin text-moss mx-auto mb-2" />
          <p className="text-xs text-moss font-medium">{t('admin.mp.loadingMembershipPlans')}</p>
        </div>
      ) : filteredPlans.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-[1.25rem] border border-dashed border-soot/15">
          <span className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-accent-soft text-eucalyptus-dark"><Tag size={24} aria-hidden="true" /></span>
          <h3 className="text-base font-semibold text-soot">{t('admin.mp.noMembershipPlansFound')}</h3>
          <p className="text-xs text-moss mt-1">{translateMessage('Try adjusting your search query or click "Create Plan" above.')}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredPlans.map(plan => {
            const isB2B = plan.type === 'B2B';
            return (
              <article
                key={plan.id}
                className="group flex flex-col overflow-hidden rounded-[1.5rem] border border-soot/[0.08] bg-white shadow-[0_1px_2px_rgba(19,43,71,0.04)] transition-all hover:-translate-y-0.5 hover:shadow-ambient"
              >
                <div className={`relative overflow-hidden p-5 text-white ${isB2B ? 'ui-hero-gradient' : 'bg-gradient-to-br from-eucalyptus to-eucalyptus-dark'}`}>
                  <span aria-hidden="true" className="pointer-events-none absolute -top-14 -end-14 h-36 w-36 rounded-full border border-white/15" />
                  <div className="relative flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 border border-white/20 px-2.5 py-0.5 text-[11px] font-semibold">
                      {isB2B ? <Building2 size={12} /> : <Users size={12} />}
                      <span>{translateMessage(plan.type)} {translateMessage(isB2B ? 'Corporate' : 'Individual')}</span>
                    </span>
                    <div className="flex items-center gap-1">
                      <button type="button" onClick={() => handleOpenEdit(plan)} className="rounded-lg p-1.5 text-white/80 hover:bg-white/15 hover:text-white transition-colors cursor-pointer" title={t('admin.mp.editPlanPut')} aria-label={t('admin.mp.editPlanPut')}>
                        <Edit3 size={14} />
                      </button>
                      <button type="button" onClick={() => handleDeletePlan(plan)} className="rounded-lg p-1.5 text-white/80 hover:bg-white/15 hover:text-white transition-colors cursor-pointer" title={t('admin.mp.deletePlan')} aria-label={t('admin.mp.deletePlan')}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                  <h3 className="relative mt-4 text-lg font-semibold leading-snug">{translateMessage(plan.planName)}</h3>
                  <div className="relative mt-2 flex items-baseline gap-1.5">
                    <span className="text-3xl font-semibold"><PriceTag amount={Number(plan.price) || 0} /></span>
                    <span className="text-xs text-white/70">{t('admin.mp.plan')}</span>
                  </div>
                </div>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <dl className="space-y-2.5 text-xs text-moss">
                    <div className="flex items-center justify-between gap-3">
                      <dt>{t('admin.mp.totalVisitsAllowed')}</dt>
                      <dd className="font-semibold text-soot">{translateMessage(`${plan.totalVisitsAllowed} visits`)}</dd>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <dt>{t('admin.mp.networkAccess')}</dt>
                      <dd className="font-semibold text-eucalyptus-dark">{t('admin.mp.allPartnerSpaces')}</dd>
                    </div>
                  </dl>
                  <div className="mt-5 flex items-center justify-between border-t border-soot/[0.06] pt-3 text-[11px] text-moss">
                    <span className="inline-flex items-center gap-1 rounded-full bg-accent-soft px-2 py-0.5 font-semibold text-eucalyptus-dark">
                      <CheckCircle2 size={12} />
                      {t('admin.mp.activeInApi')}
                    </span>
                    <span className="font-mono text-moss/70" dir="ltr">#{plan.id.slice(0, 8)}</span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Create Plan Modal */}
      <Modal
        open={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title={t('admin.mp.createNewMembershipPlan')}
        subtitle="POST http://localhost:3001/api/membership-plans"
      >
        <form onSubmit={handleCreatePlan} className="space-y-4 pt-2">
          {formError && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs font-medium flex items-center gap-2">
              <AlertCircle size={15} className="shrink-0" />
              <span>{translateMessage(formError)}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-soot mb-1">
              {t('admin.mp.planName')} <span className="text-rose-600">*</span>
            </label>
            <input
              type="text"
              value={planName}
              onChange={(e) => setPlanName(e.target.value)}
              placeholder={t('admin.mp.eGExecutiveQuarterlyPass')}
              className="w-full px-3.5 py-2.5 rounded-xl border border-soot/15 text-soot text-sm focus:outline-none focus:ring-2 focus:ring-eucalyptus shadow-2xs"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-soot mb-1">
                {t('admin.mp.audienceType')} <span className="text-rose-600">*</span>
              </label>
              <select
                value={planType}
                onChange={(e) => setPlanType(e.target.value as 'B2C' | 'B2B')}
                className="w-full px-3.5 py-2.5 rounded-xl border border-soot/15 text-soot text-sm bg-white focus:outline-none focus:ring-2 focus:ring-eucalyptus shadow-2xs"
              >
                <option value="B2C">{t('admin.mp.b2cIndividualMember')}</option>
                <option value="B2B">{t('admin.mp.b2bCorporateTeam')}</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-soot mb-1">
                {t('admin.mp.totalAllowedVisits')} <span className="text-rose-600">*</span>
              </label>
              <input
                type="number"
                min="1"
                value={totalVisitsAllowed}
                onChange={(e) => setTotalVisitsAllowed(e.target.value ? Number(e.target.value) : '')}
                placeholder={t('admin.mp.eG30')}
                className="w-full px-3.5 py-2.5 rounded-xl border border-soot/15 text-soot text-sm focus:outline-none focus:ring-2 focus:ring-eucalyptus shadow-2xs"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-soot mb-1">
              {t('admin.mp.priceSar')} <span className="text-rose-600">*</span>
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 start-0 ps-3.5 flex items-center text-xs text-moss font-semibold pointer-events-none">
                ‎⃁
              </span>
              <input
                type="number"
                min="0"
                step="0.01"
                value={price}
                onChange={(e) => setPrice(e.target.value ? Number(e.target.value) : '')}
                placeholder="1500"
                className="w-full ps-12 pe-3.5 py-2.5 rounded-xl border border-soot/15 text-soot text-sm focus:outline-none focus:ring-2 focus:ring-eucalyptus shadow-2xs"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-soot/10 mt-6">
            <button
              type="button"
              onClick={() => setIsCreateModalOpen(false)}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold text-moss hover:text-soot hover:bg-soot/5 transition-colors cursor-pointer"
            >
              {t('admin.mp.cancel')}
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="btn-primary py-2.5 px-5 text-xs sm:text-sm flex items-center gap-2 shadow-xs cursor-pointer disabled:opacity-50"
            >
              {submitting ? (
                <span>{t('admin.mp.creatingPlan')}</span>
              ) : (
                <>
                  <Plus size={15} />
                  <span>{t('admin.mp.createPlan')}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </Modal>

      {/* Edit Plan Modal */}
      <Modal
        open={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title={t('admin.mp.updateMembershipPlan')}
        subtitle={`PUT http://localhost:3001/api/membership-plans/${editingPlanId || ''}`}
      >
        <form onSubmit={handleUpdatePlan} className="space-y-4 pt-2">
          {editFormError && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs font-medium flex items-center gap-2">
              <AlertCircle size={15} className="shrink-0" />
              <span>{translateMessage(editFormError)}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-soot mb-1">
              {t('admin.mp.planName')} <span className="text-rose-600">*</span>
            </label>
            <input
              type="text"
              value={editPlanName}
              onChange={(e) => setEditPlanName(e.target.value)}
              placeholder={t('admin.mp.eGExecutiveQuarterlyPass')}
              className="w-full px-3.5 py-2.5 rounded-xl border border-soot/15 text-soot text-sm focus:outline-none focus:ring-2 focus:ring-eucalyptus shadow-2xs"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-soot mb-1">
                {t('admin.mp.audienceType')} <span className="text-rose-600">*</span>
              </label>
              <select
                value={editPlanType}
                onChange={(e) => setEditPlanType(e.target.value as 'B2C' | 'B2B')}
                className="w-full px-3.5 py-2.5 rounded-xl border border-soot/15 text-soot text-sm bg-white focus:outline-none focus:ring-2 focus:ring-eucalyptus shadow-2xs"
              >
                <option value="B2C">{t('admin.mp.b2cIndividualMember')}</option>
                <option value="B2B">{t('admin.mp.b2bCorporateTeam')}</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-soot mb-1">
                {t('admin.mp.totalAllowedVisits')} <span className="text-rose-600">*</span>
              </label>
              <input
                type="number"
                min="1"
                value={editTotalVisitsAllowed}
                onChange={(e) => setEditTotalVisitsAllowed(e.target.value ? Number(e.target.value) : '')}
                placeholder={t('admin.mp.eG30')}
                className="w-full px-3.5 py-2.5 rounded-xl border border-soot/15 text-soot text-sm focus:outline-none focus:ring-2 focus:ring-eucalyptus shadow-2xs"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-soot mb-1">
              {t('admin.mp.priceSar')} <span className="text-rose-600">*</span>
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 start-0 ps-3.5 flex items-center text-xs text-moss font-semibold pointer-events-none">
                ‎⃁
              </span>
              <input
                type="number"
                min="0"
                step="0.01"
                value={editPrice}
                onChange={(e) => setEditPrice(e.target.value ? Number(e.target.value) : '')}
                placeholder="1500"
                className="w-full ps-12 pe-3.5 py-2.5 rounded-xl border border-soot/15 text-soot text-sm focus:outline-none focus:ring-2 focus:ring-eucalyptus shadow-2xs"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-soot/10 mt-6">
            <button
              type="button"
              onClick={() => setIsEditModalOpen(false)}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold text-moss hover:text-soot hover:bg-soot/5 transition-colors cursor-pointer"
            >
              {t('admin.mp.cancel')}
            </button>
            <button
              type="submit"
              disabled={editSubmitting}
              className="btn-primary py-2.5 px-5 text-xs sm:text-sm flex items-center gap-2 shadow-xs cursor-pointer disabled:opacity-50"
            >
              {editSubmitting ? (
                <span>{t('admin.mp.savingChanges')}</span>
              ) : (
                <>
                  <CheckCircle2 size={15} />
                  <span>{t('admin.mp.savePlanChanges')}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
