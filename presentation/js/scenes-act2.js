Deck.slots.act2 = function (B) {
  const scenes = [
  [
    "الحل",
    [
      [
        "مفتاح واحد لكل المساحات",
        "Universal Pass وحجز مباشر",
        ["عضوية شاملة موحّدة", "حجز يومي · شهري · سنوي", "مكاتب · قاعات · مسارح"],
        3,
        "Present Muttaka's dual-model solution: users either book a specific desk, office, or meeting room directly (daily, monthly, annual) or subscribe to the Universal Pass to move seamlessly across partner venues.",
        "يقدّم مُتَّكَأ حلاً مزدوجاً: إمّا الحجز المباشر لمساحة محددة (يومي، شهري، أو سنوي) للمكاتب والقاعات، أو الاشتراك في العضوية الشاملة (Universal Pass) للتنقل بحرية بين جميع المساحات الشريكة بمفتاح واحد."
      ],
      [
        "منظومة واحدة للطرفين",
        "B2B → Muttaka → B2C",
        ["محفظة رقمية فورية", "تحديث لحظي للسعة", "بوابة شركاء وإدارة حجوزات"],
        4,
        "Highlight how both sides stay in sync: customers and companies pay via a unified digital wallet with atomic transactions, while partners manage sections, pricing, live capacity, and automated monthly payouts.",
        "تربط المنصة الطرفين في سجل واحد متزامن: يحصل الأفراد والشركات على محفظة رقمية آمنة واسترداد فوري، بينما يدير الشركاء أقسامهم وسعتهم وأسعارهم وتسوياتهم الشهرية من بوابة واحدة."
      ]
    ]
  ],
  [
    "دراسة السوق",
    [
      [
        "سوق العمل المرن بالمملكة",
        "رؤية السعودية 2030 والعمل الهجين",
        ["الرياض · جدة · مكة · الدمام", "الأفراد والمستقلون (B2C)", "الشركات والفرق (B2B)"],
        5,
        "Frame the Saudi market opportunity under Vision 2030: rapid growth in startups, freelancers, and hybrid teams across Riyadh, Jeddah, Makkah, and Dammam creates strong demand for flexible multi-city workspace access.",
        "يشهد السوق السعودي تحولاً متسارعاً نحو العمل المرن والهجين بدعم من رؤية السعودية 2030 وتوسّع الشركات الناشئة والمستقلين في المدن الكبرى: الرياض، جدة، مكة المكرمة، والدمام."
      ],
      [
        "الميزة التنافسية ونموذج الإيراد",
        "شبكة تجميعية Aggregator",
        ["عمولة حجز مباشر 15%", "اشتراكات Universal Pass", "استرداد فوري للمحفظة 0 ثانية"],
        5,
        "Walk through the competitive edge and revenue model: unlike single-brand providers with long leases and 5-14 day bank refunds, Muttaka aggregates partners, retains liquidity via instant wallet refunds, and earns from 15% booking commissions, Universal Pass subscriptions, and meeting-room hour packs.",
        "تتفوق مُتَّكَأ بوصفها شبكة تجميعية (Aggregator) على المزوّدين التقليديين بمرونة المواقع والاسترداد الفوري للمحفظة (0 ثانية مقابل 5–14 يوماً بنكياً). وتعتمد الإيرادات على عمولة 15% للحجز المباشر، واشتراكات Universal Pass، وباقات ساعات القاعات."
      ]
    ]
  ]
];
  for (const [title, beats] of scenes) B.sequence(title, beats);
};
