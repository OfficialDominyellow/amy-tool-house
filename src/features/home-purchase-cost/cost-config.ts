/**
 * 주택 매수 부대비용 산출 기준 설정 (지방세법 및 공인중개사법 시행규칙 기준)
 * 법무사 보수 및 국민주택채권 할인 비용 등 시장 변동 항목은 추정치임을 명시합니다.
 */

export const BROKERAGE_RATE_TABLE = [
  { upTo: 50_000_000, rate: 0.6, maxFee: 250_000 },
  { upTo: 200_000_000, rate: 0.5, maxFee: 800_000 },
  { upTo: 900_000_000, rate: 0.4, maxFee: Infinity },
  { upTo: 1_200_000_000, rate: 0.5, maxFee: Infinity },
  { upTo: 1_500_000_000, rate: 0.6, maxFee: Infinity },
  { upTo: Infinity, rate: 0.7, maxFee: Infinity },
];

export const OFFICETEL_ACQUISITION_TAX_RATE = 4.0; // 주거용/업무용 오피스텔 기본 취득세율 4%

export const FIRST_TIME_BUYER_MAX_EXEMPTION = 2_000_000; // 생애최초 주택구입 취득세 감면 한도 (200만원)

export const STAMP_TAX_TABLE = [
  { upTo: 100_000_000, tax: 0 },
  { upTo: 1_000_000_000, tax: 150_000 },
  { upTo: Infinity, tax: 350_000 },
];
