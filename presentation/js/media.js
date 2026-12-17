/* Real Muttaka screenshots, comparison cards, 4-screen mobile fan, and live scannable QR card. */
window.SceneMedia = (function () {
  const shots = {
    '2:1': {kind:'photo', src:'workspace-hero', tag:'سعة قائمة تنتظر من يراها', label:'مساحة عمل مشتركة'},
    '4:1': {kind:'market', label:'مقارنة سوق مساحات العمل ونموذج الإيراد'},
    '4:2': {kind:'swot', label:'تحليل SWOT لمنصة مُتَّكَأ: نقاط القوة والضعف والفرص والتهديدات'},
    '6:0': {kind:'combo', src:'desktop-home', phone:'mobile-home', label:'واجهة الويب والجوال لمنصة مُتَّكَأ'},
    '6:1': {kind:'fan4', label:'شاشات الجوال الأربع لمنصة مُتَّكَأ'},
    '7:0': {kind:'qr', label:'رمز QR للوصول المباشر إلى منصة مُتَّكَأ'}
  };
  const path = name => 'assets/screens/' + name + '.jpg';
  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  }
  function image(src, alt) {
    const img = new Image();
    img.src = src; img.alt = alt || ''; img.decoding = 'async';
    return img;
  }
  function browser(name, alt) {
    const f = el('figure', 'shot frame-browser'), bar = el('div', 'bar'), view = el('div', 'view');
    bar.append(el('i'), el('i'), el('i'), el('span', '', 'coworking-pass-sa.vercel.app'));
    view.append(image(path(name), alt)); f.append(bar, view); f.style.margin = '0';
    return {frame: f, view};
  }
  function phone(name, alt) {
    const f = el('figure', 'shot frame-phone'), view = el('div', 'view');
    view.append(image(path(name), alt)); f.append(view); f.style.margin = '0';
    return {frame: f, view};
  }
  function marketCard() {
    const card = el('div', 'market-card float-3d');
    const head = el('div', 'market-head');
    head.append(el('h3', '', 'مقارنة النموذج التشغيلي'), el('span', '', 'B2B2C Aggregator'));
    const table = el('table', 'cmp-table');
    table.innerHTML =
      '<thead><tr><th>المعيار</th><th>المزوّد التقليدي</th><th class="hi">منصة مُتَّكَأ</th></tr></thead>' +
      '<tbody>' +
      '<tr><td>حرية المواقع</td><td>مقر واحد مقيّد (Lock-in)</td><td class="hi">شبكة شركاء في عدة مدن</td></tr>' +
      '<tr><td>المرونة والعقود</td><td>عقود طويلة والتزام ثابت</td><td class="hi">يومي · شهري · سنوي + Pass</td></tr>' +
      '<tr><td>الاسترداد المالي</td><td>5 إلى 14 يوم عمل (بنكي)</td><td class="hi">فوري للمحفظة (0 ثانية)</td></tr>' +
      '<tr><td>حسابات الشركات</td><td>تفاوض وفواتير متفرقة</td><td class="hi">محفظة شركات مشتركة موحّدة</td></tr>' +
      '</tbody>';
    const rev = el('div', 'rev-row');
    [
      ['15%', 'عمولة الحجز المباشر'],
      ['Universal Pass', 'اشتراكات أفراد وشركات'],
      ['باقات الساعات', 'قاعات الاجتماعات والمسارح']
    ].forEach(([val, desc]) => {
      const box = el('div', 'rev-box');
      box.append(el('b', '', val), el('span', '', desc));
      rev.append(box);
    });
    card.append(head, table, rev);
    return card;
  }
  function swotCard() {
    const card = el('div', 'swot-card');
    const head = el('div', 'swot-head');
    head.append(el('h3', '', 'تحليل SWOT · مُتَّكَأ'), el('span', '', 'الصف الأول عوامل داخلية · الصف الثاني عوامل خارجية'));
    const grid = el('div', 'swot-grid');
    [
      ['s', 'S', 'نقاط القوة', 'Strengths', [
        'نموذج مزدوج يجمع العضوية الشاملة والحجز المباشر',
        'استرداد فوري للمحفظة خلال 0 ثانية',
        'تزامن لحظي للسعة ودخول بـ QR',
        'شركاء موثّقون بالسجل التجاري (CR)',
        'واجهة ثنائية اللغة: العربية والإنجليزية'
      ]],
      ['w', 'W', 'نقاط الضعف', 'Weaknesses', [
        'بناء شبكة شركاء واسعة عند الإطلاق لتوازن العرض والطلب',
        'الاعتماد على تحديث الشركاء لبيانات التوافر',
        'منصة ناشئة تحتاج بناء الثقة والوعي بالسوق'
      ]],
      ['o', 'O', 'الفرص', 'Opportunities', [
        'نمو العمل الهجين والشركات الناشئة ضمن رؤية 2030',
        'توجّه الشركات لحلول B2B مرنة بدل العقود السنوية',
        'سهولة التوسع بين مدن المملكة الرئيسية'
      ]],
      ['t', 'T', 'التهديدات', 'Threats', [
        'منافسة سلاسل المساحات الكبرى وتطبيقاتها',
        'حساسية الأسعار وضغط الهوامش',
        'تحوّل العميل للحجز المباشر مع الشريك، وتحدّ منه العضوية والمحفظة ونقاط الولاء'
      ]]
    ].forEach(([cls, letter, title, en, items]) => {
      const q = el('section', 'swot-q swot-' + cls), top = el('header'), names = el('div', 'swot-name');
      names.append(el('h4', '', title), el('small', '', en));
      top.append(el('b', 'swot-letter', letter), names);
      const ul = el('ul');
      items.forEach(item => ul.append(el('li', '', item)));
      q.append(top, ul); grid.append(q);
    });
    card.append(head, grid);
    return card;
  }
  function fan4() {
    const wrap = el('div', 'fan4');
    const screens = [
      ['01', 'الرئيسية', 'mobile-home'],
      ['02', 'المساحات', 'mobile-spaces'],
      ['03', 'الباقات', 'mobile-pricing'],
      ['04', 'الدعم', 'mobile-contact']
    ];
    screens.forEach(([num, title, src]) => {
      const fig = el('figure'), mp = el('div', 'mini-phone'), view = el('div', 'view'), cap = el('figcaption');
      view.append(image(path(src), title)); mp.append(view);
      cap.append(el('b', '', num), document.createTextNode(title));
      fig.append(mp, cap); wrap.append(fig);
    });
    return wrap;
  }
  function qrCard() {
    const card = el('div', 'qr-card float-3d');
    const box = el('div', 'qr-box');
    box.append(image('assets/screens/platform-qr.svg', 'QR Code لمنصة مُتَّكَأ'));
    card.append(
      el('div', 'qr-badge', 'امسح الرمز لتجربة المنصة الآن'),
      box,
      el('div', 'qr-url', 'https://coworking-pass-sa.vercel.app'),
      el('div', 'qr-sub', 'API Docs · coworking-pass-backend.vercel.app/api-doc')
    );
    return card;
  }
  function build(page, step, mount) {
    const spec = shots[page + ':' + step]; if (!spec) return null;
    let root;
    if (spec.kind === 'photo') {
      root = el('figure', 'shot frame-photo float-3d'); root.style.margin = '0';
      const view = el('div', 'view');
      view.append(image(path(spec.src), spec.label));
      if (spec.tag) view.append(el('span', 'tag', spec.tag));
      root.append(view);
    } else if (spec.kind === 'combo') {
      root = el('div', 'combo float-3d');
      root.append(browser(spec.src, spec.label).frame, phone(spec.phone, spec.label).frame);
    } else if (spec.kind === 'market') {
      root = marketCard();
    } else if (spec.kind === 'swot') {
      root = swotCard();
    } else if (spec.kind === 'fan4') {
      root = fan4();
    } else if (spec.kind === 'qr') {
      root = qrCard();
    }
    root.setAttribute('role', 'img'); root.setAttribute('aria-label', spec.label);
    mount.append(root);
    return {root, mark: null};
  }
  return {shots, build};
})();
