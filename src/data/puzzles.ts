import type { Square } from 'chess.js';

export type Difficulty = 'سهل' | 'متوسط' | 'صعب' | 'أستاذ';

export type TacticalColor = 'green' | 'amber' | 'red' | 'blue';

export interface BoardArrow {
  from: Square;
  to: Square;
  color: TacticalColor;
  dashed?: boolean;
}

export interface BoardSquareHighlight {
  square: Square;
  color: TacticalColor;
}

export interface SolutionAnnotation {
  san: string;
  titleAr: string;
  explanationAr: string;
  arrows?: BoardArrow[];
  highlights?: BoardSquareHighlight[];
}

export interface IntroAnnotation {
  titleAr: string;
  explanationAr: string;
  arrows?: BoardArrow[];
  highlights?: BoardSquareHighlight[];
}

export interface SolutionStep {
  reply?: string;
  next?: SolutionTree;
  comment?: string;
}

export type SolutionTree = Record<string, SolutionStep>;

export interface ChessPuzzle {
  id: string;
  order: number;
  bookNumber: number;
  titleAr: string;
  playersEn: string;
  eventAr: string;
  chapterAr: string;
  difficulty: Difficulty;
  rating: number;
  turn: 'w' | 'b';
  fen: string;
  objectiveAr: string;
  storyAr: string;
  hintAr: string;
  solutionSummaryAr: string;
  acceptImmediateCheckmate?: boolean;
  mainLine: string[];
  solutionTree: SolutionTree;
  introAnnotation: IntroAnnotation;
  solutionAnnotations: SolutionAnnotation[];
}

