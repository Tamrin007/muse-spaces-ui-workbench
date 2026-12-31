export type ItemStatus = 'todo' | 'in_progress' | 'done';

export interface SpaceItem {
  id: string;
  title: string;
  note?: string;
  status: ItemStatus;
  createdAt: string; // ISO 8601
  updatedAt: string; // ISO 8601
}

export interface CreateItemInput {
  title: string;
  note?: string;
  status?: ItemStatus;
}

export interface UpdateItemInput {
  title?: string;
  note?: string;
  status?: ItemStatus;
}

export interface WidgetSummary {
  primaryCount: number;
  primaryLabel: string;
  highlightTitle?: string;
}
