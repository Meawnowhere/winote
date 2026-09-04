const names = [
  [
    "26-27 Weekly Task Planner",
    "بلانر للتنظيم الأسبوعي 26-27",
    4200,
    "/images/p4.jpg",
  ],
  ["The Self-Care Planner", "مخطط العناية بالنفس", 4000, "/images/p2.jpg"],
  ["The Therapy Companion", "دفتر رفيق العلاج", 3600, "/images/p3.webp"],
  ["Elegante Notebook", "دفتر إليجانت", 2800, "/images/p5.webp"],
  ["The Creative Sketchbook", "كراسة الرسم الإبداعية", 3000, "/images/p6.webp"],
  ["Snoopy Mini Notebook", "دفتر سنوبي الصغير", 2200, "/images/p7.jpg"],
  ["The Inner Work Journal", "دفتر العمل الداخلي", 4000, "/images/p1.jpg"],
  ["Notes & Ideas Pad", "دفتر الملاحظات والأفكار", 1800, "/images/photo1.webp"],
  ["Garden Sticker Sheet", "ورقة ملصقات الحديقة", 700, "/images/p3.webp"],
];

export const mockProducts = names.map(
  ([name_en, name_ar, price, image], index) => ({
    id: String(index + 1),
    name_en,
    name_ar,
    price,
    stock: 12,
    category: "Stationery",
    description_en:
      "Thoughtfully designed stationery to help you plan, reflect, and make space for the things that matter.",
    description_ar:
      "قرطاسية مصممة بعناية تساعدك على التخطيط والتأمل وإفساح المجال للأشياء المهمة.",
    images: [image, "/images/p1.jpg", "/images/p5.webp", "/images/p6.webp"],
  }),
);
