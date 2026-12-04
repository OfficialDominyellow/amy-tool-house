import {
  BROKERAGE_RATE_TABLE,
  FIRST_TIME_BUYER_MAX_EXEMPTION,
  OFFICETEL_ACQUISITION_TAX_RATE,
  STAMP_TAX_TABLE,
} from './cost-config';
import type { CostItem, PurchaseCostInput, PurchaseCostResult } from './types';

export function getAcquisitionTaxRate(input: PurchaseCostInput): {
  rate: number;
  description: string;
} {
  if (input.propertyType === 'officetel') {
    return {
      rate: OFFICETEL_ACQUISITION_TAX_RATE,
      description: '오피스텔 기본 취득세율 4.0% 적용',
    };
  }

  const price = input.purchasePrice;

  if (input.houseCountAfterPurchase === 1 || (!input.isAdjustedArea && input.houseCountAfterPurchase === 2)) {
    if (price <= 600_000_000) {
      return { rate: 1.0, description: '6억원 이하 기본세율 1.0%' };
    }
    if (price <= 900_000_000) {
      const rate = Number((((price / 100_000_000) * (2 / 3) - 3) ).toFixed(2));
      return { rate, description: `6억~9억원 구간 비례세율 ${rate}%` };
    }
    return { rate: 3.0, description: '9억원 초과 기본세율 3.0%' };
  }

  if (input.houseCountAfterPurchase === 2 && input.isAdjustedArea) {
    return { rate: 8.0, description: '조정대상지역 2주택 중과세율 8.0%' };
  }

  if (input.houseCountAfterPurchase >= 3) {
    if (input.isAdjustedArea) {
      return { rate: 12.0, description: '조정대상지역 3주택 이상 중과세율 12.0%' };
    }
    return { rate: 8.0, description: '비조정대상지역 3주택 이상 중과세율 8.0%' };
  }

  return { rate: 1.0, description: '기본세율 1.0%' };
}

