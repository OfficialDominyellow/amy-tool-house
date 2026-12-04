import { useState } from 'react';
import { CapitalGainsTaxCalculator } from '@/features/capital-gains-tax/components/CapitalGainsTaxCalculator';
import { DashboardPage } from '@/features/dashboard/DashboardPage';
import { FamilyCounterPage } from '@/features/family-counter/components/FamilyCounterPage';
import { HomePurchaseCostCalculator } from '@/features/home-purchase-cost/components/HomePurchaseCostCalculator';
import { JeonseVsWolseCalculator } from '@/features/jeonse-vs-wolse/components/JeonseVsWolseCalculator';
import { MortgageRefinanceCalculator } from '@/features/mortgage-refinance/components/MortgageRefinanceCalculator';
import { MainLayout } from '@/layouts/MainLayout';
import type { ToolId } from '@/types/tool';

export function App() {
  const [activeTool, setActiveTool] = useState<ToolId | null>(null);

  return (
    <MainLayout activeTool={activeTool} onNavigateHome={() => setActiveTool(null)}>
      {activeTool === null && <DashboardPage onSelectTool={setActiveTool} />}
      {activeTool === 'capital-gains-tax' && <CapitalGainsTaxCalculator />}
      {activeTool === 'home-purchase-cost' && <HomePurchaseCostCalculator />}
      {activeTool === 'mortgage-refinance' && <MortgageRefinanceCalculator />}
      {activeTool === 'jeonse-vs-wolse' && <JeonseVsWolseCalculator />}
      {activeTool === 'family-counter' && <FamilyCounterPage />}
    </MainLayout>
  );
}
export default App;
