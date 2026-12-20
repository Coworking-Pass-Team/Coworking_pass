Deck.slots.act4 = function (B) {
  const scenes = [
  [
    "رابط المنصة",
    [
      {
        headline: "جرّب المنصة مباشرة",
        accent: "امسح رمز QR لتصفّح مُتَّكَأ الآن من جوالك",
        lead: "المنصة منشورة وتعمل الآن: امسحوا الرمز وجرّبوها بالعربية أو الإنجليزية.",
        points: [
          ["تطبيق ويب حيّ", "coworking-pass-sa.vercel.app على الجوال وسطح المكتب."],
          ["بنية تقنية", "Next.js وTypeScript وPrisma ORM وNeon PostgreSQL على Vercel."],
          ["توثيق API (Swagger)", "نقاط النهاية قابلة للتجربة عبر \u2066/api-doc\u2069."]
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
        headline: "فريق مشروع متكأ",
        accent: "شكراً لحسن استماعكم · نرحب بأسئلتكم",
        lead: "من فكرة المنتج ونموذج العمل إلى منصة منشورة تعمل فعلياً.",
        chips: ["أنس الغامدي", "محمد القرشي", "عبدالله مالكي"],
        submeta: "شركة وادي مكة للتقنية · Wadi Makkah Company for Technology",
        form: 8,
        en: "To close, the Muttaka team: Anas Alghamdi, Mohammed Al-Qurashi and Abdullah Malki, from Wadi Makkah Company for Technology. We took Muttaka from a product idea and business model to a live, deployed platform. Thank you for listening; we are happy to take your questions and feedback.",
        ar: "ختاماً، يشكركم فريق مشروع متكأ: أنس الغامدي، ومحمد القرشي، وعبدالله مالكي من شركة وادي مكة للتقنية. انتقلنا بمتكأ من فكرة منتج ونموذج عمل إلى منصة منشورة تعمل فعلياً. شكراً لحسن استماعكم، ويسعدنا الآن الإجابة عن أسئلتكم وملاحظاتكم."
      }
    ]
  ]
];
  for (const [title, beats] of scenes) B.sequence(title, beats);
};
