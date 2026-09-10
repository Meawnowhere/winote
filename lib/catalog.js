export const products = [
  {
    id: 1,
    name: "The Inner Work Journal",
    nameAr: "دفتر العمل الداخلي",
    price: 4000,
    image: "/images/p1.jpg",
    hoverImage: "/images/p2.jpg",
    badge: "New",
    badgeAr: "جديد",
    collections: ["notebooks"],
    addedAt: "2026-08-25",
    swatches: ["#e9e3d6", "#9babb0", "#7f8f82"],
  },
  {
    id: 2,
    name: "The Self-Care Planner, Daily Edition",
    nameAr: "مخطط العناية بالنفس اليومي",
    price: 4000,
    image: "/images/p2.jpg",
    hoverImage: "/images/p3.webp",
    collections: ["planners"],
    addedAt: "2026-08-20",
    swatches: ["#231b18", "#6c7f91", "#e9dfcc", "#d6aaa1"],
  },
  {
    id: 3,
    name: "The Therapy Companion",
    nameAr: "دفتر رفيق العلاج",
    price: 3600,
    image: "/images/p3.webp",
    hoverImage: "/images/p4.jpg",
    badge: "New color",
    badgeAr: "لون جديد",
    collections: ["notebooks"],
    addedAt: "2026-08-26",
    swatches: ["#8197a8", "#ddd9c9", "#4c4940", "#dfa398"],
  },
  {
    id: 4,
    name: "The Weekly Task Planner",
    nameAr: "مخطط المهام الأسبوعي",
    price: 4200,
    image: "/images/p4.jpg",
    hoverImage: "/images/p5.webp",
    collections: ["planners"],
    addedAt: "2026-08-18",
    swatches: ["#c9c4b8", "#a6b5bd", "#d1a17e"],
  },
  {
    id: 5,
    name: "Elegante Notebook",
    nameAr: "دفتر إليجانت",
    price: 2800,
    image: "/images/p5.webp",
    hoverImage: "/images/p6.webp",
    collections: ["notebooks"],
    addedAt: "2026-08-16",
    swatches: ["#d9c6a8", "#74879a", "#68745d"],
  },
  {
    id: 6,
    name: "The Creative Sketchbook",
    nameAr: "كراسة الرسم الإبداعية",
    price: 3000,
    image: "/images/p6.webp",
    hoverImage: "/images/p7.jpg",
    collections: ["sketchbooks"],
    addedAt: "2026-08-15",
    swatches: ["#e7e0d1", "#b9a48a", "#8c9d9c"],
  },
  {
    id: 7,
    name: "Snoopy Mini Notebook",
    nameAr: "دفتر سنوبي الصغير",
    price: 2200,
    image: "/images/p7.jpg",
    hoverImage: "/images/p1.jpg",
    badge: "New",
    badgeAr: "جديد",
    collections: ["notebooks"],
    addedAt: "2026-08-24",
    swatches: ["#d9d1c4", "#9aabb0", "#dba99d"],
  },
  {
    id: 8,
    name: "Notes & Ideas Pad",
    nameAr: "دفتر الملاحظات والأفكار",
    price: 1800,
    image: "/images/photo1.webp",
    hoverImage: "/images/p3.webp",
    collections: ["memopads"],
    addedAt: "2026-08-23",
    swatches: ["#c4b9a1", "#818f9f", "#929a78"],
  },
  {
    id: 9,
    name: "Garden Sticker Sheet",
    nameAr: "ورقة ملصقات الحديقة",
    price: 700,
    image: "/images/p3.webp",
    hoverImage: "/images/p7.jpg",
    badge: "New",
    badgeAr: "جديد",
    collections: ["stickers"],
    addedAt: "2026-08-26",
    swatches: ["#d9c6a8", "#9babb0", "#dfa398"],
  },
];

export const collectionMeta = {
  notebooks: {
    title: "Notebooks",
    titleAr: "دفاتر",
    
  },
  "mini-notebook": {
    title: "Mini Notebooks",
    titleAr: "دفاتر صغيرة",
  },
  bookmarks: {
    title: "Bookmarks",
    titleAr: "فواصل كتب",
  },
  planners: {
    title: "Planners",
    titleAr: "أجندات",
    
  },
  stickers: {
    title: "Stickers",
    titleAr: "ستيكرز",
    
  },
  memopads: {
    title: "Memopads",
    titleAr: "ميمو باد",
    
  },
  sketchbooks: {
    title: "Sketchbooks",
    titleAr: "كراسات رسم",
    
  },
};

export const bundles = [
  {
    id: "mindful",
    name: "Mindful Week Bundle",
    nameAr: "حزمة الأسبوع الهادئ",
    
    image: "/images/p2.jpg",
    price: 7200,
  },
  {
    id: "creative",
    name: "Creative Desk Bundle",
    nameAr: "حزمة المكتب الإبداعي",
    description: "A sketchbook, notebook, and stickers for new ideas.",
    descriptionAr: "كراسة ودفتر وملصقات لأفكار جديدة.",
    image: "/images/p6.webp",
    price: 5600,
  },
  {
    id: "everyday",
    name: "Everyday Notes Bundle",
    nameAr: "حزمة الملاحظات اليومية",
    description: "The little stationery set you will reach for every day.",
    descriptionAr: "مجموعة القرطاسية الصغيرة التي ستستخدمها كل يوم.",
    image: "/images/photo1.webp",
    price: 3900,
  },
];

export const newestProducts = [...products]
  .sort((a, b) => b.addedAt.localeCompare(a.addedAt))
  .slice(0, 4);
