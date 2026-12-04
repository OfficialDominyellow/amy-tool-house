export type ToolCategory = 'real-estate' | 'family' | 'upcoming';

export type ToolId =
  | 'capital-gains-tax'
  | 'home-purchase-cost'
  | 'mortgage-refinance'
  | 'jeonse-vs-wolse'
  | 'family-counter'
  | 'tbd-placeholder';

export interface ToolDefinition {
  id: ToolId;
  title: string;
  subtitle: string;
  description: string;
  category: ToolCategory;
  categoryLabel: string;
  status: 'active' | 'tbd';
  tags: string[];
}
