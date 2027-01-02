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
    publisher: 'Kookmin Ilbo, reporting KB Kookmin Card',
    title: '축의금 얼마나 낼까?…“그냥 지인 8만원, 친한 사이 17만원”',
    published: '2023-10-26',
    url: 'https://www.kmib.co.kr/article/view.asp?arcid=0018805149&code=61121111&sid1=soc&cp=du1',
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
  mealRegions2026: {
    publisher: 'Wedding Note, tabulating Korea Consumer Agency contracts',
    title: '웨딩홀 가격 2026: 식대·대관료 시세와 계약 통계',
    published: '2027-01-01',
    url: 'https://www.weddingnote.co.kr/guide/wedding-hall-price-report',
    kind: 'prices',
  },
  mealCourse2026: {
    publisher: 'Segye Ilbo, reporting the Korea Consumer Agency',
    title: '축의금 10만원, 밥값도 안 된다?…식대 12만원 뒤에 숨은 숫자',
    published: '2026-10-21',
    url: 'https://www.segye.com/newsView/20261021502248',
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
  jeju2021: {
    publisher: 'OhmyNews, by Hwang Ui-bong',
    title: '제주에서 경조사 가기 전 반드시 알아야 할 것들',
    published: '2021-09-03',
    url: 'https://www.ohmynews.com/NWS_Web/View/at_pg.aspx?CNTN_CD=A0002771353',
    kind: 'custom',
  },
  guide2026: {
    publisher: 'Wedding Note',
    title: '결혼식 축의금 얼마? 참석 10만원·불참 5만원, 관계별 기준',
    published: '2026-09-29',
    url: 'https://www.weddingnote.co.kr/guide/gift-money-amount',
    kind: 'guide',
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
  kind: 'survey' | 'transactions' | 'prices' | 'law' | 'custom' | 'guide';
}

export type SourceId = keyof typeof SOURCES;
