import { createAtomComponentState } from '@/ui/utilities/state/jotai/utils/createAtomComponentState';
import { ViewComponentInstanceContext } from '@/views/states/contexts/ViewComponentInstanceContext';
import { type View } from '@/views/types/View';

export const recordIndexPreviousSavedViewComponentState =
  createAtomComponentState<View | undefined>({
    key: 'recordIndexPreviousSavedViewComponentState',
    defaultValue: undefined,
    componentInstanceContext: ViewComponentInstanceContext,
  });
