import { useStore } from 'jotai';
import { useEffect } from 'react';
import { isDefined } from 'twenty-shared/utils';

import { useRecordIndexContextOrThrow } from '@/object-record/record-index/contexts/RecordIndexContext';
import { recordIndexPreviousSavedViewComponentState } from '@/object-record/record-index/states/recordIndexPreviousSavedViewComponentState';
import { syncRecordIndexStatesWithSavedView } from '@/object-record/record-index/utils/syncRecordIndexStatesWithSavedView';
import { useAtomComponentState } from '@/ui/utilities/state/jotai/hooks/useAtomComponentState';
import { useGetCurrentViewOnly } from '@/views/hooks/useGetCurrentViewOnly';

export const RecordIndexSavedViewSyncEffect = () => {
  const store = useStore();
  const { recordIndexId } = useRecordIndexContextOrThrow();
  const { currentView } = useGetCurrentViewOnly();

  const [recordIndexPreviousSavedView, setRecordIndexPreviousSavedView] =
    useAtomComponentState(recordIndexPreviousSavedViewComponentState);

  useEffect(() => {
    if (currentView === recordIndexPreviousSavedView) {
      return;
    }

    setRecordIndexPreviousSavedView(currentView);

    if (
      !isDefined(currentView) ||
      !isDefined(recordIndexPreviousSavedView) ||
      recordIndexPreviousSavedView.id !== currentView.id
    ) {
      return;
    }

    syncRecordIndexStatesWithSavedView({
      store,
      recordIndexId,
      previousSavedView: recordIndexPreviousSavedView,
      savedView: currentView,
    });
  }, [
    currentView,
    recordIndexId,
    recordIndexPreviousSavedView,
    setRecordIndexPreviousSavedView,
    store,
  ]);

  return null;
};
