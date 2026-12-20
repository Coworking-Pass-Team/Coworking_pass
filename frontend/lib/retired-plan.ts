/**
 * The cancelled quote-only plan (no price, no visits). The backend deletes it; this hides it while the app talks to
 * a backend that still returns it. A real plan with a price or visits never matches, whatever its name.
 */
export function isRetiredPlan(plan?: { planName?: string; totalVisitsAllowed?: number; price?: number } | null): boolean {
  return (
    plan?.planName?.trim().toLowerCase() === 'custom enterprise' &&
    Number(plan.totalVisitsAllowed) === 0 &&
    Number(plan.price) === 0
  );
}
