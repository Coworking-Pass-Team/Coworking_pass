Deck.slots.act4 = function (B) {
  const scenes = [
  [
    "رابط المنصة",
    [
      {
        headline: "جرّب المنصة مباشرة",
        accent: "امسح رمز QR لتصفّح مُتَّكَأ الآن من جوالك",
        lead: "المنصة منشورة وتعمل بشكل حيّ حالياً، ويمكن للجميع استعراض المساحات والباقات وتجربة الواجهة مباشرة.",
        points: [
          ["تطبيق الويب والجوال الحيّ", "متاح مباشرة عبر coworking-pass-sa.vercel.app بتجربة سريعة ثنائية اللغة."],
          ["بنية تقنية حديثة وآمنة", "مبنية بـ Next.js وTypeScript وPrisma ORM مع قاعدة بيانات Neon PostgreSQL على Vercel."],
          ["توثيق API تفاعلي (Swagger)", "نقاط النهاية للخادم موثّقة ومختبرة ومتاحة للمراجعة عبر /api-doc."]
        ],
        form: 1,
        en: "Invite everyone to scan the live QR code and explore Muttaka at coworking-pass-sa.vercel.app. Mention the modern full-stack architecture (Next.js, TypeScript, Prisma ORM, Neon PostgreSQL on Vercel) and live Swagger API documentation.",
        ar: "ندعوكم لمسح رمز QR وتجربة منصة مُتَّكَأ مباشرة الآن عبر الرابط coworking-pass-sa.vercel.app. تعمل المنصة على بنية حديثة باستخدام Next.js وPrisma وNeon PostgreSQL مع توثيق API تفاعلي."
      }
    ]
  ],
  [
    "الفريق",
    [
      {
        headline: "فريق مشروع مُتَّكَأ",
        accent: "شكراً لحسن استماعكم · نرحب بأسئلتكم",
        lead: "نفخر بتطوير منصة مُتَّكَأ لتقديم تجربة عمل مرنة ومبتكرة تخدم الأفراد والشركات ومزودي المساحات في المملكة.",
        chips: ["أنس سعيد الغامدي", "محمد القرشي", "عبدالله مالكي"],
        submeta: "شركة وادي مكة للتقنية · Wadi Makkah Company for Technology",
        form: 8,
        en: "Close by introducing the team — Anas Saeed Alghamdi, Mohammed Al-Qurashi, and Abdullah Malki — representing Wadi Makkah Company for Technology, and open the floor for questions and discussion.",
        ar: "ختاماً، يشكركم فريق مشروع مُتَّكَأ: أنس سعيد الغامدي، محمد القرشي، وعبدالله مالكي — شركة وادي مكة للتقنية. نسعد الآن بالإجابة عن جميع أسئلتكم وملاحظاتكم."
      }
    ]
  ]
];
  for (const [title, beats] of scenes) B.sequence(title, beats);
};