export function calculatePurchaseCosts(input: PurchaseCostInput): PurchaseCostResult {
  const validationErrors: string[] = [];
  const warnings: string[] = [
    '국민주택채권 할인 비용과 법무사 보수는 시가표준액 및 사무소별 기준에 따라 달라지는 추정치입니다.',
  ];

  if (input.purchasePrice <= 0) {
    validationErrors.push('매매가격은 0원보다 커야 합니다.');
  }
  if (input.bondDiscountRate < 0 || input.bondDiscountRate > 100) {
    validationErrors.push('채권 할인율은 0% ~ 100% 사이여야 합니다.');
  }

  if (validationErrors.length > 0) {
    return {
      items: [],
      totalTax: 0,
      totalFees: 0,
      totalBondCost: 0,
      totalAdditionalCost: 0,
      totalRequiredCash: Math.max(0, input.purchasePrice),
      warnings,
      validationErrors,
    };
  }

  const items: CostItem[] = [];
  const price = input.purchasePrice;

  // 1. 취득세
  const { rate: acqRate, description: acqDesc } = getAcquisitionTaxRate(input);
  let acquisitionTax = Math.round(price * (acqRate / 100));
  let acqNote = acqDesc;

  if (input.isFirstTimeBuyer && input.houseCountAfterPurchase === 1 && price <= 1_200_000_000) {
    const exemption = Math.min(acquisitionTax, FIRST_TIME_BUYER_MAX_EXEMPTION);
    acquisitionTax -= exemption;
    acqNote += ` (생애최초 감면 ${exemption.toLocaleString('ko-KR')}원 차감)`;
  }

  items.push({
    id: 'acquisition-tax',
    label: '취득세',
    category: 'tax',
    amount: acquisitionTax,
    rateDescription: `${acqRate}%`,
    note: acqNote,
  });

  // 2. 지방교육세 (일반적으로 취득세의 10% 수준)
  const localEduTax = Math.round(acquisitionTax * 0.1);
  items.push({
    id: 'local-education-tax',
    label: '지방교육세',
    category: 'tax',
    amount: localEduTax,
    rateDescription: '취득세의 10%',
    note: '표준 지방교육세 산정 기준',
  });

  // 3. 농어촌특별세 (전용 85㎡ 초과 시 0.2%)
  const ruralTax = input.areaOver85 ? Math.round(price * 0.002) : 0;
  items.push({
    id: 'rural-special-tax',
    label: '농어촌특별세',
    category: 'tax',
    amount: ruralTax,
    rateDescription: input.areaOver85 ? '0.2%' : '비과세 (85㎡ 이하)',
    note: input.areaOver85 ? '전용면적 85㎡ 초과 주택 과세' : '국민주택규모 이하 비과세',
  });

  // 4. 부동산 중개보수 (상한요율 기준)
  if (input.includeBrokerage) {
    const bracket =
      BROKERAGE_RATE_TABLE.find((b) => price <= b.upTo) ??
      BROKERAGE_RATE_TABLE[BROKERAGE_RATE_TABLE.length - 1];
    const brokerageFee = Math.min(bracket.maxFee, Math.round(price * (bracket.rate / 100)));
    items.push({
      id: 'brokerage-fee',
      label: '부동산 중개보수 (상한)',
      category: 'fee',
      amount: brokerageFee,
      rateDescription: `상한 ${bracket.rate}%`,
      note: '부가가치세(10%) 별도 협의 가능',
    });
  }

  // 5. 법무사 보수 및 등기 관련 비용 (인지세 + 증지대 + 법무사 수수료 추정)
  if (input.includeLegalFee) {
    const stampBracket =
      STAMP_TAX_TABLE.find((s) => price <= s.upTo) ?? STAMP_TAX_TABLE[STAMP_TAX_TABLE.length - 1];
    const stampTax = stampBracket.tax;
    const courtStamp = 15_000; // 등기신청수수료(증지대)
    const estimatedLawyerFee = Math.round(350_000 + price * 0.0007);
    items.push({
      id: 'stamp-and-registration',
      label: '인지세 및 등기신청수수료',
      category: 'fee',
      amount: stampTax + courtStamp,
      rateDescription: '정액 기준',
      note: `인지세 ${stampTax.toLocaleString('ko-KR')}원 + 증지대 ${courtStamp.toLocaleString('ko-KR')}원`,
    });
    items.push({
      id: 'legal-fee',
      label: '법무사 보수 (추정)',
      category: 'fee',
      amount: estimatedLawyerFee,
      rateDescription: '추정치',
      note: '법무사 사무소 및 등기 난이도에 따라 상이',
      isEstimated: true,
    });
  }

  // 6. 국민주택채권 매입 및 할인 비용 (시가표준액 ≈ 매매가의 70% 가정, 매입률 약 2.6% 가정)
  if (input.includeHousingBond) {
    const estimatedOfficialPrice = price * 0.7;
    const bondPurchaseAmount = estimatedOfficialPrice * 0.026;
    const bondDiscountCost = Math.round(bondPurchaseAmount * (input.bondDiscountRate / 100));
    items.push({
      id: 'housing-bond',
      label: '국민주택채권 할인 비용 (추정)',
      category: 'bond',
      amount: bondDiscountCost,
      rateDescription: `할인율 ${input.bondDiscountRate}%`,
      note: '공동주택 공시가격(매매가의 약 70% 가정) 기준 즉시 매도 할인 비용 추정치',
      isEstimated: true,
    });
  }

  const totalTax = items
    .filter((i) => i.category === 'tax')
    .reduce((acc, cur) => acc + cur.amount, 0);
  const totalFees = items
    .filter((i) => i.category === 'fee')
    .reduce((acc, cur) => acc + cur.amount, 0);
  const totalBondCost = items
    .filter((i) => i.category === 'bond')
    .reduce((acc, cur) => acc + cur.amount, 0);
  const totalAdditionalCost = totalTax + totalFees + totalBondCost;

  return {
    items,
    totalTax,
    totalFees,
    totalBondCost,
    totalAdditionalCost,
    totalRequiredCash: price + totalAdditionalCost,
    warnings,
    validationErrors,
  };
}
