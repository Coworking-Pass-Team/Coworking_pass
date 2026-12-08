Deck.slots.act3 = function (B) {
  const scenes = [
  [
    "تجربة المستخدم",
    [
      [
        "رحلة العميل في 4 خطوات",
        "من البحث إلى الدخول بـ QR",
        ["بحث بالمدينة ونوع المساحة", "مقارنة السعة والأسعار", "دفع بالمحفظة ودخول QR"],
        6,
        "Trace the customer journey in four effortless steps: search by city and space type, compare live capacity and pricing, confirm booking or pass via the wallet, and check in instantly with a QR code.",
        "صُمّمت تجربة العميل لتتم في 4 خطوات سلسة: البحث حسب المدينة ونوع المساحة، مقارنة السعة المتاحة والأسعار، تأكيد الحجز أو الباقة عبر المحفظة، ثم الدخول الفوري عبر رمز QR."
      ],
      [
        "رحلة الشريك والعمليات",
        "تحكّم كامل وتسوية شهرية",
        ["توثيق السجل التجاري CR", "نشر الأقسام والأسعار", "مسح QR وتسوية مؤتمتة"],
        7,
        "Switch to the partner experience: register with a verified Saudi Commercial Registration (CR), publish rooms, operating hours, and rates, scan visitor QR codes on arrival, and track occupancy and monthly payouts.",
        "أما تجربة الشريك فتبدأ بتوثيق السجل التجاري السعودي (CR)، ثم نشر الأقسام وساعات العمل والأسعار، ومتابعة الحجوزات ومسح رمز QR للزوار، مع تقارير إشغال وتسوية مالية شهرية."
      ]
    ]
  ],
  [
    "التصاميم",
    [
      [
        "واجهة الويب والهوية البصرية",
        "تصميم ثنائي اللغة (AR / EN)",
        ["دعم RTL كامل بخط Tajawal", "هوية هادئة Plaster & Emerald", "تجربة متجاوبة لجميع الشاشات"],
        1,
        "Showcase the live Muttaka web and mobile interface: calm editorial surfaces in warm plaster and emerald green, native Arabic RTL typography with Tajawal paired with Geist for English, and instant search from the hero.",
        "تعكس واجهة مُتَّكَأ هوية بصرية هادئة وعملية بألوان المنصة (Plaster & Emerald) ودعم كامل للغتين العربية (RTL بخط Tajawal) والإنجليزية، مع شريط بحث فوري وتجربة متجاوبة على الويب والجوال."
      ],
      [
        "شاشات التطبيق على الجوال",
        "أربع شاشات متكاملة للعميل",
        ["01 الرئيسية", "02 تصفّح المساحات", "03 الباقات والأسعار", "04 الدعم والاسترداد"],
        1,
        "Walk across all four live Arabic mobile screens: Home discovery, Spaces catalog with real-time capacity indicators, transparent Day/Monthly/Annual pricing passes, and the Support & Refund desk.",
        "تغطي شاشات الجوال رحلة العميل بالكامل: الصفحة الرئيسية للبحث السريع، تصفّح المساحات مع مؤشرات السعة اللحظية، جدول الباقات الشفاف (يومي وشهري وسنوي)، ومكتب الدعم وطلبات الاسترداد."
      ]
    ]
  ]
];
  for (const [title, beats] of scenes) B.sequence(title, beats);
};
