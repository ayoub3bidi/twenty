import { useContextStoreObjectMetadataItemOrThrow } from '@/context-store/hooks/useContextStoreObjectMetadataItemOrThrow';
import { contextStoreCurrentViewIdComponentState } from '@/context-store/states/contextStoreCurrentViewIdComponentState';
import { useApplyQueryParamsToRecordIndexStates } from '@/object-record/record-index/hooks/useApplyQueryParamsToRecordIndexStates';
import { useLoadRecordIndexStates } from '@/object-record/record-index/hooks/useLoadRecordIndexStates';
import { recordIndexLoadedViewComponentState } from '@/object-record/record-index/states/recordIndexLoadedViewComponentState';
import { useAtomComponentState } from '@/ui/utilities/state/jotai/hooks/useAtomComponentState';
import { useAtomComponentStateValue } from '@/ui/utilities/state/jotai/hooks/useAtomComponentStateValue';
import { useAtomFamilySelectorValue } from '@/ui/utilities/state/jotai/hooks/useAtomFamilySelectorValue';
import { viewFromViewIdFamilySelector } from '@/views/states/selectors/viewFromViewIdFamilySelector';
import { useEffect } from 'react';
import { isDefined, isNonEmptyArray } from 'twenty-shared/utils';

export const RecordIndexLoadBaseOnContextStoreEffect = () => {
  const { loadRecordIndexStates } = useLoadRecordIndexStates();
  const { hasRecordIndexQueryParams, applyQueryParamsToRecordIndexStates } =
    useApplyQueryParamsToRecordIndexStates();
  const contextStoreCurrentViewId = useAtomComponentStateValue(
    contextStoreCurrentViewIdComponentState,
  );

  const [recordIndexLoadedView, setRecordIndexLoadedView] =
    useAtomComponentState(recordIndexLoadedViewComponentState);

  const view = useAtomFamilySelectorValue(viewFromViewIdFamilySelector, {
    viewId: contextStoreCurrentViewId ?? '',
  });

  const viewGroupsSignature = (view?.viewGroups ?? [])
    .map((viewGroup) => viewGroup.id)
    .sort()
    .join(',');

  const hasViewFields = isNonEmptyArray(view?.viewFields);

  const currentViewLoadKey = isDefined(contextStoreCurrentViewId)
    ? `${contextStoreCurrentViewId}-${viewGroupsSignature}-${hasViewFields}`
    : undefined;

  const { objectMetadataItem } = useContextStoreObjectMetadataItemOrThrow();

  useEffect(() => {
    const isCurrentViewLoaded =
      isDefined(currentViewLoadKey) &&
      recordIndexLoadedView?.key === currentViewLoadKey;

    if (isCurrentViewLoaded && !hasRecordIndexQueryParams) {
      return;
    }

    if (
      !isDefined(objectMetadataItem) ||
      !isDefined(view) ||
      !isDefined(currentViewLoadKey)
    ) {
      return;
    }

    if (!isCurrentViewLoaded) {
      const isRefreshingLoadedView =
        recordIndexLoadedView?.id === view.id &&
        recordIndexLoadedView.hasViewFields;

      loadRecordIndexStates(view, objectMetadataItem, {
        preserveCurrentFilterAndSortState: isRefreshingLoadedView,
      });
      setRecordIndexLoadedView({
        key: currentViewLoadKey,
        id: view.id,
        hasViewFields,
      });
    }

    // URL params override the view, so they must be applied after it in the same pass
    applyQueryParamsToRecordIndexStates(objectMetadataItem.id);
  }, [
    applyQueryParamsToRecordIndexStates,
    currentViewLoadKey,
    hasRecordIndexQueryParams,
    hasViewFields,
    loadRecordIndexStates,
    objectMetadataItem,
    recordIndexLoadedView,
    setRecordIndexLoadedView,
    view,
  ]);

  return <></>;
};
