import type {
  CreateItemInput,
  SpaceItem,
  UpdateItemInput,
  WidgetSummary,
} from '../types';

export interface SpaceRepository {
  listItems(): Promise<SpaceItem[]>;
  createItem(input: CreateItemInput): Promise<SpaceItem>;
  updateItem(id: string, patch: UpdateItemInput): Promise<SpaceItem>;
  deleteItem(id: string): Promise<void>;
  getWidgetSummary(): Promise<WidgetSummary>;
}

/**
 * Phase B (Muse Spaces port):
 * Replace this single export with your `spaces-sdk` repository implementation
 * (e.g. `export { spaceRepository } from './repository.spaces';`).
 * Do NOT modify UI components when swapping the data layer.
 */
export { spaceRepository } from './repository.mock';
