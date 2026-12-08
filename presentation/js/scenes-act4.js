Deck.slots.act4 = function (B) {
  const scenes = [
  [
    "رابط المنصة",
    [
      [
        "جرّب المنصة مباشرة",
        "امسح الرمز لتصفّح مُتَّكَأ الآن",
        ["Next.js · Prisma · Neon PostgreSQL", "استضافة سحابية Vercel", "توثيق API تفاعلي Swagger"],
        1,
        "Invite the audience and committee to scan the QR code and explore Muttaka live at coworking-pass-sa.vercel.app. The backend API and Swagger documentation are also live on Vercel backed by Neon PostgreSQL.",
        "ندعوكم لمسح رمز QR الآن وتجربة منصة مُتَّكَأ مباشرة عبر الرابط coworking-pass-sa.vercel.app. تعمل المنصة حالياً على سحابة Vercel بقاعدة بيانات Neon PostgreSQL مع توثيق API تفاعلي."
      ]
    ]
  ],
  [
    "الفريق",
    [
      [
        "فريق مشروع مُتَّكَأ",
        "شكراً لكم · نرحب بأسئلتكم",
        ["أنس سعيد الغامدي", "محمد القرشي", "عبدالله مالكي"],
        8,
        "Close with the engineering team — Anas Saeed Alghamdi, Mohammed Al-Qurashi, and Abdullah Malki — thanking Umm Al-Qura University, the College of Computer & Information Systems, and Wadi Makkah Company for Technology, and open the floor for questions.",
        "ختاماً، يشكركم فريق مشروع مُتَّكَأ: أنس سعيد الغامدي، محمد القرشي، وعبدالله مالكي — جامعة أم القرى، كلية الحاسب الآلي ونظم المعلومات، بالتعاون مع شركة وادي مكة للتقنية. نرحب الآن بأسئلتكم وملاحظاتكم.",
        "جامعة أم القرى · كلية الحاسب الآلي ونظم المعلومات · شركة وادي مكة للتقنية"
      ]
    ]
  ]
];
  for (const [title, beats] of scenes) B.sequence(title, beats);
};
