export type ToolCategory = 'real-estate' | 'upcoming';

export type ToolId = 'capital-gains-tax' | 'home-purchase-cost' | 'tbd-placeholder';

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