export const PUZZLES: ChessPuzzle[] = [
  // ==================== 1.1 Mate in 1 (12 Puzzles) ====================
  {
    id: 'polgar-1',
    order: 1,
    bookNumber: 1,
    titleAr: 'بطارية الوزير والفيل على الوتر الطويل',
    playersEn: 'László Polgár · 5334 Problems #1',
    eventAr: 'كش مات في نقلة واحدة',
    chapterAr: 'قسم 1.1 · كش مات في نقلة',
    difficulty: 'سهل',
    rating: 750,
    turn: 'w',
    fen: '3q1rk1/5pbp/5Qp1/8/8/2B5/5PPP/6K1 w - - 0 1',
    objectiveAr: 'الأبيض يلعب ويعطي كش مات في نقلة واحدة',
    storyAr:
      'أول لغز في الكتاب: الفيل في c3 يصوّب على المربع g7 ويساند الوزير المتقدم في f6.',
    hintAr: 'استفد من دعم الفيل على الوتر الطويل والتهم القطعة المدافعة بالوزير.',
    solutionSummaryAr: '1. Qxg7# كش مات فوري بدعم الفيل من c3.',
    acceptImmediateCheckmate: true,
    mainLine: ['Qxg7#'],
    solutionTree: {
      'Qxg7#': {
        comment: 'كش مات في نقلة واحدة! الفيل في c3 يحمي الوزير ولا مهرب للملك.',
      },
    },
    introAnnotation: {
      titleAr: 'تحليل الموقف',
      explanationAr:
        'الوزير في f6 والفيل في c3 يتقاطعان على النقطة الحساسة g7 أمام الملك الأسود.',
      arrows: [
        { from: 'c3', to: 'g7', color: 'blue', dashed: true },
        { from: 'f6', to: 'g7', color: 'amber', dashed: true },
      ],
      highlights: [
        { square: 'g7', color: 'red' },
        { square: 'g8', color: 'amber' },
      ],
    },
    solutionAnnotations: [
      {
        san: 'Qxg7#',
        titleAr: 'كش مات بدعم الفيل',
        explanationAr:
          'الوزير يلتهم الفيل في g7 ويعطي كش مات مباشرة بحماية الفيل في c3.',
        arrows: [
          { from: 'f6', to: 'g7', color: 'green' },
          { from: 'c3', to: 'g7', color: 'blue' },
          { from: 'g7', to: 'g8', color: 'red' },
        ],
        highlights: [
          { square: 'g7', color: 'green' },
          { square: 'g8', color: 'red' },
        ],
      },
    ],
  },
  {
    id: 'polgar-2',
    order: 2,
    bookNumber: 2,
    titleAr: 'ثنائي الوزير والحصان على حافة الملك',
    playersEn: 'László Polgár · 5334 Problems #2',
    eventAr: 'كش مات في نقلة واحدة',
    chapterAr: 'قسم 1.1 · كش مات في نقلة',
    difficulty: 'سهل',
    rating: 760,
    turn: 'w',
    fen: '2r2rk1/2q2p1p/6pQ/4P1N1/8/8/PPP5/2KR4 w - - 0 1',
    objectiveAr: 'الأبيض يلعب ويعطي كش مات في نقلة واحدة',
    storyAr:
      'الوزير في h6 والحصان في g5 يصوبان معاً نحو النقطة الضعيفة بجوار الملك الأسود.',
    hintAr: 'ابحث عن المربع الذي يهاجمه الوزير ويحميه الحصان في الوقت نفسه.',
    solutionSummaryAr: '1. Qxh7# كش مات مباشر بدعم الحصان من g5.',
    acceptImmediateCheckmate: true,
    mainLine: ['Qxh7#'],
    solutionTree: {
      'Qxh7#': {
        comment: 'إماتة كلاسيكية! الحصان يحمي الوزير على h7.',
      },
    },
    introAnnotation: {
      titleAr: 'نقطة الضعف h7',
      explanationAr:
        'الحصان في g5 يراقب h7 و f7، بينما ينتظر الوزير على h6 إشارة الانقضاض.',
      arrows: [
        { from: 'g5', to: 'h7', color: 'blue', dashed: true },
        { from: 'h6', to: 'h7', color: 'amber', dashed: true },
      ],
      highlights: [{ square: 'h7', color: 'red' }],
    },
    solutionAnnotations: [
      {
        san: 'Qxh7#',
        titleAr: 'ضربة h7 القاضية',
        explanationAr:
          'الوزير يلتهم البيدق في h7 ويعطي كش مات؛ الملك لا يستطيع أخذ الوزير لأن الحصان في g5 يحميه.',
        arrows: [
          { from: 'h6', to: 'h7', color: 'green' },
          { from: 'g5', to: 'h7', color: 'blue' },
          { from: 'h7', to: 'g8', color: 'red' },
        ],
        highlights: [
          { square: 'h7', color: 'green' },
          { square: 'g8', color: 'red' },
        ],
      },
    ],
  },
  {
    id: 'polgar-3',
    order: 3,
    bookNumber: 3,
    titleAr: 'البيدق المتقدم يصنع الإماتة',
    playersEn: 'László Polgár · 5334 Problems #3',
    eventAr: 'كش مات في نقلة واحدة',
    chapterAr: 'قسم 1.1 · كش مات في نقلة',
    difficulty: 'سهل',
    rating: 770,
    turn: 'w',
    fen: 'r2q1rk1/pp1p1ppp/5PpQ/8/4N3/8/PP3PPP/R5K1 w - - 0 1',
    objectiveAr: 'الأبيض يلعب ويعطي كش مات في نقلة واحدة',
    storyAr:
      'البيدق الأبيض الشجاع وصل إلى f6 وفتح فجوة قاتلة في دفاع الملك الأسود.',
    hintAr: 'حرّك الوزير إلى المربع المحمي ببيدق f6 بجوار الملك مباشرة.',
    solutionSummaryAr: '1. Qg7# كش مات بحماية البيدق الأبيض المتقدم في f6.',
    acceptImmediateCheckmate: true,
    mainLine: ['Qg7#'],
    solutionTree: {
      'Qg7#': {
        comment: 'عمل رائع! البيدق في f6 كان مفتاح الإماتة.',
      },
    },
    introAnnotation: {
      titleAr: 'البيدق المسمار في f6',
      explanationAr:
        'وجود بيدق أبيض في f6 يحمي المربع g7 ويسد مربع الهروب أمام الملك.',
      arrows: [
        { from: 'f6', to: 'g7', color: 'blue', dashed: true },
        { from: 'h6', to: 'g7', color: 'amber', dashed: true },
      ],
      highlights: [
        { square: 'f6', color: 'blue' },
        { square: 'g7', color: 'amber' },
      ],
    },
    solutionAnnotations: [
      {
        san: 'Qg7#',
        titleAr: 'كش مات بحماية البيدق',
        explanationAr:
          'الوزير يدخل إلى g7 ويعطي كش مات محمياً تماماً ببيدق f6.',
        arrows: [
          { from: 'h6', to: 'g7', color: 'green' },
          { from: 'f6', to: 'g7', color: 'blue' },
          { from: 'g7', to: 'g8', color: 'red' },
        ],
        highlights: [
          { square: 'g7', color: 'green' },
          { square: 'g8', color: 'red' },
        ],
      },
    ],
  },
  {
    id: 'polgar-4',
    order: 4,
    bookNumber: 4,
    titleAr: 'الرخ القناص على عمود h',
    playersEn: 'László Polgár · 5334 Problems #4',
    eventAr: 'كش مات في نقلة واحدة',
    chapterAr: 'قسم 1.1 · كش مات في نقلة',
    difficulty: 'سهل',
    rating: 780,
    turn: 'w',
    fen: '6r1/7k/2p1pPp1/3p4/8/1R6/5PPP/5K2 w - - 0 1',
    objectiveAr: 'الأبيض يلعب ويعطي كش مات في نقلة واحدة',
    storyAr:
      'الملك الأسود محاصر على الحافة، وبيدق f6 يمنعه من الهروب إلى g7.',
    hintAr: 'استخدم الرخ لتوجيه كش على عمود h المفتوح.',
    solutionSummaryAr: '1. Rh3# كش مات على عمود h لأن بيدق f6 يغطي مربع g7.',
    acceptImmediateCheckmate: true,
    mainLine: ['Rh3#'],
    solutionTree: {
      'Rh3#': {
        comment: 'دقيق! الرخ يسيطر على عمود h بالكامل والملك محاصر.',
      },
    },
    introAnnotation: {
      titleAr: 'عمود h المكشوف',
      explanationAr:
        'الرخ الأسود يغلق g8 وبيدق f6 يراقب g7، لذا فإن عمود h هو خط الضربة القاضية.',
      arrows: [
        { from: 'f6', to: 'g7', color: 'blue', dashed: true },
        { from: 'b3', to: 'h3', color: 'amber', dashed: true },
      ],
      highlights: [
        { square: 'h7', color: 'red' },
        { square: 'g7', color: 'amber' },
      ],
    },
    solutionAnnotations: [
      {
        san: 'Rh3#',
        titleAr: 'إغلاق عمود h',
        explanationAr:
          'الرخ ينتقل إلى h3 ويعطي كش مات على طول عمود h بدون أي قطعة تستطيع الاعتراض.',
        arrows: [
          { from: 'b3', to: 'h3', color: 'green' },
          { from: 'h3', to: 'h7', color: 'red' },
        ],
        highlights: [
          { square: 'h3', color: 'green' },
          { square: 'h7', color: 'red' },
        ],
      },
    ],
  },
  {
    id: 'polgar-5',
    order: 5,
    bookNumber: 5,
    titleAr: 'إماتة الصف الخلفي بحماية الفيل',
    playersEn: 'László Polgár · 5334 Problems #5',
    eventAr: 'كش مات في نقلة واحدة',
    chapterAr: 'قسم 1.1 · كش مات في نقلة',
    difficulty: 'سهل',
    rating: 790,
    turn: 'w',
    fen: '1r4k1/1q3p2/5Bp1/8/8/8/PP6/1K5R w - - 0 1',
    objectiveAr: 'الأبيض يلعب ويعطي كش مات في نقلة واحدة',
    storyAr:
      'الفيل في f6 يقطع مربعات هروب الملك الأسود ويحمي مربع الاختراق h8.',
    hintAr: 'اندفع بالرخ إلى الصف الثامن ليحميه الفيل.',
    solutionSummaryAr: '1. Rh8# كش مات في الصف الثامن بحماية الفيل من f6.',
    acceptImmediateCheckmate: true,
    mainLine: ['Rh8#'],
    solutionTree: {
      'Rh8#': {
        comment: 'إماتة أنيقة على الصف الأخير!',
      },
    },
    introAnnotation: {
      titleAr: 'تحضير الصف الثامن',
      explanationAr:
        'الفيل في f6 يحمي المربع h8 ويسد المربع g7 أمام الملك.',
      arrows: [
        { from: 'f6', to: 'h8', color: 'blue', dashed: true },
        { from: 'h1', to: 'h8', color: 'amber', dashed: true },
      ],
      highlights: [{ square: 'h8', color: 'amber' }],
    },
    solutionAnnotations: [
      {
        san: 'Rh8#',
        titleAr: 'كش مات بالرخ في h8',
        explanationAr:
          'الرخ يصل للصف الثامن ويعطي كش مات محمياً بالفيل من f6.',
        arrows: [
          { from: 'h1', to: 'h8', color: 'green' },
          { from: 'f6', to: 'h8', color: 'blue' },
          { from: 'h8', to: 'g8', color: 'red' },
        ],
        highlights: [
          { square: 'h8', color: 'green' },
          { square: 'g8', color: 'red' },
        ],
      },
    ],
  },
  {
    id: 'polgar-7',
    order: 6,
    bookNumber: 7,
    titleAr: 'تنسيق الفيل والرخ من زاوية الرقعة',
    playersEn: 'László Polgár · 5334 Problems #7',
    eventAr: 'كش مات في نقلة واحدة',
    chapterAr: 'قسم 1.1 · كش مات في نقلة',
    difficulty: 'سهل',
    rating: 810,
    turn: 'w',
    fen: '4r2k/4r1p1/6p1/8/2B5/8/1PP5/2KR4 w - - 0 1',
    objectiveAr: 'الأبيض يلعب ويعطي كش مات في نقلة واحدة',
    storyAr:
      'الفيل في c4 يمنع الملك من الخروج عبر g8، والرخ الأبيض جاهز لفتح جبهة h.',
    hintAr: 'حرّك الرخ إلى عمود h المفتوح تماماً.',
    solutionSummaryAr: '1. Rh1# كش مات فوري لأن الفيل يغطي g8.',
    acceptImmediateCheckmate: true,
    mainLine: ['Rh1#'],
    solutionTree: {
      'Rh1#': {
        comment: 'رائع! الفيل في c4 قطع كل أمل في الهروب إلى g8.',
      },
    },
    introAnnotation: {
      titleAr: 'سجن الملك في الزاوية',
      explanationAr:
        'الفيل على الوتر c4–g8 يقطع المربع g8، وعمود h خالٍ أمام الرخ.',
      arrows: [
        { from: 'c4', to: 'g8', color: 'blue', dashed: true },
        { from: 'd1', to: 'h1', color: 'amber', dashed: true },
      ],
      highlights: [{ square: 'g8', color: 'blue' }],
    },
    solutionAnnotations: [
      {
        san: 'Rh1#',
        titleAr: 'ضربة عمود h',
        explanationAr:
          'الرخ ينتقل إلى h1 ويهاجم الملك على طول العمود بينما الفيل يمنع الهروب إلى g8.',
        arrows: [
          { from: 'd1', to: 'h1', color: 'green' },
          { from: 'h1', to: 'h8', color: 'red' },
          { from: 'c4', to: 'g8', color: 'blue' },
        ],
        highlights: [
          { square: 'h1', color: 'green' },
          { square: 'h8', color: 'red' },
        ],
      },
    ],
  },
  {
    id: 'polgar-8',
    order: 7,
    bookNumber: 8,
    titleAr: 'الحصان والرخ يحكمان الحصار',
    playersEn: 'László Polgár · 5334 Problems #8',
    eventAr: 'كش مات في نقلة واحدة',
    chapterAr: 'قسم 1.1 · كش مات في نقلة',
    difficulty: 'سهل',
    rating: 830,
    turn: 'w',
    fen: '8/2r1N1pk/8/8/8/2q2p2/2P5/2KR4 w - - 0 1',
    objectiveAr: 'الأبيض يلعب ويعطي كش مات في نقلة واحدة',
    storyAr:
      'الخصم متفوق بوزير، لكن الحصان الأبيض في e7 يغلق مربعي الهروب g8 و g6!',
    hintAr: 'اضرب على عمود h بالرخ قبل أن يتحرك الأسود.',
    solutionSummaryAr: '1. Rh1# كش مات لأن الحصان في e7 يغلق g8 و g6.',
    acceptImmediateCheckmate: true,
    mainLine: ['Rh1#'],
    solutionTree: {
      'Rh1#': {
        comment: 'الدفاع مستحيل! الحصان والرخ أتما المهمة قبل فوات الأوان.',
      },
    },
    introAnnotation: {
      titleAr: 'شبكة الحصان في e7',
      explanationAr:
        'الحصان في e7 يغطي المربعين g8 و g6، وبيدق g7 يسد العمود g.',
      arrows: [
        { from: 'e7', to: 'g8', color: 'blue', dashed: true },
        { from: 'e7', to: 'g6', color: 'blue', dashed: true },
      ],
      highlights: [{ square: 'h7', color: 'red' }],
    },
    solutionAnnotations: [
      {
        san: 'Rh1#',
        titleAr: 'كش مات رغم تفوق الخصم',
        explanationAr:
          'الرخ ينقض على h1 ويعطي كش مات لأن الحصان يقطع كل منافذ الهروب.',
        arrows: [
          { from: 'd1', to: 'h1', color: 'green' },
          { from: 'h1', to: 'h7', color: 'red' },
        ],
        highlights: [
          { square: 'h1', color: 'green' },
          { square: 'h7', color: 'red' },
        ],
      },
    ],
  },
  {
    id: 'polgar-10',
    order: 8,
    bookNumber: 10,
    titleAr: 'كش مات بالفيل في الممر الضيق',
    playersEn: 'László Polgár · 5334 Problems #10',
    eventAr: 'كش مات في نقلة واحدة',
    chapterAr: 'قسم 1.1 · كش مات في نقلة',
    difficulty: 'سهل',
    rating: 850,
    turn: 'w',
    fen: '2kr4/3n4/2p5/8/5B2/8/6PP/5B1K w - - 0 1',
    objectiveAr: 'الأبيض يلعب ويعطي كش مات في نقلة واحدة',
    storyAr:
      'الفيلان في f4 و f1 يسيطران على الأوتار المحيطة بالملك الأسود في c8.',
    hintAr: 'وجّه الفيل على المربعات البيضاء إلى الجانب الأيسر من الرقعة.',
    solutionSummaryAr: '1. Ba6# كش مات بنظام الفيلين المتعامدين.',
    acceptImmediateCheckmate: true,
    mainLine: ['Ba6#'],
    solutionTree: {
      'Ba6#': {
        comment: 'تنسيق مذهل بين الفيلين!',
      },
    },
    introAnnotation: {
      titleAr: 'قوة الفيلين',
      explanationAr:
        'فيل المربعات السوداء في f4 يغلق d6 و b8، والملك محاصر بقطعه.',
      arrows: [
        { from: 'f4', to: 'b8', color: 'blue', dashed: true },
        { from: 'f1', to: 'a6', color: 'amber', dashed: true },
      ],
      highlights: [{ square: 'c8', color: 'red' }],
    },
    solutionAnnotations: [
      {
        san: 'Ba6#',
        titleAr: 'كش مات على الوتر a6–c8',
        explanationAr:
          'فيل f1 يطير إلى a6 ويعطي كش مات لأن الفيل الآخر يغطي b8 ولا توجد قطعة تعترض الوتر.',
        arrows: [
          { from: 'f1', to: 'a6', color: 'green' },
          { from: 'a6', to: 'c8', color: 'red' },
          { from: 'f4', to: 'b8', color: 'blue' },
        ],
        highlights: [
          { square: 'a6', color: 'green' },
          { square: 'c8', color: 'red' },
        ],
      },
    ],
  },
  {
    id: 'polgar-11',
    order: 9,
    bookNumber: 11,
    titleAr: 'سقوط الصف الأخير بالربط الخفي',
    playersEn: 'László Polgár · 5334 Problems #11',
    eventAr: 'كش مات في نقلة واحدة',
    chapterAr: 'قسم 1.1 · كش مات في نقلة',
    difficulty: 'سهل',
    rating: 870,
    turn: 'w',
    fen: 'r1b1kbr1/5ppp/8/6B1/8/8/5PPP/3R3K w - - 0 1',
    objectiveAr: 'الأبيض يلعب ويعطي كش مات في نقلة واحدة',
    storyAr:
      'الأسود لم يبيّت بعد، وفيل g5 يغلق عمود d ومربعي f6 و e7.',
    hintAr: 'اقفز بالرخ إلى الصف الثامن مستفيداً من الفيل في g5.',
    solutionSummaryAr: '1. Rd8# كش مات على طول الصف الثامن؛ الفيل في g5 يغطي e7.',
    acceptImmediateCheckmate: true,
    mainLine: ['Rd8#'],
    solutionTree: {
      'Rd8#': {
        comment: 'إماتة سريعة على عمود d المفتوح!',
      },
    },
    introAnnotation: {
      titleAr: 'الملك غير المبيّت',
      explanationAr:
        'فيل g5 يراقب e7 و d8، والعمود d مفتوح تماماً أمام الرخ.',
      arrows: [
        { from: 'g5', to: 'd8', color: 'blue', dashed: true },
        { from: 'd1', to: 'd8', color: 'amber', dashed: true },
      ],
      highlights: [{ square: 'e8', color: 'red' }],
    },
    solutionAnnotations: [
      {
        san: 'Rd8#',
        titleAr: 'كش مات في d8',
        explanationAr:
          'الرخ يحتل d8 محمياً بالفيل من g5 ويعطي كش مات للملك العالق في الوسط.',
        arrows: [
          { from: 'd1', to: 'd8', color: 'green' },
          { from: 'g5', to: 'd8', color: 'blue' },
          { from: 'd8', to: 'e8', color: 'red' },
        ],
        highlights: [
          { square: 'd8', color: 'green' },
          { square: 'e8', color: 'red' },
        ],
      },
    ],
  },
  {
    id: 'polgar-12',
    order: 10,
    bookNumber: 12,
    titleAr: 'صدمة الفيل والحصان على h7',
    playersEn: 'László Polgár · 5334 Problems #12',
    eventAr: 'كش مات في نقلة واحدة',
    chapterAr: 'قسم 1.1 · كش مات في نقلة',
    difficulty: 'سهل',
    rating: 900,
    turn: 'w',
    fen: 'r4rk1/p6p/1n6/6N1/3B4/3B4/6PP/7K w - - 0 1',
    objectiveAr: 'الأبيض يلعب ويعطي كش مات في نقلة واحدة',
    storyAr:
      'الفيلان المتجاوران في d3 و d4 يهددان جناح الملك، والحصان في g5 يترقب.',
    hintAr: 'التهم بيدق h7 بالفيل الذي يحميه الحصان بينما الفيل الآخر يقطع h8.',
    solutionSummaryAr: '1. Bxh7# كش مات؛ الحصان يحمي الفيل وفيل d4 يغطي h8.',
    acceptImmediateCheckmate: true,
    mainLine: ['Bxh7#'],
    solutionTree: {
      'Bxh7#': {
        comment: 'هجوم الفيلين والحصان نموذج تكتيكي شهير!',
      },
    },
    introAnnotation: {
      titleAr: 'تعاون ثلاثي',
      explanationAr:
        'فيل d4 يراقب h8، والحصان g5 يحمي h7 وفيل d3 جاهز للانقضاض.',
      arrows: [
        { from: 'd4', to: 'h8', color: 'blue', dashed: true },
        { from: 'g5', to: 'h7', color: 'blue', dashed: true },
      ],
      highlights: [{ square: 'h7', color: 'amber' }],
    },
    solutionAnnotations: [
      {
        san: 'Bxh7#',
        titleAr: 'كش مات في h7',
        explanationAr:
          'فيل d3 يلتهم بيدق h7 بحماية الحصان، بينما فيل d4 يمنع الملك من الفرار إلى h8.',
        arrows: [
          { from: 'd3', to: 'h7', color: 'green' },
          { from: 'g5', to: 'h7', color: 'blue' },
          { from: 'd4', to: 'h8', color: 'blue' },
        ],
        highlights: [
          { square: 'h7', color: 'green' },
          { square: 'g8', color: 'red' },
        ],
      },
    ],
  },
  {
    id: 'polgar-13',
    order: 11,
    bookNumber: 13,
    titleAr: 'ضربة نابليون الشهيرة (Scholar’s Mate)',
    playersEn: 'László Polgár · 5334 Problems #13',
    eventAr: 'كش مات في نقلة واحدة',
    chapterAr: 'قسم 1.1 · كش مات في نقلة',
    difficulty: 'سهل',
    rating: 920,
    turn: 'w',
    fen: 'r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5Q2/PPPP1PPP/RNB1K1NR w KQkq - 0 1',
    objectiveAr: 'الأبيض يلعب ويعطي كش مات في نقلة واحدة',
    storyAr:
      'أشهر فخ في بداية الدور: الأسود تجاهل التهديد على النقطة الضعيفة f7.',
    hintAr: 'اضرب أضعف مربع في معسكر الأسود في الافتتاح بالوزير.',
    solutionSummaryAr: '1. Qxf7# إماتة الباحث الشهيرة بحماية الفيل من c4.',
    acceptImmediateCheckmate: true,
    mainLine: ['Qxf7#'],
    solutionTree: {
      'Qxf7#': {
        comment: 'انتبه لهذه الخدعة دائماً في افتتاحياتك!',
      },
    },
    introAnnotation: {
      titleAr: 'نقطة الضعف f7',
      explanationAr:
        'في الافتتاح لا يحمي بيدق f7 سوى الملك، والفيل في c4 والوزير في f3 يجتمعان عليه.',
      arrows: [
        { from: 'c4', to: 'f7', color: 'blue', dashed: true },
        { from: 'f3', to: 'f7', color: 'amber', dashed: true },
      ],
      highlights: [{ square: 'f7', color: 'red' }],
    },
    solutionAnnotations: [
      {
        san: 'Qxf7#',
        titleAr: 'كش مات على f7',
        explanationAr:
          'الوزير يلتهم f7 بحماية الفيل في c4 ويُنهي الدور في 4 نقلات.',
        arrows: [
          { from: 'f3', to: 'f7', color: 'green' },
          { from: 'c4', to: 'f7', color: 'blue' },
          { from: 'f7', to: 'e8', color: 'red' },
        ],
        highlights: [
          { square: 'f7', color: 'green' },
          { square: 'e8', color: 'red' },
        ],
      },
    ],
  },
  {
    id: 'polgar-15',
    order: 12,
    bookNumber: 15,
    titleAr: 'الصف الخلفي تحت نيران الفيل والرخ',
    playersEn: 'László Polgár · 5334 Problems #15',
    eventAr: 'كش مات في نقلة واحدة',
    chapterAr: 'قسم 1.1 · كش مات في نقلة',
    difficulty: 'سهل',
    rating: 950,
    turn: 'w',
    fen: '6k1/5ppp/r1p5/3b4/8/1pB5/1Pr2PPP/3RR1K1 w - - 0 1',
    objectiveAr: 'الأبيض يلعب ويعطي كش مات في نقلة واحدة',
    storyAr:
      'بيادق الأسود الثلاثة تحبس ملكه، ولا يوجد أي مدافع يحرس المربع e8.',
    hintAr: 'استغل غياب الدفاع عن الصف الثامن مباشرة.',
    solutionSummaryAr: '1. Re8# كش مات في الصف الثامن بدون أي حماية للأسود.',
    acceptImmediateCheckmate: true,
    mainLine: ['Re8#'],
    solutionTree: {
      'Re8#': {
        comment: 'إماتة الصف الأخير الكلاسيكية!',
      },
    },
    introAnnotation: {
      titleAr: 'سجن البيادق الثلاثة',
      explanationAr:
        'البيادق f7 و g7 و h7 تمنع الملك من التقدم، والصف الثامن مكشوف للرخ.',
      arrows: [{ from: 'e1', to: 'e8', color: 'amber', dashed: true }],
      highlights: [
        { square: 'e8', color: 'red' },
        { square: 'g8', color: 'amber' },
      ],
    },
    solutionAnnotations: [
      {
        san: 'Re8#',
        titleAr: 'كش مات في الصف الثامن',
        explanationAr:
          'الرخ يندفع إلى e8 ويعطي كش مات نظيفاً للملك المحصور.',
        arrows: [
          { from: 'e1', to: 'e8', color: 'green' },
          { from: 'e8', to: 'g8', color: 'red' },
        ],
        highlights: [
          { square: 'e8', color: 'green' },
          { square: 'g8', color: 'red' },
        ],
      },
    ],
  },

  // ==================== 2.1 White to Move #2 (7 Puzzles) ====================
  {
    id: 'polgar-381',
    order: 13,
    bookNumber: 381,
    titleAr: 'الترقية الذهبية لوزير ثانٍ',
    playersEn: 'László Polgár · 5334 Problems #381',
    eventAr: 'كش مات في نقلتين',
    chapterAr: 'قسم 2.1 · كش مات في نقلتين',
    difficulty: 'متوسط',
    rating: 1080,
    turn: 'w',
    fen: '8/1P1k2p1/5pN1/2Q2K2/8/8/8/8 w - - 0 1',
    objectiveAr: 'الأبيض يلعب ويعطي كش مات في نقلتين',
    storyAr:
      'البيدق الأبيض في b7 ينتظر لحظة الترقية، لكن عليك أولاً إبعاد الملك عن مراقبته.',
    hintAr: 'ابدأ بكش بالوزير يجبر الملك على التوجه نحو c7 أو الصف الخلفي.',
    solutionSummaryAr:
      '1. Qb5+! يجبر الملك نحو c7 ثم 2. b8=Q# تتوج البيدق بوزير وتنهي الدور.',
    acceptImmediateCheckmate: true,
    mainLine: ['Qb5+', 'Kc7', 'b8=Q#'],
    solutionTree: {
      'Qb5+': {
        reply: 'Kc7',
        next: {
          'b8=Q#': {
            comment: 'ترقية قاتلة! الوزير الجديد يحسم الإماتة.',
          },
        },
      },
    },
    introAnnotation: {
      titleAr: 'فكرة الترقية الحاسمة',
      explanationAr:
        'الوزير في c5 والحصان في g6 يضيقان الخناق على الملك، والترقية في b8 قريبة جداً.',
      arrows: [
        { from: 'c5', to: 'b5', color: 'amber', dashed: true },
        { from: 'b7', to: 'b8', color: 'green', dashed: true },
      ],
      highlights: [{ square: 'b8', color: 'green' }],
    },
    solutionAnnotations: [
      {
        san: 'Qb5+',
        titleAr: 'إجبار الملك على التراجع',
        explanationAr:
          'الوزير يعطي كشاً من b5 ويمنع الملك من الاقتراب لإيقاف البيدق.',
        arrows: [
          { from: 'c5', to: 'b5', color: 'green' },
          { from: 'b5', to: 'd7', color: 'red' },
        ],
        highlights: [{ square: 'b5', color: 'green' }],
      },
      {
        san: 'Kc7',
        titleAr: 'الرد الوحيد للملك',
        explanationAr: 'الملك يذهب إلى c7 محاولاً البقاء قريباً، لكن دون جدوى.',
        arrows: [{ from: 'd7', to: 'c7', color: 'amber' }],
        highlights: [{ square: 'c7', color: 'amber' }],
      },
      {
        san: 'b8=Q#',
        titleAr: 'ترقية بيدق وكش مات!',
        explanationAr:
          'البيدق يترقى لوزير في b8 ويعطي كش مات مباشرة بدعم الوزير في b5.',
        arrows: [
          { from: 'b7', to: 'b8', color: 'green' },
          { from: 'b5', to: 'b8', color: 'blue' },
          { from: 'b8', to: 'c7', color: 'red' },
        ],
        highlights: [
          { square: 'b8', color: 'green' },
          { square: 'c7', color: 'red' },
        ],
      },
    ],
  },
  {
    id: 'polgar-384',
    order: 14,
    bookNumber: 384,
    titleAr: 'جرّ الملك إلى وسط المصيدة',
    playersEn: 'László Polgár · 5334 Problems #384',
    eventAr: 'كش مات في نقلتين',
    chapterAr: 'قسم 2.1 · كش مات في نقلتين',
    difficulty: 'متوسط',
    rating: 1120,
    turn: 'w',
    fen: '8/8/8/6p1/6Pp/7k/5K2/5bQ1 w - - 0 1',
    objectiveAr: 'الأبيض يلعب ويعطي كش مات في نقلتين',
    storyAr:
      'الخصم يملك فيلاً إضافياً، لكن ملكه متقدم جداً ومكشوف أمام الوزير الأبيض.',
    hintAr: 'قدّم كشاً من زاوية الرقعة يجبر الملك على التقاط بيدق g4.',
    solutionSummaryAr:
      '1. Qh1+ Kxg4 2. Qf3# تجبر الملك على الخروج لتلقّي الكش مات.',
    acceptImmediateCheckmate: true,
    mainLine: ['Qh1+', 'Kxg4', 'Qf3#'],
    solutionTree: {
      'Qh1+': {
        reply: 'Kxg4',
        next: {
          'Qf3#': {
            comment: 'دقيق! الملك أُجبر على السير إلى فخ f3.',
          },
        },
      },
    },
    introAnnotation: {
      titleAr: 'ملِك في العراء',
      explanationAr:
        'الوزير في g1 يمكنه مهاجمة عمود h لإجبار الملك على أخذ البيدق g4.',
      arrows: [{ from: 'g1', to: 'h1', color: 'amber', dashed: true }],
      highlights: [{ square: 'h3', color: 'red' }],
    },
    solutionAnnotations: [
      {
        san: 'Qh1+',
        titleAr: 'كش إجباري في الزاوية',
        explanationAr: 'الوزير يعطي كشاً على h1 فيغلق كل مربعات الهروب عدا g4.',
        arrows: [
          { from: 'g1', to: 'h1', color: 'green' },
          { from: 'h1', to: 'h3', color: 'red' },
        ],
        highlights: [{ square: 'h1', color: 'green' }],
      },
      {
        san: 'Kxg4',
        titleAr: 'الملك يلتقط البيدق مجبراً',
        explanationAr: 'النقلة القانونية الوحيدة للأسود هي أخذ بيدق g4.',
        arrows: [{ from: 'h3', to: 'g4', color: 'amber' }],
        highlights: [{ square: 'g4', color: 'amber' }],
      },
      {
        san: 'Qf3#',
        titleAr: 'كش مات بالوزير في f3',
        explanationAr:
          'الوزير يتقدم إلى f3 بحماية الملك الأبيض ليُتم الإماتة بالكامل.',
        arrows: [
          { from: 'h1', to: 'f3', color: 'green' },
          { from: 'f2', to: 'f3', color: 'blue' },
          { from: 'f3', to: 'g4', color: 'red' },
        ],
        highlights: [
          { square: 'f3', color: 'green' },
          { square: 'g4', color: 'red' },
        ],
      },
    ],
  },
  {
    id: 'polgar-385',
    order: 15,
    bookNumber: 385,
    titleAr: 'النقلة الصامتة القاتلة',
    playersEn: 'László Polgár · 5334 Problems #385',
    eventAr: 'كش مات في نقلتين',
    chapterAr: 'قسم 2.1 · كش مات في نقلتين',
    difficulty: 'متوسط',
    rating: 1160,
    turn: 'w',
    fen: '8/1p6/1B6/8/k1P5/p1K5/8/R7 w - - 0 1',
    objectiveAr: 'الأبيض يلعب ويعطي كش مات في نقلتين',
    storyAr:
      'أحياناً لا تبدأ الإماتة بكش! أزح الفيل عن عمود الرخ لتهديد لا يُصد.',
    hintAr: 'حرّك الفيل إلى المربع c5 لتفتح طريق الرخ وتغلق هروب الملك.',
    solutionSummaryAr:
      '1. Bc5! نقلة صامتة تهدد 2. Rxa3# و 2. Rxa2# أيهما لعب الأسود.',
    acceptImmediateCheckmate: true,
    mainLine: ['Bc5', 'a2', 'Rxa2#'],
    solutionTree: {
      Bc5: {
        reply: 'a2',
        next: {
          'Rxa2#': {
            comment: 'تكتيك رائع! النقلة الهادئة كانت أفتك من أي كش.',
          },
        },
      },
    },
    introAnnotation: {
      titleAr: 'تهديد بدون كش',
      explanationAr:
        'الرخ في a1 يراقب عمود a خلف البيدق a3، والفيل في b6 يعرقل تقدم بيدق b7.',
      arrows: [
        { from: 'b6', to: 'c5', color: 'amber', dashed: true },
        { from: 'a1', to: 'a4', color: 'red', dashed: true },
      ],
      highlights: [{ square: 'a4', color: 'red' }],
    },
    solutionAnnotations: [
      {
        san: 'Bc5',
        titleAr: 'النقلة الصامتة',
        explanationAr:
          'الفيل ينسحب إلى c5 مهدداً بكش مات عبر عمود a، ولا يملك الأسود أي دفاع.',
        arrows: [
          { from: 'b6', to: 'c5', color: 'green' },
          { from: 'c5', to: 'a3', color: 'blue' },
        ],
        highlights: [{ square: 'c5', color: 'green' }],
      },
      {
        san: 'a2',
        titleAr: 'دفع البيدق لتجنب الأسر',
        explanationAr: 'الأسود يحاول الهرب ببيدقه إلى a2.',
        arrows: [{ from: 'a3', to: 'a2', color: 'amber' }],
        highlights: [{ square: 'a2', color: 'amber' }],
      },
      {
        san: 'Rxa2#',
        titleAr: 'كش مات على عمود a',
        explanationAr:
          'الرخ يلتهم البيدق في a2 ويعطي كش مات؛ الفيل في c5 يغطي b4 وملك c3 يراقب b3 و b4.',
        arrows: [
          { from: 'a1', to: 'a2', color: 'green' },
          { from: 'a2', to: 'a4', color: 'red' },
        ],
        highlights: [
          { square: 'a2', color: 'green' },
          { square: 'a4', color: 'red' },
        ],
      },
    ],
  },
  {
    id: 'polgar-386',
    order: 16,
    bookNumber: 386,
    titleAr: 'خنق الملك في الزاوية بالحصان',
    playersEn: 'László Polgár · 5334 Problems #386',
    eventAr: 'كش مات في نقلتين',
    chapterAr: 'قسم 2.1 · كش مات في نقلتين',
    difficulty: 'متوسط',
    rating: 1180,
    turn: 'w',
    fen: '8/8/8/n7/K7/N1p5/k1B5/1R6 w - - 0 1',
    objectiveAr: 'الأبيض يلعب ويعطي كش مات في نقلتين',
    storyAr:
      'الحصان الأسود في a5 يحرس المربع c4 ويمنع الإماتة. كيف تحسم الموقف بنقلتين؟',
    hintAr: 'اقفز بالحصان من a3 إلى b5 لتفتح تهديد Nxc3#.',
    solutionSummaryAr: '1. Nb5! تهدد 2. Nxc3#، والحصان الأسود عاجز عن منعها.',
    acceptImmediateCheckmate: true,
    mainLine: ['Nb5', 'Nc4', 'Nxc3#'],
    solutionTree: {
      Nb5: {
        reply: 'Nc4',
        next: {
          'Nxc3#': {
            comment: 'حصار متكامل! الملك محاصر بين الرخ والفيل والحصان.',
          },
        },
      },
    },
    introAnnotation: {
      titleAr: 'تجهيز ضربة الحصان',
      explanationAr:
        'الرخ في b1 والفيل في c2 يحبسان الملك الأسود في a2، وينقصنا كش بالحصان على c3.',
      arrows: [{ from: 'a3', to: 'b5', color: 'amber', dashed: true }],
      highlights: [{ square: 'c3', color: 'red' }],
    },
    solutionAnnotations: [
      {
        san: 'Nb5',
        titleAr: 'القفز إلى b5',
        explanationAr:
          'الحصان يذهب إلى b5 مهدداً بـ Nxc3# وفي الوقت نفسه يحمي المربعات المجاورة.',
        arrows: [
          { from: 'a3', to: 'b5', color: 'green' },
          { from: 'b5', to: 'c3', color: 'red', dashed: true },
        ],
        highlights: [{ square: 'b5', color: 'green' }],
      },
      {
        san: 'Nc4',
        titleAr: 'محاولة يائسة بالحصان',
        explanationAr: 'الأسود يحرك حصانه إلى c4 لكن ذلك لا يمنع ضربة c3.',
        arrows: [{ from: 'a5', to: 'c4', color: 'amber' }],
        highlights: [{ square: 'c4', color: 'amber' }],
      },
      {
        san: 'Nxc3#',
        titleAr: 'كش مات بالحصان!',
        explanationAr:
          'الحصان يلتهم البيدق في c3 ويعطي كش مات من داخل الميدان.',
        arrows: [
          { from: 'b5', to: 'c3', color: 'green' },
          { from: 'c3', to: 'a2', color: 'red' },
        ],
        highlights: [
          { square: 'c3', color: 'green' },
          { square: 'a2', color: 'red' },
        ],
      },
    ],
  },
  {
    id: 'polgar-388',
    order: 17,
    bookNumber: 388,
    titleAr: 'زوغزوانغ في الزاوية',
    playersEn: 'László Polgár · 5334 Problems #388',
    eventAr: 'كش مات في نقلتين',
    chapterAr: 'قسم 2.1 · كش مات في نقلتين',
    difficulty: 'متوسط',
    rating: 1200,
    turn: 'w',
    fen: '8/8/8/p7/Q7/2Kp4/b2P4/k7 w - - 0 1',
    objectiveAr: 'الأبيض يلعب ويعطي كش مات في نقلتين',
    storyAr:
      'لا تترك الأسود يتنفس: نقلة هادئة بالوزير تضعه في مأزق إجباري (Zugzwang).',
    hintAr: 'تراجع خطوة بالوزير على نفس العمود لتحاصر المربع b2.',
    solutionSummaryAr: '1. Qa3! تجبر الملك على b1 ثم 2. Qb2# كش مات.',
    acceptImmediateCheckmate: true,
    mainLine: ['Qa3', 'Kb1', 'Qb2#'],
    solutionTree: {
      Qa3: {
        reply: 'Kb1',
        next: {
          'Qb2#': {
            comment: 'دقة متناهية! إغلاق الزاوية بالوزير.',
          },
        },
      },
    },
    introAnnotation: {
      titleAr: 'استغلال ربط الفيل',
      explanationAr:
        'الوزير يمكنه الضغط على الفيل a2 وعلى المربع b2 في آن واحد.',
      arrows: [{ from: 'a4', to: 'a3', color: 'amber', dashed: true }],
      highlights: [{ square: 'a1', color: 'red' }],
    },
    solutionAnnotations: [
      {
        san: 'Qa3',
        titleAr: 'ضغط هادئ في a3',
        explanationAr:
          'الوزير يتقدم إلى a3 فيربط الفيل ويمنع بقاء الملك في مكانه أمام التهديد.',
        arrows: [
          { from: 'a4', to: 'a3', color: 'green' },
          { from: 'a3', to: 'b2', color: 'red', dashed: true },
        ],
        highlights: [{ square: 'a3', color: 'green' }],
      },
      {
        san: 'Kb1',
        titleAr: 'دخول الملك إلى b1',
        explanationAr: 'الملك يتحرك إلى b1 هرباً من الإماتة في الزاوية.',
        arrows: [{ from: 'a1', to: 'b1', color: 'amber' }],
        highlights: [{ square: 'b1', color: 'amber' }],
      },
      {
        san: 'Qb2#',
        titleAr: 'كش مات بحماية الملك',
        explanationAr:
          'الوزير يدخل إلى b2 محمياً بالملك الأبيض في c3 ليغلق كل المنافذ.',
        arrows: [
          { from: 'a3', to: 'b2', color: 'green' },
          { from: 'c3', to: 'b2', color: 'blue' },
          { from: 'b2', to: 'b1', color: 'red' },
        ],
        highlights: [
          { square: 'b2', color: 'green' },
          { square: 'b1', color: 'red' },
        ],
      },
    ],
  },
  {
    id: 'polgar-389',
    order: 18,
    bookNumber: 389,
    titleAr: 'شَبَكة الوزير والحصان في الوسط',
    playersEn: 'László Polgár · 5334 Problems #389',
    eventAr: 'كش مات في نقلتين',
    chapterAr: 'قسم 2.1 · كش مات في نقلتين',
    difficulty: 'متوسط',
    rating: 1220,
    turn: 'w',
    fen: '8/8/2p5/2K5/1PQ5/4N3/3k4/6N1 w - - 0 1',
    objectiveAr: 'الأبيض يلعب ويعطي كش مات في نقلتين',
    storyAr:
      'الوزير والحصانان يشكلون سياجاً محكماً؛ ادفع الملك الأسود إلى الصف الأول.',
    hintAr: 'وجّه كشاً بالوزير في e2 ليصبح المربع c2 نقطة النهاية.',
    solutionSummaryAr: '1. Qe2+ Kc1 2. Qc2# كش مات بحماية الحصان في e3.',
    acceptImmediateCheckmate: true,
    mainLine: ['Qe2+', 'Kc1', 'Qc2#'],
    solutionTree: {
      'Qe2+': {
        reply: 'Kc1',
        next: {
          'Qc2#': {
            comment: 'نهاية سلسة! الحصان في e3 حرس مربع c2 ببراعة.',
          },
        },
      },
    },
    introAnnotation: {
      titleAr: 'دور الحصان في e3',
      explanationAr:
        'الحصان في e3 يراقب c2 و d1، بينما الحصان في g1 يغطي e2.',
      arrows: [
        { from: 'e3', to: 'c2', color: 'blue', dashed: true },
        { from: 'c4', to: 'e2', color: 'amber', dashed: true },
      ],
      highlights: [{ square: 'd2', color: 'red' }],
    },
    solutionAnnotations: [
      {
        san: 'Qe2+',
        titleAr: 'كش في المربع المحمي',
        explanationAr:
          'الوزير يعطي كشاً من e2 محمياً بالحصان في g1 ويجبر الملك على الصف الأول.',
        arrows: [
          { from: 'c4', to: 'e2', color: 'green' },
          { from: 'g1', to: 'e2', color: 'blue' },
        ],
        highlights: [{ square: 'e2', color: 'green' }],
      },
      {
        san: 'Kc1',
        titleAr: 'تراجع الملك إلى c1',
        explanationAr: 'الملك الأسود يضطر للتراجع إلى c1.',
        arrows: [{ from: 'd2', to: 'c1', color: 'amber' }],
        highlights: [{ square: 'c1', color: 'amber' }],
      },
      {
        san: 'Qc2#',
        titleAr: 'كش مات بحماية الحصان',
        explanationAr:
          'الوزير ينتقل إلى c2 محمياً بالحصان في e3 ويعطي كش مات.',
        arrows: [
          { from: 'e2', to: 'c2', color: 'green' },
          { from: 'e3', to: 'c2', color: 'blue' },
          { from: 'c2', to: 'c1', color: 'red' },
        ],
        highlights: [
          { square: 'c2', color: 'green' },
          { square: 'c1', color: 'red' },
        ],
      },
    ],
  },
  {
    id: 'polgar-390',
    order: 19,
    bookNumber: 390,
    titleAr: 'التضحية ببيدق لفتح مربع الإماتة',
    playersEn: 'László Polgár · 5334 Problems #390',
    eventAr: 'كش مات في نقلتين',
    chapterAr: 'قسم 2.1 · كش مات في نقلتين',
    difficulty: 'متوسط',
    rating: 1240,
    turn: 'w',
    fen: '8/7N/5Np1/2K1kPQ1/8/8/8/8 w - - 0 1',
    objectiveAr: 'الأبيض يلعب ويعطي كش مات في نقلتين',
    storyAr:
      'البيدق الأبيض في f5 مكشوف! اتركه طُعماً لتجذب الملك إلى المربع القاتل.',
    hintAr: 'اقترب بالوزير من e3 مع كش، ثم أنهِ الدور على عمود e.',
    solutionSummaryAr:
      '1. Qe3+ Kxf5 2. Qe4# استغلال أنيق لحماية الحصانين ومربع e4.',
    acceptImmediateCheckmate: true,
    mainLine: ['Qe3+', 'Kxf5', 'Qe4#'],
    solutionTree: {
      'Qe3+': {
        reply: 'Kxf5',
        next: {
          'Qe4#': {
            comment: 'مصيدة محكمة! الحصانان غطيا كل مربعات الفرار.',
          },
        },
      },
    },
    introAnnotation: {
      titleAr: 'فخ البيدق f5',
      explanationAr:
        'الحصانان في h7 و f6 يراقبان f6 و e4 و g4، والوزير يبحث عن كش يطرد الملك لـ f5.',
      arrows: [{ from: 'g5', to: 'e3', color: 'amber', dashed: true }],
      highlights: [{ square: 'e5', color: 'red' }],
    },
    solutionAnnotations: [
      {
        san: 'Qe3+',
        titleAr: 'كش يفتح الطريق لـ f5',
        explanationAr:
          'الوزير يعطي كشاً من e3 فيضطر الملك الأسود لالتهام البيدق f5.',
        arrows: [
          { from: 'g5', to: 'e3', color: 'green' },
          { from: 'e3', to: 'e5', color: 'red' },
        ],
        highlights: [{ square: 'e3', color: 'green' }],
      },
      {
        san: 'Kxf5',
        titleAr: 'الملك يبتلع الطعم',
        explanationAr: 'الملك يأخذ البيدق في f5 وهو المربع الوحيد المتاح له.',
        arrows: [{ from: 'e5', to: 'f5', color: 'amber' }],
        highlights: [{ square: 'f5', color: 'amber' }],
      },
      {
        san: 'Qe4#',
        titleAr: 'كش مات في الوسط',
        explanationAr:
          'الوزير يتقدم إلى e4 بحماية الحصان في f6 ويعطي كش مات نهائياً.',
        arrows: [
          { from: 'e3', to: 'e4', color: 'green' },
          { from: 'f6', to: 'e4', color: 'blue' },
          { from: 'e4', to: 'f5', color: 'red' },
        ],
        highlights: [
          { square: 'e4', color: 'green' },
          { square: 'f5', color: 'red' },
        ],
      },
    ],
  },

  // ==================== 2.2 Combinations #2 (11 Puzzles) ====================
  {
    id: 'polgar-451',
    order: 20,
    bookNumber: 451,
    titleAr: 'تضحية الحصان لكشف مسار الوزير',
    playersEn: 'László Polgár · 5334 Problems #451',
    eventAr: 'تركيبات كش مات في نقلتين',
    chapterAr: 'قسم 2.2 · تركيبات تكتيكية #2',
    difficulty: 'متوسط',
    rating: 1290,
    turn: 'w',
    fen: '2Q5/pN5p/1p4p1/2p5/k1Pn4/P7/1P2rPPP/1KR5 w - - 0 1',
    objectiveAr: 'الأبيض يلعب ويعطي كش مات في نقلتين',
    storyAr:
      'الخصم يهدد بالهجوم على ملكك، لكن الملك الأسود عالق على حافة الرقعة عند a4.',
    hintAr: 'ضحِّ بالحصان في c5 مع كش لتسحب الملك وتفتح الطريق للوزير.',
    solutionSummaryAr:
      '1. Nxc5+ Ka5 2. Qa6# تضحية الحصان تفتح العمود والقطر لإماتة فورية.',
    acceptImmediateCheckmate: true,
    mainLine: ['Nxc5+', 'Ka5', 'Qa6#'],
    solutionTree: {
      'Nxc5+': {
        reply: 'Ka5',
        next: {
          'Qa6#': {
            comment: 'تكتيك رائع! تضحية الحصان فتحت باب الإماتة.',
          },
        },
      },
    },
    introAnnotation: {
      titleAr: 'اقتحام جانب الملك',
      explanationAr:
        'الوزير في c8 بعيد حالياً عن الملك، لكن الحصان في b7 يستطيع الضرب في c5 فوراً.',
      arrows: [
        { from: 'b7', to: 'c5', color: 'amber', dashed: true },
        { from: 'c8', to: 'a6', color: 'red', dashed: true },
      ],
      highlights: [{ square: 'a4', color: 'red' }],
    },
    solutionAnnotations: [
      {
        san: 'Nxc5+',
        titleAr: 'كش ساحق بالحصان',
        explanationAr:
          'الحصان يلتهم البيدق c5 بكش؛ إذا لم يأخذه البيدق سيضطر الملك للرجوع إلى a5.',
        arrows: [
          { from: 'b7', to: 'c5', color: 'green' },
          { from: 'c5', to: 'a4', color: 'red' },
        ],
        highlights: [{ square: 'c5', color: 'green' }],
      },
      {
        san: 'Ka5',
        titleAr: 'انسحاب الملك إلى a5',
        explanationAr: 'الملك يتراجع إلى a5 ليحاول الاحتماء، لكن مربع a6 أصبح مكشوفاً.',
        arrows: [{ from: 'a4', to: 'a5', color: 'amber' }],
        highlights: [{ square: 'a5', color: 'amber' }],
      },
      {
        san: 'Qa6#',
        titleAr: 'كش مات بالوزير في a6',
        explanationAr:
          'الوزير ينزل إلى a6 بحماية الحصان في c5 ليُغلق كل منافذ الملك.',
        arrows: [
          { from: 'c8', to: 'a6', color: 'green' },
          { from: 'c5', to: 'a6', color: 'blue' },
          { from: 'a6', to: 'a5', color: 'red' },
        ],
        highlights: [
          { square: 'a6', color: 'green' },
          { square: 'a5', color: 'red' },
        ],
      },
    ],
  },
  {
    id: 'polgar-452',
    order: 21,
    bookNumber: 452,
    titleAr: 'تضحية الحصان لفتح عمود f',
    playersEn: 'László Polgár · 5334 Problems #452',
    eventAr: 'تركيبات كش مات في نقلتين',
    chapterAr: 'قسم 2.2 · تركيبات تكتيكية #2',
    difficulty: 'متوسط',
    rating: 1330,
    turn: 'w',
    fen: 'r1bq1rk1/ppp2r1p/2np1nNQ/2bNp3/2B1P3/3P4/PPP2PPP/R3K2R w KQ - 0 1',
    objectiveAr: 'الأبيض يلعب ويعطي كش مات في نقلتين',
    storyAr:
      'الوزير في h6 والحصان في d5 يضغطان على الحصان المدافع في f6.',
    hintAr: 'ضحِّ بالحصان في f6 بكش مزدوج الأثر لإبعاد الوزير الأسود أو فتح عمود f.',
    solutionSummaryAr:
      '1. Nxf6+! Qxf6 2. Qf8# تضحية الحصان تزيل المدافع وتُدخل الوزير للمربع المميت.',
    acceptImmediateCheckmate: true,
    mainLine: ['Nxf6+', 'Qxf6', 'Qf8#'],
    solutionTree: {
      'Nxf6+': {
        reply: 'Qxf6',
        next: {
          'Qf8#': {
            comment: 'ضربة خيالية! التضحية على f6 حطمت كل الدفاع.',
          },
        },
      },
    },
    introAnnotation: {
      titleAr: 'تحطيم عمود f',
      explanationAr:
        'الوزير في h6 والحصان في g6 يراقبان المربع f8، والربط على f7 يمنع أي تدخل.',
      arrows: [
        { from: 'd5', to: 'f6', color: 'amber', dashed: true },
        { from: 'c4', to: 'f7', color: 'blue', dashed: true },
      ],
      highlights: [
        { square: 'f6', color: 'red' },
        { square: 'f8', color: 'amber' },
      ],
    },
    solutionAnnotations: [
      {
        san: 'Nxf6+',
        titleAr: 'تضحية الحصان بكش',
        explanationAr:
          'الحصان يضحي بنفسه في f6 بكش؛ الوزير الأسود مجبر على أخذه لأن الرخ في f7 مربوط.',
        arrows: [
          { from: 'd5', to: 'f6', color: 'green' },
          { from: 'f6', to: 'g8', color: 'red' },
        ],
        highlights: [{ square: 'f6', color: 'green' }],
      },
      {
        san: 'Qxf6',
        titleAr: 'الوزير الأسود يأخذ مجبراً',
        explanationAr: 'بأخذ الحصان يترك الوزير المربع f8 دون أي حماية حقيقية.',
        arrows: [{ from: 'd8', to: 'f6', color: 'amber' }],
        highlights: [{ square: 'f6', color: 'amber' }],
      },
      {
        san: 'Qf8#',
        titleAr: 'كش مات بالوزير في f8!',
        explanationAr:
          'الوزير يقتحم المربع f8 بحماية الحصان في g6 وينهى المباراة فوراً.',
        arrows: [
          { from: 'h6', to: 'f8', color: 'green' },
          { from: 'g6', to: 'f8', color: 'blue' },
          { from: 'f8', to: 'g8', color: 'red' },
        ],
        highlights: [
          { square: 'f8', color: 'green' },
          { square: 'g8', color: 'red' },
        ],
      },
    ],
  },
  {
    id: 'polgar-454',
    order: 22,
    bookNumber: 454,
    titleAr: 'تضحية الرخ الكلاسيكية على h7',
    playersEn: 'László Polgár · 5334 Problems #454',
    eventAr: 'تركيبات كش مات في نقلتين',
    chapterAr: 'قسم 2.2 · تركيبات تكتيكية #2',
    difficulty: 'متوسط',
    rating: 1360,
    turn: 'w',
    fen: '3nq2k/1prb2rp/p2P1Qp1/4N3/Pn6/1B5R/1P3PPP/3R2K1 w - - 0 1',
    objectiveAr: 'الأبيض يلعب ويعطي كش مات في نقلتين',
    storyAr:
      'الوزير الأبيض في f6 يفتح باب التضحية المذهلة على بيدق الزاوية h7!',
    hintAr: 'اضرب بالرخ في h7 مباشرة ثم أدخل الوزير لعمود h.',
    solutionSummaryAr:
      '1. Rxh7+! Kxh7 2. Qh4# تضحية الرخ تفتح عمود h وتجبر الملك على تلقي الإماتة.',
    acceptImmediateCheckmate: true,
    mainLine: ['Rxh7+', 'Kxh7', 'Qh4#'],
    solutionTree: {
      'Rxh7+': {
        reply: 'Kxh7',
        next: {
          'Qh4#': {
            comment: 'تضحية رخ نموذجية على عمود h!',
          },
        },
      },
    },
    introAnnotation: {
      titleAr: 'الربط على عمود h وقطر b3–g8',
      explanationAr:
        'فيل b3 يقطع المربع g8، وعمود h جاهز لتضحية الرخ على h7.',
      arrows: [
        { from: 'b3', to: 'g8', color: 'blue', dashed: true },
        { from: 'h3', to: 'h7', color: 'amber', dashed: true },
      ],
      highlights: [{ square: 'h7', color: 'red' }],
    },
    solutionAnnotations: [
      {
        san: 'Rxh7+',
        titleAr: 'تضحية الرخ في h7',
        explanationAr:
          'الرخ يلتهم بيدق h7 بكش؛ الملك مجبر على استعادة الرخ لأنه مربوط بالحصان والفيل.',
        arrows: [
          { from: 'h3', to: 'h7', color: 'green' },
          { from: 'h7', to: 'h8', color: 'red' },
        ],
        highlights: [{ square: 'h7', color: 'green' }],
      },
      {
        san: 'Kxh7',
        titleAr: 'أسر الرخ إجبارياً',
        explanationAr: 'الرخ في g7 مربوط ببيدق g6 والفيل في b3 يغطي g8.',
        arrows: [{ from: 'h8', to: 'h7', color: 'amber' }],
        highlights: [{ square: 'h7', color: 'amber' }],
      },
      {
        san: 'Qh4#',
        titleAr: 'كش مات على عمود h',
        explanationAr:
          'الوزير يدخل إلى h4 ويعطي كش مات لأن الفيل في b3 والحصان في e5 يقطعان كل منافذ الهروب.',
        arrows: [
          { from: 'f6', to: 'h4', color: 'green' },
          { from: 'h4', to: 'h7', color: 'red' },
        ],
        highlights: [
          { square: 'h4', color: 'green' },
          { square: 'h7', color: 'red' },
        ],
      },
    ],
  },
  {
    id: 'polgar-455',
    order: 23,
    bookNumber: 455,
    titleAr: 'إبعاد الوزير عن مربع الإعدام',
    playersEn: 'László Polgár · 5334 Problems #455',
    eventAr: 'تركيبات كش مات في نقلتين',
    chapterAr: 'قسم 2.2 · تركيبات تكتيكية #2',
    difficulty: 'متوسط',
    rating: 1390,
    turn: 'w',
    fen: 'r6R/ppkb2r1/1nqN4/6p1/3Q4/1P3P2/1PP3P1/2KR4 w - - 0 1',
    objectiveAr: 'الأبيض يلعب ويعطي كش مات في نقلتين',
    storyAr:
      'الوزير الأسود في c6 يدافع عن المربع القاتل d6. كيف تبعده في نقلة واحدة؟',
    hintAr: 'اقفز بالحصان إلى b5 بكش لتجبر الوزير على ترك حماية d6.',
    solutionSummaryAr:
      '1. Nb5+! Qxb5 2. Qd6# تضحية الحصان تجذب الوزير وتسمح بدخول الوزير الأبيض.',
    acceptImmediateCheckmate: true,
    mainLine: ['Nb5+', 'Qxb5', 'Qd6#'],
    solutionTree: {
      'Nb5+': {
        reply: 'Qxb5',
        next: {
          'Qd6#': {
            comment: 'تكتيك الإبعاد (Deflection) في أبهى صوره!',
          },
        },
      },
    },
    introAnnotation: {
      titleAr: 'مشكلة المدافع الوحيد',
      explanationAr:
        'الرخ في h8 يقطع الصف الثامن، فقط الوزير في c6 يحرس d6 ويمنع الكش مات.',
      arrows: [
        { from: 'd6', to: 'b5', color: 'amber', dashed: true },
        { from: 'd4', to: 'd6', color: 'red', dashed: true },
      ],
      highlights: [{ square: 'c6', color: 'amber' }],
    },
    solutionAnnotations: [
      {
        san: 'Nb5+',
        titleAr: 'تضحية الإبعاد بالحصان',
        explanationAr:
          'الحصان يعطي كشاً من b5 ويهاجم الوزير؛ الوزير الأسود مجبر على أخذه.',
        arrows: [
          { from: 'd6', to: 'b5', color: 'green' },
          { from: 'b5', to: 'c7', color: 'red' },
        ],
        highlights: [{ square: 'b5', color: 'green' }],
      },
      {
        san: 'Qxb5',
        titleAr: 'سقوط الفخ على الوزير',
        explanationAr: 'أخذ الحصان يترك المربع d6 خالياً بلا أي حراسة.',
        arrows: [{ from: 'c6', to: 'b5', color: 'amber' }],
        highlights: [{ square: 'b5', color: 'amber' }],
      },
      {
        san: 'Qd6#',
        titleAr: 'كش مات بالوزير في d6',
        explanationAr:
          'الوزير يدخل إلى d6 بحماية الرخ من d1 ويعطي كش مات نظيفاً.',
        arrows: [
          { from: 'd4', to: 'd6', color: 'green' },
          { from: 'd1', to: 'd6', color: 'blue' },
          { from: 'd6', to: 'c7', color: 'red' },
        ],
        highlights: [
          { square: 'd6', color: 'green' },
          { square: 'c7', color: 'red' },
        ],
      },
    ],
  },
  {
    id: 'polgar-470',
    order: 24,
    bookNumber: 470,
    titleAr: 'تضحية الوزير لاقتحام مربع f7',
    playersEn: 'László Polgár · 5334 Problems #470',
    eventAr: 'تركيبات كش مات في نقلتين',
    chapterAr: 'قسم 2.2 · تركيبات تكتيكية #2',
    difficulty: 'متوسط',
    rating: 1420,
    turn: 'w',
    fen: 'rn1qkb1r/1p3ppp/p2P1nb1/3QN3/2B5/2N5/PP3PPP/R1B1K2R w KQkq - 0 1',
    objectiveAr: 'الأبيض يلعب ويعطي كش مات في نقلتين',
    storyAr:
      'الوزير والفيل والحصان يصوبون جميعاً على النقطة الضعيفة f7 والملك محاصر.',
    hintAr: 'ضحِّ بالوزير مباشرة على المربع f7 ثم أكمل بالفيل.',
    solutionSummaryAr:
      '1. Qxf7+! Bxf7 2. Bxf7# تضحية وزير رائعة تفتح الطريق لإماتة الفيل والحصان.',
    acceptImmediateCheckmate: true,
    mainLine: ['Qxf7+', 'Bxf7', 'Bxf7#'],
    solutionTree: {
      'Qxf7+': {
        reply: 'Bxf7',
        next: {
          'Bxf7#': {
            comment: 'تضحية وزير مذهلة تساوي اللقب!',
          },
        },
      },
    },
    introAnnotation: {
      titleAr: 'تجمّع القوى على f7',
      explanationAr:
        'الوزير d5 والفيل c4 والحصان e5 يضغطون على f7، وفيل g6 هو المدافع الوحيد.',
      arrows: [
        { from: 'd5', to: 'f7', color: 'amber', dashed: true },
        { from: 'c4', to: 'f7', color: 'blue', dashed: true },
      ],
      highlights: [{ square: 'f7', color: 'red' }],
    },
    solutionAnnotations: [
      {
        san: 'Qxf7+',
        titleAr: 'تضحية الوزير المذهلة!',
        explanationAr:
          'الوزير يقتحم f7 بكش رغم وجود فيل g6؛ الأسود مجبر على استعادة الوزير بالفيل.',
        arrows: [
          { from: 'd5', to: 'f7', color: 'green' },
          { from: 'f7', to: 'e8', color: 'red' },
        ],
        highlights: [{ square: 'f7', color: 'green' }],
      },
      {
        san: 'Bxf7',
        titleAr: 'الفيل يأخذ الوزير',
        explanationAr: 'الفيل مجبر على التقاط الوزير لكن مربع f7 لا يزال تحت نيران الأبيض.',
        arrows: [{ from: 'g6', to: 'f7', color: 'amber' }],
        highlights: [{ square: 'f7', color: 'amber' }],
      },
      {
        san: 'Bxf7#',
        titleAr: 'كش مات بالفيل في f7',
        explanationAr:
          'فيل c4 يلتهم f7 بحماية الحصان في e5 ويعطي كش مات للملك المحاصر بقطعه.',
        arrows: [
          { from: 'c4', to: 'f7', color: 'green' },
          { from: 'e5', to: 'f7', color: 'blue' },
          { from: 'f7', to: 'e8', color: 'red' },
        ],
        highlights: [
          { square: 'f7', color: 'green' },
          { square: 'e8', color: 'red' },
        ],
      },
    ],
  },
  {
    id: 'polgar-456',
    order: 25,
    bookNumber: 456,
    titleAr: 'تضحية الرخ في الصف الخلفي',
    playersEn: 'László Polgár · 5334 Problems #456',
    eventAr: 'تركيبات كش مات في نقلتين',
    chapterAr: 'قسم 2.2 · تركيبات تكتيكية #2',
    difficulty: 'صعب',
    rating: 1470,
    turn: 'w',
    fen: 'r2q3k/pp1b1Q1p/3p1bp1/5p2/2B5/1P5P/PPP2PP1/4R1K1 w - - 0 1',
    objectiveAr: 'الأبيض يلعب ويعطي كش مات في نقلتين',
    storyAr:
      'الوزير الأبيض قريب من الملك الأسود، لكن الفيل في f6 والوزير في d8 يسدان الطريق.',
    hintAr: 'ضحِّ بالرخ في e8 بكش لتجذب إحدى القطعتين بعيداً عن الدفاع.',
    solutionSummaryAr:
      '1. Re8+! تجبر الفيل أو الوزير على الأخذ فتسقط حماية g8 أو f6.',
    acceptImmediateCheckmate: true,
    mainLine: ['Re8+', 'Bxe8', 'Qg8#'],
    solutionTree: {
      'Re8+': {
        reply: 'Bxe8',
        next: {
          'Qg8#': {
            comment: 'عبقرية تكتيكية! إبعاد المدافع أتم الإماتة.',
          },
        },
      },
    },
    introAnnotation: {
      titleAr: 'تشتيت الدفاع في الصف الثامن',
      explanationAr:
        'فيل d7 يحمي g8، وفيل f6 يربط الدفاع عن مربع المات؛ الرخ في e1 قادر على تشتيتهما.',
      arrows: [
        { from: 'e1', to: 'e8', color: 'amber', dashed: true },
        { from: 'c4', to: 'g8', color: 'blue', dashed: true },
      ],
      highlights: [{ square: 'e8', color: 'red' }],
    },
    solutionAnnotations: [
      {
        san: 'Re8+',
        titleAr: 'تضحية الرخ الصادمة',
        explanationAr:
          'الرخ ينقض على e8 بكش؛ إذا أخذ الفيل سيتخلى عن حماية g8، وإذا أخذ الوزير سيسقط f6.',
        arrows: [
          { from: 'e1', to: 'e8', color: 'green' },
          { from: 'e8', to: 'h8', color: 'red' },
        ],
        highlights: [{ square: 'e8', color: 'green' }],
      },
      {
        san: 'Bxe8',
        titleAr: 'الفيل يترك المربع g8',
        explanationAr: 'بأخذ الرخ تخلى الفيل الأسود عن مراقبة المربع g8.',
        arrows: [{ from: 'd7', to: 'e8', color: 'amber' }],
        highlights: [{ square: 'e8', color: 'amber' }],
      },
      {
        san: 'Qg8#',
        titleAr: 'كش مات في g8 بحماية الفيل',
        explanationAr:
          'الوزير ينزل إلى g8 محمياً بالفيل الأبيض من c4 ويعطي كش مات فورياً.',
        arrows: [
          { from: 'f7', to: 'g8', color: 'green' },
          { from: 'c4', to: 'g8', color: 'blue' },
          { from: 'g8', to: 'h8', color: 'red' },
        ],
        highlights: [
          { square: 'g8', color: 'green' },
          { square: 'h8', color: 'red' },
        ],
      },
    ],
  },
  {
    id: 'polgar-457',
    order: 26,
    bookNumber: 457,
    titleAr: 'تضحية الفيل لإماتة الحصانين',
    playersEn: 'László Polgár · 5334 Problems #457',
    eventAr: 'تركيبات كش مات في نقلتين',
    chapterAr: 'قسم 2.2 · تركيبات تكتيكية #2',
    difficulty: 'صعب',
    rating: 1510,
    turn: 'w',
    fen: '4N3/3Nbp2/1n2k2p/6nP/2P5/3BKP2/8/r6q w - - 0 1',
    objectiveAr: 'الأبيض يلعب ويعطي كش مات في نقلتين',
    storyAr:
      'الخصم يملك وزيراً ورخاً، لكن حصانيك في e8 و d7 يطوّقان الملك في الوسط.',
    hintAr: 'ضحِّ بالفيل في f5 مع كش لتجذب الملك إلى المربع f5!',
    solutionSummaryAr:
      '1. Bf5+! Kxf5 2. Ng7# إماتة رائعة في وسط الرقعة بالحصان.',
    acceptImmediateCheckmate: true,
    mainLine: ['Bf5+', 'Kxf5', 'Ng7#'],
    solutionTree: {
      'Bf5+': {
        reply: 'Kxf5',
        next: {
          'Ng7#': {
            comment: 'يا لها من لوحة فنية! الحصانان والفيل صنعا إماتة نادرة.',
          },
        },
      },
    },
    introAnnotation: {
      titleAr: 'فخ وسط الرقعة',
      explanationAr:
        'الحصانان والبيادق تحيط بالملك الأسود في e6، والمربع f5 هو نقطة الجذب الحاسمة.',
      arrows: [
        { from: 'd3', to: 'f5', color: 'amber', dashed: true },
        { from: 'e8', to: 'g7', color: 'green', dashed: true },
      ],
      highlights: [{ square: 'e6', color: 'red' }],
    },
    solutionAnnotations: [
      {
        san: 'Bf5+',
        titleAr: 'تضحية الفيل في f5',
        explanationAr:
          'الفيل يعطي كشاً في f5 ويجبر الملك على أخذه لأن كل المربعات الأخرى مغطاة.',
        arrows: [
          { from: 'd3', to: 'f5', color: 'green' },
          { from: 'f5', to: 'e6', color: 'red' },
        ],
        highlights: [{ square: 'f5', color: 'green' }],
      },
      {
        san: 'Kxf5',
        titleAr: 'الملك يسير إلى حتفه',
        explanationAr: 'الملك يضطر لأخذ الفيل في f5 ليجد نفسه محاصراً.',
        arrows: [{ from: 'e6', to: 'f5', color: 'amber' }],
        highlights: [{ square: 'f5', color: 'amber' }],
      },
      {
        san: 'Ng7#',
        titleAr: 'كش مات بالحصان في g7!',
        explanationAr:
          'الحصان في e8 يقفز إلى g7 ويعطي كش مات بينما حصان d7 وبيادق الأبيض تغلق الهروب.',
        arrows: [
          { from: 'e8', to: 'g7', color: 'green' },
          { from: 'g7', to: 'f5', color: 'red' },
        ],
        highlights: [
          { square: 'g7', color: 'green' },
          { square: 'f5', color: 'red' },
        ],
      },
    ],
  },
  {
    id: 'polgar-459',
    order: 27,
    bookNumber: 459,
    titleAr: 'عاصفة الرخ والحصان على الملك',
    playersEn: 'László Polgár · 5334 Problems #459',
    eventAr: 'تركيبات كش مات في نقلتين',
    chapterAr: 'قسم 2.2 · تركيبات تكتيكية #2',
    difficulty: 'صعب',
    rating: 1550,
    turn: 'w',
    fen: '1b3R2/4k3/n2NP3/1ppPp3/p7/Prn5/8/K7 w - - 0 1',
    objectiveAr: 'الأبيض يلعب ويعطي كش مات في نقلتين',
    storyAr:
      'بيادقك المتقدمة في d5 و e6 تقف كجدار حديدي، لكن الحصان في d6 مهدد بالأخذ.',
    hintAr: 'هاجم بالرخ في f7 بكش لتجبر الملك على أخذ الحصان في d6.',
    solutionSummaryAr:
      '1. Rf7+! Kxd6 2. Rd7# كش مات رائع بحماية البيدق e6 ومراقبة البيادق.',
    acceptImmediateCheckmate: true,
    mainLine: ['Rf7+', 'Kxd6', 'Rd7#'],
    solutionTree: {
      'Rf7+': {
        reply: 'Kxd6',
        next: {
          'Rd7#': {
            comment: 'هجوم جريء! التضحية بالحصان أتمت شبكة الإماتة.',
          },
        },
      },
    },
    introAnnotation: {
      titleAr: 'سجن الملك بالبيادق',
      explanationAr:
        'البيادق المتقدمة تقطع هروب الملك نحو f7 و c6؛ نحتاج لإجباره على السقوط في d6.',
      arrows: [{ from: 'f8', to: 'f7', color: 'amber', dashed: true }],
      highlights: [{ square: 'e7', color: 'red' }],
    },
    solutionAnnotations: [
      {
        san: 'Rf7+',
        titleAr: 'كش بالرخ على الصف السابع',
        explanationAr:
          'الرخ ينزل إلى f7 مع كش؛ التقدم إلى d8 يتيح Re7# فوراً، والرد الأقوى Kxd6.',
        arrows: [
          { from: 'f8', to: 'f7', color: 'green' },
          { from: 'f7', to: 'e7', color: 'red' },
        ],
        highlights: [{ square: 'f7', color: 'green' }],
      },
      {
        san: 'Kxd6',
        titleAr: 'الملك يلتقط الحصان',
        explanationAr: 'الملك يأخذ الحصان في d6 لكنه يقع في خط الرخ مباشرة.',
        arrows: [{ from: 'e7', to: 'd6', color: 'amber' }],
        highlights: [{ square: 'd6', color: 'amber' }],
      },
      {
        san: 'Rd7#',
        titleAr: 'كش مات بالرخ في d7!',
        explanationAr:
          'الرخ ينتقل إلى d7 محمياً ببيدق e6 ويعطي كش مات بينما بيدق d5 يسد e6.',
        arrows: [
          { from: 'f7', to: 'd7', color: 'green' },
          { from: 'e6', to: 'd7', color: 'blue' },
          { from: 'd7', to: 'd6', color: 'red' },
        ],
        highlights: [
          { square: 'd7', color: 'green' },
          { square: 'd6', color: 'red' },
        ],
      },
    ],
  },
  {
    id: 'polgar-463',
    order: 28,
    bookNumber: 463,
    titleAr: 'تضحية الفيل لتمزيق غطاء الملك',
    playersEn: 'László Polgár · 5334 Problems #463',
    eventAr: 'تركيبات كش مات في نقلتين',
    chapterAr: 'قسم 2.2 · تركيبات تكتيكية #2',
    difficulty: 'صعب',
    rating: 1600,
    turn: 'w',
    fen: 'r2n1r1Q/1p2qk2/3p2p1/p2P4/Pn1BB1P1/8/5P1P/5K2 w - - 0 1',
    objectiveAr: 'الأبيض يلعب ويعطي كش مات في نقلتين',
    storyAr:
      'الوزير في h8 والفيلان في d4 و e4 وبيدق g4 يصنعون شبكة هجوم محكمة حول الملك.',
    hintAr: 'ضحِّ بفيل المربعات البيضاء على البيدق g6 مع كش!',
    solutionSummaryAr:
      '1. Bxg6+! Kxg6 2. Qh5# تضحية الفيل تجبر الملك على الخروج لمربع الإماتة.',
    acceptImmediateCheckmate: true,
    mainLine: ['Bxg6+', 'Kxg6', 'Qh5#'],
    solutionTree: {
      'Bxg6+': {
        reply: 'Kxg6',
        next: {
          'Qh5#': {
            comment: 'عمل تكتيكي رائع! بيدق g4 وفيل d4 حميا كل المربعات.',
          },
        },
      },
    },
    introAnnotation: {
      titleAr: 'ضربة الهدم على g6',
      explanationAr:
        'فيل e4 يصوّب نحو g6، وفيل d4 وبيدق g4 والوزير h8 في تناغم تام.',
      arrows: [
        { from: 'e4', to: 'g6', color: 'amber', dashed: true },
        { from: 'h8', to: 'h5', color: 'red', dashed: true },
      ],
      highlights: [{ square: 'g6', color: 'red' }],
    },
    solutionAnnotations: [
      {
        san: 'Bxg6+',
        titleAr: 'تضحية الفيل على g6',
        explanationAr:
          'الفيل يلتهم بيدق g6 بكش ويمزق ساتر الملك؛ الملك مجبر على أخذ الفيل.',
        arrows: [
          { from: 'e4', to: 'g6', color: 'green' },
          { from: 'g6', to: 'f7', color: 'red' },
        ],
        highlights: [{ square: 'g6', color: 'green' }],
      },
      {
        san: 'Kxg6',
        titleAr: 'خروج الملك إلى g6',
        explanationAr: 'الملك يضطر لأخذ الفيل في g6 ليصبح مكشوفاً تماماً.',
        arrows: [{ from: 'f7', to: 'g6', color: 'amber' }],
        highlights: [{ square: 'g6', color: 'amber' }],
      },
      {
        san: 'Qh5#',
        titleAr: 'كش مات بالوزير في h5!',
        explanationAr:
          'الوزير يتراجع إلى h5 محمياً ببيدق g4 ليُغلق آخر منفذ للملك في g6.',
        arrows: [
          { from: 'h8', to: 'h5', color: 'green' },
          { from: 'g4', to: 'h5', color: 'blue' },
          { from: 'h5', to: 'g6', color: 'red' },
        ],
        highlights: [
          { square: 'h5', color: 'green' },
          { square: 'g6', color: 'red' },
        ],
      },
    ],
  },
  {
    id: 'polgar-465',
    order: 29,
    bookNumber: 465,
    titleAr: 'تضحية الرخ لفتح القطر على h7',
    playersEn: 'László Polgár · 5334 Problems #465',
    eventAr: 'تركيبات كش مات في نقلتين',
    chapterAr: 'قسم 2.2 · تركيبات تكتيكية #2',
    difficulty: 'صعب',
    rating: 1640,
    turn: 'w',
    fen: 'r4rk1/7R/pp3pp1/4pq2/3n3Q/P7/1PP2PP1/2K4R w - - 0 1',
    objectiveAr: 'الأبيض يلعب ويعطي كش مات في نقلتين',
    storyAr:
      'الرخان والوزير الأبيض يصطفون في جناح الملك؛ ابحث عن تضحية الرخ التي تفتح الإماتة.',
    hintAr: 'قدّم رخ h7 إلى g7 مع كش ليجبر الملك على أخذه.',
    solutionSummaryAr:
      '1. Rg7+! Kxg7 2. Qh7# تضحية رخ مميتة تفتح الطريق للوزير بحماية رخ h1.',
    acceptImmediateCheckmate: true,
    mainLine: ['Rg7+', 'Kxg7', 'Qh7#'],
    solutionTree: {
      'Rg7+': {
        reply: 'Kxg7',
        next: {
          'Qh7#': {
            comment: 'تكتيك رائع! الرخان والوزير أنجزوا الهجوم في نقلتين.',
          },
        },
      },
    },
    introAnnotation: {
      titleAr: 'مدفعية عمود h',
      explanationAr:
        'وجود رخ ثانٍ في h1 يعني أن دخول الوزير إلى h7 سيكون محمياً بالكامل إذا انسحب الملك نحو g7.',
      arrows: [
        { from: 'h7', to: 'g7', color: 'amber', dashed: true },
        { from: 'h1', to: 'h7', color: 'blue', dashed: true },
      ],
      highlights: [{ square: 'g7', color: 'red' }],
    },
    solutionAnnotations: [
      {
        san: 'Rg7+',
        titleAr: 'تضحية الرخ في g7',
        explanationAr:
          'الرخ يهاجم الملك في g7 ويجبره على أخذ الرخ، لأن التراجع إلى h8 ممنوع بالوزير.',
        arrows: [
          { from: 'h7', to: 'g7', color: 'green' },
          { from: 'g7', to: 'g8', color: 'red' },
        ],
        highlights: [{ square: 'g7', color: 'green' }],
      },
      {
        san: 'Kxg7',
        titleAr: 'أسر الرخ إجبارياً',
        explanationAr: 'الملك يأخذ الرخ في g7 ويمهد الطريق لإماتة h7.',
        arrows: [{ from: 'g8', to: 'g7', color: 'amber' }],
        highlights: [{ square: 'g7', color: 'amber' }],
      },
      {
        san: 'Qh7#',
        titleAr: 'كش مات بحماية رخ h1!',
        explanationAr:
          'الوزير يدخل إلى h7 محمياً بالرخ في h1 ويعطي كش مات للملك في g7.',
        arrows: [
          { from: 'h4', to: 'h7', color: 'green' },
          { from: 'h1', to: 'h7', color: 'blue' },
          { from: 'h7', to: 'g7', color: 'red' },
        ],
        highlights: [
          { square: 'h7', color: 'green' },
          { square: 'g7', color: 'red' },
        ],
      },
    ],
  },
  {
    id: 'polgar-468',
    order: 30,
    bookNumber: 468,
    titleAr: 'تضحية الوزير والترقية الأسطورية',
    playersEn: 'László Polgár · 5334 Problems #468',
    eventAr: 'تركيبات كش مات في نقلتين',
    chapterAr: 'قسم 2.2 · تركيبات تكتيكية #2',
    difficulty: 'صعب',
    rating: 1700,
    turn: 'w',
    fen: '5rk1/p1n1P2p/1p5p/3pQ2B/3Pq3/8/PP4PP/6K1 w - - 0 1',
    objectiveAr: 'الأبيض يلعب ويعطي كش مات في نقلتين',
    storyAr:
      'الخصم يهددك بالوزير، وبيدقك الأبيض وصل إلى e7 أمام الرخ في f8. كيف تختم التحدي بأجمل نقلة؟',
    hintAr: 'ضحِّ بوزيرك في الزاوية h8 لتُجبر الملك على تلقي ضربة الترقية!',
    solutionSummaryAr:
      '1. Qh8+! Kxh8 2. exf8=Q# تضحية وزير مذهلة تتبعها ترقية كش مات.',
    acceptImmediateCheckmate: true,
    mainLine: ['Qh8+', 'Kxh8', 'exf8=Q#'],
    solutionTree: {
      'Qh8+': {
        reply: 'Kxh8',
        next: {
          'exf8=Q#': {
            comment: 'تحفة فنية! أروع ختام للمجموعة الثلاثينية!',
          },
        },
      },
    },
    introAnnotation: {
      titleAr: 'التضحية بالوزير والترقية',
      explanationAr:
        'الفيل في h5 يحرس المربع g6 والبيدق e7 يهدد بالترقية، لكن الرخ f8 يقف عائقاً.',
      arrows: [
        { from: 'e5', to: 'h8', color: 'amber', dashed: true },
        { from: 'e7', to: 'f8', color: 'green', dashed: true },
      ],
      highlights: [
        { square: 'h8', color: 'red' },
        { square: 'f8', color: 'green' },
      ],
    },
    solutionAnnotations: [
      {
        san: 'Qh8+',
        titleAr: 'تضحية الوزير المذهلة في h8!',
        explanationAr:
          'الوزير يضحي بنفسه في h8 بكش فيُبعد الملك ويسحبه إلى الزاوية، ولا يوجد دفاع سوى أخذه.',
        arrows: [
          { from: 'e5', to: 'h8', color: 'green' },
          { from: 'h8', to: 'g8', color: 'red' },
        ],
        highlights: [{ square: 'h8', color: 'green' }],
      },
      {
        san: 'Kxh8',
        titleAr: 'الملك يبتلع الوزير',
        explanationAr: 'الملك الأسود يأخذ الوزير في h8 ليترك الصف الثامن مكشوفاً.',
        arrows: [{ from: 'g8', to: 'h8', color: 'amber' }],
        highlights: [{ square: 'h8', color: 'amber' }],
      },
      {
        san: 'exf8=Q#',
        titleAr: 'أسر مع ترقية وكش مات!',
        explanationAr:
          'البيدق e7 يلتهم الرخ f8 ويترقى إلى وزير جديد يعطي كش مات فورياً على الصف الثامن!',
        arrows: [
          { from: 'e7', to: 'f8', color: 'green' },
          { from: 'f8', to: 'h8', color: 'red' },
        ],
        highlights: [
          { square: 'f8', color: 'green' },
          { square: 'h8', color: 'red' },
        ],
      },
    ],
  },
];
