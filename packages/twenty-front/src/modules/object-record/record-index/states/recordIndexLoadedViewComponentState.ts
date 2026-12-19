import { ViewComponentInstanceContext } from '@/views/states/contexts/ViewComponentInstanceContext';
import { createAtomComponentState } from '@/ui/utilities/state/jotai/utils/createAtomComponentState';

export type RecordIndexLoadedView = {
  key: string;
  id: string;
  hasViewFields: boolean;
};

export const recordIndexLoadedViewComponentState = createAtomComponentState<
  RecordIndexLoadedView | undefined
>({
  key: 'recordIndexLoadedViewComponentState',
  defaultValue: undefined,
  componentInstanceContext: ViewComponentInstanceContext,
});
