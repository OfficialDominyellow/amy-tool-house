# Amy Tool House

> A little house for useful tools.

일상에서 유용하게 사용할 수 있는 계산기와 도구를 모아둔 개인용 웹 애플리케이션입니다.  
초기 버전은 대한민국 부동산 관련 계산기 2종을 중심으로 구현되어 있으며, 추후 독립적인 모듈을 추가할 수 있는 구조로 설계되었습니다.

## 주요 기능

1. **장기보유특별공제 반영 양도소득세 계산기**
   - 1세대 1주택 비과세(12억원) 및 고가주택 안분 과세
   - 보유기간·거주기간에 따른 장기보유특별공제 계산
   - 현행 확정 법령, 다주택 중과 유예 종료 시나리오, 장기보유특별공제 축소 가정 시나리오 비교
   - 법령별 근거, 시행일, 경과규정, 불확실성 안내 표시
2. **주택 매수 부대비용 계산기**
   - 취득세, 지방교육세, 농어촌특별세, 중개보수(상한요율), 인지세·등기신청수수료, 법무사 보수(추정), 국민주택채권 할인 비용(추정) 산출
   - 총 부대비용 및 매수 필요 총자금 계산
3. **확장 가능한 대시보드**
   - 도구 검색, 카테고리 필터, TBD(예정) 도구 관리

## 기술 스택

- React, TypeScript, Vite
- Tailwind CSS
- Recharts, Lucide Icons
- Vitest (단위 테스트)

## 로컬 실행 방법

```bash
npm install
npm run dev
```

테스트 및 프로덕션 빌드:

```bash
npm test
npm run build
```

## Cloudflare Pages 배포 방법

1. GitHub 저장소(`OfficialDominyellow/amy-tool-house`)에 코드를 푸시합니다.
2. Cloudflare Dashboard → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**을 선택합니다.
3. 저장소를 연결하고 빌드 설정을 입력합니다:
   - **Framework preset**: `Vite`
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
4. 배포를 실행합니다.

## 환경변수 및 비밀키 관리

- 현재 버전은 순수 프론트엔드 애플리케이션으로 서버, 데이터베이스, 외부 API 키를 사용하지 않습니다.
- 추후 외부 API 연동 시 `.env.local` 파일에 키를 보관하며, `.gitignore`에 의해 Git 저장소에 커밋되지 않도록 관리합니다. Cloudflare Pages 배포 시에는 대시보드의 **Settings > Environment variables**에 등록합니다.

## 유의사항

- 모든 입력 정보는 브라우저 내에서만 계산되며 외부 서버로 전송되지 않습니다.
- 세법 및 부대비용 계산 결과는 참고용 시뮬레이션이며, 실제 신고 및 계약 시 세무사·법무사 등 전문가의 검토가 필요합니다.
