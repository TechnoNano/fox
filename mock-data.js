const mockData = {
  stats: {
    totalGames: 1245,
    totalCategories: 18,
    totalBanners: 5
  },
  
  games: [
    {
      id: 1,
      name: "مغامرات الرياضيات",
      category: "تعليمي",
      views: "14.2k",
      status: "نشط",
      featured: true,
      popular: true,
      new: false,
      date: "2023-10-15",
      thumb: "https://images.unsplash.com/photo-1518133910546-b6c2fb7d79e3?auto=format&fit=crop&w=100&q=80"
    },
    {
      id: 2,
      name: "مستكشف الفضاء",
      category: "ألغاز",
      views: "8.5k",
      status: "نشط",
      featured: false,
      popular: true,
      new: false,
      date: "2023-11-02",
      thumb: "https://images.unsplash.com/photo-1614730321146-b6fa6a46bcb4?auto=format&fit=crop&w=100&q=80"
    },
    {
      id: 3,
      name: "تطابق الحلوى",
      category: "ألغاز",
      views: "22.1k",
      status: "نشط",
      featured: true,
      popular: true,
      new: false,
      date: "2023-08-21",
      thumb: "https://images.unsplash.com/photo-1579546929518-9e396f3cc809?auto=format&fit=crop&w=100&q=80"
    },
    {
      id: 4,
      name: "سباق الديناصورات",
      category: "أكشن",
      views: "5.3k",
      status: "مخفي",
      featured: false,
      popular: false,
      new: true,
      date: "2024-01-10",
      thumb: "https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=100&q=80"
    },
    {
      id: 5,
      name: "بناء الكلمات",
      category: "تعليمي",
      views: "19.8k",
      status: "نشط",
      featured: false,
      popular: true,
      new: false,
      date: "2023-09-05",
      thumb: "https://images.unsplash.com/photo-1515595967223-f9fa59af5a3b?auto=format&fit=crop&w=100&q=80"
    }
  ],

  categories: [
    {
      id: 1,
      nameEn: "Educational",
      nameAr: "تعليمي",
      icon: "bx-book-reader",
      gamesCount: 342,
      order: 1,
      status: "نشط"
    },
    {
      id: 2,
      nameEn: "Action",
      nameAr: "أكشن",
      icon: "bx-run",
      gamesCount: 215,
      order: 2,
      status: "نشط"
    },
    {
      id: 3,
      nameEn: "Puzzle",
      nameAr: "ألغاز",
      icon: "bx-puzzle",
      gamesCount: 410,
      order: 3,
      status: "نشط"
    },
    {
      id: 4,
      nameEn: "Racing",
      nameAr: "سباق",
      icon: "bx-car",
      gamesCount: 120,
      order: 4,
      status: "مخفي"
    }
  ]
};
