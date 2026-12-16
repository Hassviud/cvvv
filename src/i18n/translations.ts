export type Language = 'en' | 'ar';

export interface Translations {
  brandName: string;
  nav: {
    tool: string;
    preview: string;
    guide: string;
    faq: string;
    uploadCta: string;
  };
  hero: {
    title: string;
    subtitle: string;
    metaLocal: string;
    metaNoWatermark: string;
    metaResolution: string;
  };
  samples: {
    tryLabel: string;
    desert: string;
    architecture: string;
    coastal: string;
  };
  controls: {
    postType: string;
    carouselMode: string;
    gridMode: string;
    tileCount: string;
    slidesUnit: string;
    tilesUnit: string;
    aspectLabel: string;
    aspectSquare: string;
    aspectPortrait: string;
    fitLabel: string;
    fitCover: string;
    fitContain: string;
    bgWhite: string;
    bgBlack: string;
  };
  cropStage: {
    loadingImage: string;
    previewAlt: string;
    dropHint: string;
    zoomIn: string;
    zoomOut: string;
    zoomSlider: string;
    dragHint: string;
    reset: string;
    changePhoto: string;
  };
  exportBar: {
    tilesLabel: string;
    originalLabel: string;
    downloadZip: string;
    preparingZip: string;
    downloadIndividual: string;
    zipSuccess: (count: number) => string;
    individualSuccess: (count: number) => string;
  };
  preview: {
    title: string;
    subtitleCarousel: string;
    subtitleProfile: string;
    subtitleTiles: string;
    tabCarousel: string;
    tabProfile: string;
    tabTiles: string;
    prevSlide: string;
    nextSlide: string;
    swipeNext: string;
    previous: string;
    likeAria: string;
    profilePostsMeta: (count: number) => string;
    gridOrderNoteBefore: string;
    gridOrderNoteMiddle: string;
    gridOrderNoteAfter: string;
    downloadTile: string;
    updating: string;
    slideAlt: (num: number) => string;
    tileAlt: (num: number) => string;
  };
  guide: {
    title: string;
    subtitle: string;
    steps: Array<{ num: string; title: string; body: string }>;
  };
  faq: {
    title: string;
    items: Array<{ q: string; a: string }>;
  };
  footer: {
    tagline: string;
  };
  errors: {
    invalidFile: string;
    zipFailed: string;
    genericSplitError: string;
    dismiss: string;
  };
}

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    brandName: 'GridSlice',
    nav: {
      tool: 'Studio',
      preview: 'Preview',
      guide: 'How to Post',
      faq: 'FAQ',
      uploadCta: 'Upload Photo',
    },
    hero: {
      title: 'Split any wide photo into 3, 6, or 9 seamless squares in seconds',
      subtitle:
        'Drop in your panorama or wide design, drag to frame the exact crop, preview the swipeable carousel or 3-column profile grid, and export at full crisp resolution.',
      metaLocal: '100% browser-side',
      metaNoWatermark: 'Zero watermarks',
      metaResolution: '1080px / 2160px export',
    },
    samples: {
      tryLabel: 'Try a sample:',
      desert: 'Desert Sunset',
      architecture: 'Waterfront Museum',
      coastal: 'Ocean Cliffs',
    },
    controls: {
      postType: 'Output Layout',
      carouselMode: 'Seamless Carousel',
      gridMode: 'Profile Grid',
      tileCount: 'Split Count',
      slidesUnit: 'Slides',
      tilesUnit: 'Tiles',
      aspectLabel: 'Tile Ratio',
      aspectSquare: '1:1 Square',
      aspectPortrait: '4:5 Portrait',
      fitLabel: 'Framing',
      fitCover: 'Fill Frame',
      fitContain: 'Fit with Borders',
      bgWhite: 'White background',
      bgBlack: 'Black background',
    },
    cropStage: {
      loadingImage: 'Preparing photo...',
      previewAlt: 'Uploaded wide photo crop preview',
      dropHint: 'Drop your image here to slice instantly',
      zoomIn: 'Zoom in',
      zoomOut: 'Zoom out',
      zoomSlider: 'Zoom level',
      dragHint: 'Drag image to reframe',
      reset: 'Reset',
      changePhoto: 'Change Photo',
    },
    exportBar: {
      tilesLabel: 'tiles',
      originalLabel: 'Source',
      downloadZip: 'Download All',
      preparingZip: 'Packaging ZIP...',
      downloadIndividual: 'Save Individually',
      zipSuccess: (count) => `Downloaded ${count} ready-to-post tiles as ZIP`,
      individualSuccess: (count) => `Downloading ${count} tiles in posting order`,
    },
    preview: {
      title: 'Live Output Preview',
      subtitleCarousel: 'Swipe left or right to verify seamless panoramic flow',
      subtitleProfile: 'See how your tiles align on a 3-column Instagram profile',
      subtitleTiles: 'Click any tile below to download it individually',
      tabCarousel: 'Carousel',
      tabProfile: 'Profile Grid',
      tabTiles: 'Tiles',
      prevSlide: 'Previous slide',
      nextSlide: 'Next slide',
      swipeNext: 'Next Slide',
      previous: 'Previous',
      likeAria: 'Like preview post',
      profilePostsMeta: (count) => `${count + 12} posts · 24.8K followers`,
      gridOrderNoteBefore: 'To keep the profile grid aligned, post tile',
      gridOrderNoteMiddle: '(bottom-right) first and finish with',
      gridOrderNoteAfter: '.',
      downloadTile: 'Save',
      updating: 'Updating high-resolution slices...',
      slideAlt: (num) => `Carousel slide ${num}`,
      tileAlt: (num) => `Grid tile ${num}`,
    },
    guide: {
      title: 'Three steps to a seamless panoramic post',
      subtitle:
        'Clean workflow built for creators so your wide visuals connect without awkward seams.',
      steps: [
        {
          num: '01',
          title: 'Upload & choose 3, 6, or 9 tiles',
          body: 'Drop any wide photo or paste from clipboard, then pick Seamless Carousel or a 3-column Profile Grid in 1:1 square or 4:5 portrait.',
        },
        {
          num: '02',
          title: 'Reframe & test the swipe live',
          body: 'Drag and zoom inside the crop grid, then swipe through the interactive phone preview to ensure subjects never clip awkwardly at the edges.',
        },
        {
          num: '03',
          title: 'Post in the auto-numbered order',
          body: 'For carousels, select slides #1 to last in one post. For multi-row profile grids, publish starting from #1 so the mosaic locks into place.',
        },
      ],
    },
    faq: {
      title: 'Frequently Asked Questions',
      items: [
        {
          q: 'Are my photos uploaded to any server?',
          a: 'No. Every crop, resize, and ZIP archive is processed locally inside your browser using HTML5 Canvas. Your images never leave your device.',
        },
        {
          q: 'Should I choose 1:1 Square or 4:5 Portrait?',
          a: 'Use 1:1 (1080×1080) for classic Instagram profile grids and square carousels. Choose 4:5 (1080×1350) for taller carousels that take up more vertical feed space.',
        },
        {
          q: 'Why are Profile Grid files numbered from bottom-right?',
          a: 'Instagram places your newest upload at the top-left of your grid, pushing earlier posts right and down. Posting from #1 upward ensures your panorama assembles seamlessly.',
        },
        {
          q: 'How do I save photos straight to my phone camera roll?',
          a: 'Use "Save Individually" or tap "Save" on any tile under the Tiles tab to download images directly without needing to unzip a folder.',
        },
      ],
    },
    footer: {
      tagline: 'GridSlice — Wide image splitter for creators',
    },
    errors: {
      invalidFile: 'Please select a valid image file (JPG, PNG, WEBP).',
      zipFailed: 'Could not build ZIP archive. Try saving tiles individually.',
      genericSplitError: 'Something went wrong while slicing the image.',
      dismiss: 'Dismiss',
    },
  },
  ar: {
    brandName: 'GridSlice',
    nav: {
      tool: 'الأداة',
      preview: 'المعاينة',
      guide: 'طريقة النشر',
      faq: 'الأسئلة الشائعة',
      uploadCta: 'ارفع صورتك',
    },
    hero: {
      title: 'قسّم أي صورة عريضة إلى 3 أو 6 أو 9 مربعات متصلة في ثوانٍ',
      subtitle:
        'ارفع صورتك البانورامية أو التصميم العريض، اضبط الكادر بالسحب، وعاين السحب المتصل أو شبكة البروفايل قبل التحميل بدقة كاملة.',
      metaLocal: 'معالجة فورية في المتصفح',
      metaNoWatermark: 'بدون علامة مائية',
      metaResolution: '1080px / 2160px',
    },
    samples: {
      tryLabel: 'جرّب بصورة جاهزة:',
      desert: 'صحراء الغروب',
      architecture: 'متحف على الماء',
      coastal: 'ساحل المحيط',
    },
    controls: {
      postType: 'نوع النشر',
      carouselMode: 'كاروسيل متصل',
      gridMode: 'شبكة بروفايل',
      tileCount: 'عدد المربعات',
      slidesUnit: 'شرائح',
      tilesUnit: 'مربعات',
      aspectLabel: 'نسبة الشريحة',
      aspectSquare: '1:1 مربع',
      aspectPortrait: '4:5 طولي',
      fitLabel: 'الملاءمة',
      fitCover: 'ملء بدون حواف',
      fitContain: 'الصورة كاملة بحواف',
      bgWhite: 'خلفية بيضاء',
      bgBlack: 'خلفية سوداء',
    },
    cropStage: {
      loadingImage: 'جاري تجهيز الصورة...',
      previewAlt: 'معاينة الصورة العريضة داخل إطار القص',
      dropHint: 'أفلت الصورة هنا لتقطيعها فوراً',
      zoomIn: 'تكبير الصورة',
      zoomOut: 'تصغير الصورة',
      zoomSlider: 'نسبة التكبير',
      dragHint: 'اسحب الصورة لضبط الكادر',
      reset: 'إعادة ضبط',
      changePhoto: 'تغيير الصورة',
    },
    exportBar: {
      tilesLabel: 'شرائح',
      originalLabel: 'الأصل',
      downloadZip: 'تحميل الكل',
      preparingZip: 'جاري تجهيز الملف...',
      downloadIndividual: 'تحميل منفردة',
      zipSuccess: (count) => `تم تجهيز وتحميل ${count} شرائح في ملف ZIP`,
      individualSuccess: (count) => `جاري تنزيل ${count} صور بالترتيب الصحيح`,
    },
    preview: {
      title: 'معاينة النتيجة النهائية',
      subtitleCarousel: 'اسحب يميناً ويساراً لاختبار انسيابية الكاروسيل المتصل',
      subtitleProfile: 'شاهد كيف تظهر المربعات متناسقة في واجهة البروفايل',
      subtitleTiles: 'اضغط على أي شريحة لتحميلها مباشرة بأعلى جودة',
      tabCarousel: 'كاروسيل',
      tabProfile: 'البروفايل',
      tabTiles: 'الشرائح',
      prevSlide: 'الشريحة السابقة',
      nextSlide: 'الشريحة التالية',
      swipeNext: 'اسحب للتالي',
      previous: 'السابق',
      likeAria: 'إعجاب',
      profilePostsMeta: (count) => `${count + 12} منشور · 24.8K متابع`,
      gridOrderNoteBefore: 'للحفاظ على الشكل المتصل في البروفايل، ابدأ بنشر المربع رقم',
      gridOrderNoteMiddle: '(أسفل اليمين) ثم تصاعدياً حتى',
      gridOrderNoteAfter: '.',
      downloadTile: 'تحميل',
      updating: 'جاري تحديث الشرائح بدقة عالية...',
      slideAlt: (num) => `شريحة ${num}`,
      tileAlt: (num) => `مربع ${num}`,
    },
    guide: {
      title: 'ثلاث خطوات لنشر بانوراما متصلة بدون فواصل',
      subtitle:
        'خطوات واضحة تضمن ظهور صورتك بانسيابية تامة سواء في منشور كاروسيل أو في شبكة حسابك.',
      steps: [
        {
          num: '01',
          title: 'ارفع صورة عريضة واضبط الإطار',
          body: 'اختر صورة أفقية أو تصميماً عريضاً، ثم اسحبها داخل الإطار وحدد التقسيم إلى 3 أو 6 أو 9 مربعات بمقاس 1:1 أو 4:5.',
        },
        {
          num: '02',
          title: 'تأكد من التطابق في المعاينة الحية',
          body: 'اسحب شرائح المعاينة يميناً ويساراً للتحقق من عدم انقطاع العناصر المهمة عند حواف القص قبل التنزيل.',
        },
        {
          num: '03',
          title: 'انشر حسب الأرقام الجاهزة',
          body: 'في الكاروسيل حدد الصور من #1 إلى الأخير داخل منشور واحد. وفي شبكة البروفايل انشر كل صورة بالترتيب من #1 لتتجمع تلقائياً.',
        },
      ],
    },
    faq: {
      title: 'الأسئلة الشائعة',
      items: [
        {
          q: 'هل تُرفع صوري إلى خادم خارجي؟',
          a: 'لا. جميع عمليات التقطيع والمعالجة تتم محلياً داخل متصفحك بالكامل، ولا تغادر صورك جهازك مطلقاً.',
        },
        {
          q: 'ما الفرق بين 1:1 و 4:5 في انستغرام؟',
          a: 'مقاس 1:1 (1080×1080) هو المربع القياسي لشبكة البروفايل والكاروسيل، بينما 4:5 (1080×1350) يشغل مساحة أكبر عمودياً في شاشة المتابعين عند نشر الكاروسيل.',
        },
        {
          q: 'كيف أنشر شبكة البروفايل دون أن ينعكس الترتيب؟',
          a: 'عند اختيار وضع «شبكة بروفايل»، تقوم الأداة تلقائياً بترقيم الملفات حسب ترتيب النشر الصحيح (ابدأ برفع الملف رقم #1 أولاً وانتهِ بالرقم الأخير لتظهر الصورة مكتملة أعلى صفحتك).',
        },
        {
          q: 'كيف أحفظ الصور مباشرة على الهاتف بدون فك ضغط ZIP؟',
          a: 'استخدم زر «تحميل منفردة» أو اضغط «تحميل» أسفل أي شريحة من تبويب الشرائح لحفظها مباشرة في ألبوم الصور.',
        },
      ],
    },
    footer: {
      tagline: 'GridSlice — أداة تقطيع الصور العريضة لصناع المحتوى',
    },
    errors: {
      invalidFile: 'يرجى اختيار ملف صورة صالح (JPG, PNG, WEBP).',
      zipFailed: 'تعذر ضغط الملفات. جرّب تحميل الشرائح منفردة.',
      genericSplitError: 'حدث خطأ أثناء تقطيع الصورة.',
      dismiss: 'إغلاق',
    },
  },
};
