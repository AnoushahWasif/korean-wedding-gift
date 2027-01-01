/**
 * Every figure in rules.ts points at one of these. Dates are publication dates.
 * What each source found, and how far to trust it, is in docs/RESEARCH.md.
 */
export const SOURCES = {
  incruit2025: {
    publisher: 'Hankyung, reporting Incruit',
    title: '결혼식 축의금 얼마가 적당한가요? 직장인에 물었더니…',
    published: '2025-05-26',
    url: 'https://www.hankyung.com/article/2025052647757',
    kind: 'survey',
  },
  incruit2023: {
    publisher: 'Asia Economy, reporting Incruit',
    title: '같은 팀인데 안 친한 직장동료 축의금은…"5만원"',
    published: '2023-03-08',
    url: 'https://view.asiae.co.kr/article/2023030713560108621',
    kind: 'survey',
  },
  kbCard2023: {
    publisher: 'Newsis, reporting KB Kookmin Card',
    title: "'친한 사이'와 '아는 사이' 평균 축의금 얼마 차이 날까",
    published: '2023-10-29',
    url: 'https://www.newsis.com/view/NISX20231027_0002499689',
    kind: 'survey',
  },
  shinhan2024: {
    publisher: 'Newsis, reporting Shinhan Bank',
    title: "축의금 얼마 내야하나…'안 가면 5만원, 가면 10만원'",
    published: '2024-04-18',
    url: 'https://mobile.newsis.com/view/NISX20240418_0002704891',
    kind: 'survey',
  },
  chosun2026: {
    publisher: 'Chosun Ilbo with SM C&C Tillion Pro',
    title: '10만원 봉투도 그저 그렇다… 요즘 경조사에 얼마 내십니까',
    published: '2026-05-16',
    url: 'https://v.daum.net/v/20260516003319431',
    kind: 'survey',
  },
  gayeon2026: {
    publisher: 'Segye Ilbo, reporting Gayeon',
    title: "미혼은 '친분', 기혼은 '받은 만큼'…축의금 두 배나 차이 났다",
    published: '2026-08-27',
    url: 'https://www.segye.com/newsView/20260827506155',
    kind: 'survey',
  },
  boss2012: {
    publisher: 'Asia Economy, reporting Happy Start',
    title: '직장상사 결혼한다는데 축의금 대체 얼마?',
    published: '2012-10-10',
    url: 'https://view.asiae.co.kr/article/2012101008503589249',
    kind: 'survey',
  },
  nhBank2026: {
    publisher: 'Hankyung, reporting NH NongHyup Bank',
    title: '5만원은 옛말…지난해 결혼식 축의금 평균 11만 7000원',
    published: '2026-05-14',
    url: 'https://www.hankyung.com/article/2026051450347',
    kind: 'transactions',
  },
  mealMedian2026: {
    publisher: 'Financial News, reporting the Korea Consumer Agency',
    title: '예식장·스드메 비용 2100만원 돌파…1년 새 166만원↑',
    published: '2026-10-12',
    url: 'https://www.fnnews.com/news/202610120606031746',
    kind: 'prices',
  },
  mealCities2026: {
    publisher: 'Digital Times',
    title: '[THE FINANCE] 평균 14만원… 2030이 4050보다 축의금 더 많이낸다',
    published: '2026-05-27',
    url: 'https://v.daum.net/v/20260527054715447',
    kind: 'prices',
  },
  mealGangnam2026: {
    publisher: 'Seoul Shinmun, reporting the Korea Consumer Agency',
    title: '“뷔페 비싼데 축의금 15만원 냈으면”…',
    published: '2026-06-11',
    url: 'https://www.seoul.co.kr/news/society/2026/06/11/20260611500016',
    kind: 'prices',
  },
  mealHotel2026: {
    publisher: 'Newsis, reporting the Korea Consumer Agency',
    title: '"웨딩 사진 129만원, 파일 더하면 163만원"…하객 적어도 식대 그대로',
    published: '2026-11-20',
    url: 'https://newsis.com/view/NISX20261120_0003876282',
    kind: 'prices',
  },
  antiGraftDecree: {
    publisher: 'Korean Law Information Center',
    title: '청탁금지법 시행령 별표 1: 음식물ㆍ경조사비ㆍ선물 등의 가액 범위',
    published: '2026-09-28',
    url: 'https://www.law.go.kr/LSW/flDownload.do?flSeq=169662041',
    kind: 'law',
  },
  busanReturn2026: {
    publisher: 'Asia Economy',
    title: '"축의금 아까 냈다니까"… 결혼식장 노린 \'가짜 하객들\'',
    published: '2026-09-19',
    url: 'https://view.asiae.co.kr/article/2026091914230461891',
    kind: 'custom',
  },
  jeju2025: {
    publisher: 'Jeinuri, by Jin Gwan-hun',
    title: "이제는 보기 힘든 '가문잔치'",
    published: '2025-07-21',
    url: 'https://www.jnuri.net/mobile/article.html?no=64364',
    kind: 'custom',
  },
  numbers2006: {
    publisher: 'Maeil Shinmun',
    title: '[결혼의 계절] 축의금, 얼마 넣을까?',
    published: '2006-04-22',
    url: 'https://www.imaeil.com/page/view/2006042207201961519',
    kind: 'custom',
  },
} as const satisfies Record<string, Source>;

export interface Source {
  publisher: string;
  title: string;
  published: string;
  url: string;
  kind: 'survey' | 'transactions' | 'prices' | 'law' | 'custom';
}

export type SourceId = keyof typeof SOURCES;
