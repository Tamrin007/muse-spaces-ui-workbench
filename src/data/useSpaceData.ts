import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { CreateItemInput, UpdateItemInput } from '../types';
import { spaceRepository } from './repository';

export const spaceQueryKeys = {
  all: ['space'] as const,
  items: () => [...spaceQueryKeys.all, 'items'] as const,
  widgetSummary: () => [...spaceQueryKeys.all, 'widgetSummary'] as const,
};

export function useSpaceItems() {
  return useQuery({
    queryKey: spaceQueryKeys.items(),
    queryFn: () => spaceRepository.listItems(),
  });
}

export function useWidgetSummary() {
  return useQuery({
    queryKey: spaceQueryKeys.widgetSummary(),
    queryFn: () => spaceRepository.getWidgetSummary(),
  });
}

export function useCreateSpaceItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateItemInput) => spaceRepository.createItem(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: spaceQueryKeys.all });
    },
  });
}

export function useUpdateSpaceItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: UpdateItemInput }) =>
      spaceRepository.updateItem(id, patch),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: spaceQueryKeys.all });
    },
  });
}

export function useDeleteSpaceItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => spaceRepository.deleteItem(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: spaceQueryKeys.all });
    },
  });
}
