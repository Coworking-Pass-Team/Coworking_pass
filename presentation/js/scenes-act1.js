Deck.slots.act1 = function (B) {
  const scenes = [
  [
    "اسم المشروع · مُتَّكَأ",
    [
      [
        "مُتَّكَأ · Muttaka",
        "استأجر مكتبك في أي مكان في السعودية",
        ["Universal Pass", "منصة B2B2C لمساحات العمل", "مفتاحك لجميع مكاتب المملكة"],
        1,
        "Welcome everyone. Introduce Muttaka (Coworking Pass): Saudi Arabia's unified B2B2C platform connecting individuals and teams with flexible coworking spaces across the Kingdom through one account and Universal Pass.",
        "نرحب بكم في عرض مشروع مُتَّكَأ (Coworking Pass): المنصة السعودية الموحّدة بنموذج B2B2C التي تربط الأفراد والشركات بمساحات العمل المشتركة في أنحاء المملكة عبر حساب واحد وبطاقة عضوية شاملة (Universal Pass)."
      ]
    ]
  ],
  [
    "المشكلة",
    [
      [
        "تقييد في مكان واحد",
        "عقود طويلة واشتراكات منفصلة",
        ["Vendor Lock-in", "تعدد المزوّدين والأسعار", "تكاليف مكاتب دائمة للشركات"],
        2,
        "Start with the customer and company side of the problem. Today, freelancers and teams face vendor lock-in: separate subscriptions per provider, long rigid leases, and fragmented availability across cities.",
        "نبدأ بالمشكلة من جانب الأفراد والشركات: يعاني السوق من تقييد العميل في مقر واحد (Vendor Lock-in)، واضطرار المستخدم لشراء اشتراكات منفصلة لكل مزوّد أو الالتزام بعقود إيجار طويلة ومكلفة."
      ],
      [
        "مقاعد شاغرة بلا ظهور",
        "انخفاض الإشغال خارج الذروة",
        ["سعة غير مستغلة", "حجز وتواصل يدوي", "غياب قناة حجز موحّدة"],
        2,
        "Now show the workspace provider's side. Valuable desks and meeting rooms sit empty during off-peak hours while nearby customers search for space, because there is no unified booking channel connecting supply and demand.",
        "وعلى الجانب الآخر يعاني أصحاب مساحات العمل من بقاء مقاعد وقاعات شاغرة خارج أوقات الذروة رغم وجود عملاء يبحثون عنها، بسبب غياب منصة تجميعية موحّدة تعرض التوافر اللحظي."
      ]
    ]
  ]
];
  for (const [title, beats] of scenes) B.sequence(title, beats);
};
