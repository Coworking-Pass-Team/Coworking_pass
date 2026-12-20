Deck.slots.act4 = function (B) {
  const scenes = [
  [
    "رابط المنصة",
    [
      {
        headline: "جرّب المنصة مباشرة",
        accent: "امسح رمز QR لتصفّح مُتَّكَأ الآن من جوالك",
        lead: "المنصة ليست نموذجاً تصورياً؛ فهي منشورة وتعمل الآن، ويمكن لكل الحاضرين مسح الرمز واستعراض المساحات والباقات وتجربة الواجهة بالعربية والإنجليزية من جوالاتهم خلال العرض.",
        points: [
          ["تطبيق ويب حيّ ومتجاوب", "متاح مباشرة عبر الرابط coworking-pass-sa.vercel.app، ويعمل على الجوال وسطح المكتب بتجربة سريعة ثنائية اللغة."],
          ["بنية تقنية حديثة وآمنة", "مبنية بـ Next.js وTypeScript مع Prisma ORM وقاعدة بيانات Neon PostgreSQL، ومنشورة على Vercel للواجهة والخادم."],
          ["توثيق API تفاعلي (Swagger)", "نقاط النهاية في الخادم موثّقة ومتاحة للمراجعة والتجربة عبر صفحة ⁦/api-doc⁩ لمن يرغب في الاطلاع على الجانب التقني."]
        ],
        form: 1,
        en: "This is not a concept: the platform is deployed and live. Please scan the QR code and open coworking-pass-sa.vercel.app on your phone to browse spaces and plans in Arabic or English during the talk. It is built with Next.js and TypeScript, Prisma ORM and a Neon PostgreSQL database, deployed on Vercel. For the technical reviewers, the backend endpoints are documented in an interactive Swagger page at /api-doc.",
        ar: "المنصة ليست فكرة على الورق، بل منشورة وتعمل الآن. ندعوكم لمسح رمز QR وفتح coworking-pass-sa.vercel.app من جوالاتكم لتصفّح المساحات والباقات بالعربية أو الإنجليزية أثناء العرض. بُنيت بـ Next.js وTypeScript مع Prisma ORM وقاعدة بيانات Neon PostgreSQL، ومنشورة على Vercel. ولمن يهتم بالجانب التقني، نقاط النهاية موثّقة في صفحة Swagger تفاعلية على /api-doc."
      }
    ]
  ],
  [
    "الفريق",
    [
      {
        headline: "فريق مشروع مُتَّكَأ",
        accent: "شكراً لحسن استماعكم · نرحب بأسئلتكم",
        lead: "عملنا على مُتَّكَأ لتقديم تجربة عمل مرنة تخدم الأفراد والشركات ومزوّدي المساحات في المملكة، من فكرة المنتج ونموذج العمل إلى منصة منشورة تعمل فعلياً. يسعدنا الآن الاستماع إلى أسئلتكم وملاحظاتكم.",
        chips: ["أنس سعيد الغامدي", "محمد القرشي", "عبدالله مالكي"],
        submeta: "شركة وادي مكة للتقنية · Wadi Makkah Company for Technology",
        form: 8,
        en: "To close, the Muttaka team: Anas Saeed Alghamdi, Mohammed Al-Qurashi and Abdullah Malki, from Wadi Makkah Company for Technology. We took Muttaka from a product idea and business model to a live, deployed platform. Thank you for listening; we are happy to take your questions and feedback.",
        ar: "ختاماً، يشكركم فريق مشروع مُتَّكَأ: أنس سعيد الغامدي، ومحمد القرشي، وعبدالله مالكي من شركة وادي مكة للتقنية. انتقلنا بمُتَّكَأ من فكرة منتج ونموذج عمل إلى منصة منشورة تعمل فعلياً. شكراً لحسن استماعكم، ويسعدنا الآن الإجابة عن أسئلتكم وملاحظاتكم."
      }
    ]
  ]
];
  for (const [title, beats] of scenes) B.sequence(title, beats);
};
