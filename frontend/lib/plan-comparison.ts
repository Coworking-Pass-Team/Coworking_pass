/**
 * The comparison matrix of the packages page. Each row says, per package id, whether a feature is included (true / false)
 * or gives a short value (a label from pricing.compare.values, optionally with a number, or the package's own tier text).
 * Row and value labels live in the i18n dictionaries (pricing.compare.rows.* / pricing.compare.values.*).
 */
export type ComparisonCell =
  | boolean
  | { value: 'standard' | 'priority' | 'unlimited' }
  | { value: 'hoursPerMonth' | 'perMonth'; count: number }
  | { value: 'bestFor'; plan: string }
  | { value: 'tier' }
  | { value: 'price' };

export interface ComparisonRow {
  id: string;
  /** Rows that show the priority and benefits of each package are visually emphasized */
  emphasis?: boolean;
  cells: Record<string, ComparisonCell>;
}

export const INDIVIDUAL_COMPARISON: ComparisonRow[] = [
  { id: 'bestFor', cells: { day: { value: 'bestFor', plan: 'day' }, monthly: { value: 'bestFor', plan: 'monthly' }, yearly: { value: 'bestFor', plan: 'yearly' } } },
  { id: 'priority', emphasis: true, cells: { day: { value: 'standard' }, monthly: { value: 'priority' }, yearly: { value: 'priority' } } },
  { id: 'network', cells: { day: true, monthly: true, yearly: true } },
  { id: 'sharedHours', emphasis: true, cells: { day: false, monthly: { value: 'hoursPerMonth', count: 8 }, yearly: { value: 'hoursPerMonth', count: 12 } } },
  { id: 'privateOffices', cells: { day: false, monthly: false, yearly: false } },
  { id: 'guestPasses', emphasis: true, cells: { day: false, monthly: { value: 'perMonth', count: 2 }, yearly: { value: 'perMonth', count: 5 } } },
  { id: 'directory', cells: { day: false, monthly: true, yearly: true } },
  { id: 'phoneBooths', cells: { day: false, monthly: true, yearly: true } },
  { id: 'locker', cells: { day: false, monthly: false, yearly: true } },
  { id: 'businessAddress', cells: { day: false, monthly: false, yearly: true } },
  { id: 'annualSavings', cells: { day: false, monthly: false, yearly: true } },
];

export const CORPORATE_COMPARISON: ComparisonRow[] = [
  { id: 'bestFor', cells: { team: { value: 'bestFor', plan: 'team' }, business: { value: 'bestFor', plan: 'business' } } },
  { id: 'members', cells: { team: { value: 'tier' }, business: { value: 'tier' } } },
  { id: 'priority', emphasis: true, cells: { team: { value: 'standard' }, business: { value: 'priority' } } },
  { id: 'sharedHours', emphasis: true, cells: { team: { value: 'hoursPerMonth', count: 10 }, business: { value: 'unlimited' } } },
  { id: 'privateOffices', cells: { team: false, business: false } },
  { id: 'hrDashboard', cells: { team: true, business: true } },
  { id: 'companyWallet', cells: { team: true, business: true } },
  { id: 'accountManager', emphasis: true, cells: { team: false, business: true } },
  { id: 'customBilling', cells: { team: false, business: true } },
  { id: 'multiCity', cells: { team: false, business: true } },
  { id: 'sla', cells: { team: false, business: true } },
];
