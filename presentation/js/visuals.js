/* Reversible step strips paired with the 3D UX sculptures (Page 5.1 & 5.2). */
window.SceneVisuals = function (page, step, mount) {
  if (page !== 5) return null;
  const steps = step === 0
    ? [['01', 'بحث'], ['02', 'مقارنة'], ['03', 'حجز'], ['04', 'دخول QR']]
    : [['01', 'توثيق CR'], ['02', 'نشر المساحة'], ['03', 'مسح QR'], ['04', 'تسوية شهرية']];
  const bar = document.createElement('div');
  bar.className = 'steps-strip';
  const nodes = [];
  steps.forEach(([num, label], idx) => {
    const node = document.createElement('div');
    node.className = 'step-node';
    const b = document.createElement('b'); b.textContent = num;
    const s = document.createElement('span'); s.textContent = label;
    node.append(b, s); bar.append(node); nodes.push(node);
    if (idx < steps.length - 1) {
      const arrow = document.createElement('span');
      arrow.className = 'step-arrow'; arrow.textContent = '←';
      bar.append(arrow);
    }
  });
  mount.append(bar);
  return Deck.watch({progress: 0}, ({progress}) => {
    const lit = Math.ceil(progress * nodes.length);
    nodes.forEach((n, idx) => n.classList.toggle('active', idx < lit));
  });
};
