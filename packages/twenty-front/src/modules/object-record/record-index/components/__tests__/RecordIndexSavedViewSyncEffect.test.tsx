import { Provider, createStore } from 'jotai';
import { type ReactNode } from 'react';
import { render, waitFor } from '@testing-library/react';

import { RecordIndexSavedViewSyncEffect } from '@/object-record/record-index/components/RecordIndexSavedViewSyncEffect';
import { currentRecordFiltersComponentState } from '@/object-record/record-filter/states/currentRecordFiltersComponentState';
import { anyFieldFilterValueComponentState } from '@/object-record/record-filter/states/anyFieldFilterValueComponentState';
import { type RecordFilter } from '@/object-record/record-filter/types/RecordFilter';
import { recordIndexPreviousSavedViewComponentState } from '@/object-record/record-index/states/recordIndexPreviousSavedViewComponentState';
import { ViewComponentInstanceContext } from '@/views/states/contexts/ViewComponentInstanceContext';
import { type View } from '@/views/types/View';
import { FieldMetadataType, ViewFilterOperand } from 'twenty-shared/types';
import { ViewType } from '~/generated-metadata/graphql';

const RECORD_INDEX_ID = 'companies-view-id-pane-page-id';

let mockCurrentView: View;

jest.mock('@/object-record/record-index/contexts/RecordIndexContext', () => ({
  useRecordIndexContextOrThrow: () => ({ recordIndexId: RECORD_INDEX_ID }),
}));

jest.mock('@/views/hooks/useGetCurrentViewOnly', () => ({
  useGetCurrentViewOnly: () => ({ currentView: mockCurrentView }),
}));

const buildSavedView = (anyFieldFilterValue: string | null): View => ({
  id: 'companies-view-id',
  name: 'All companies',
  type: ViewType.TABLE,
  objectMetadataId: 'company-object-id',
  isCompact: false,
  viewFields: [],
  viewGroups: [],
  viewFilters: [],
  viewFilterGroups: [],
  viewSorts: [],
  anyFieldFilterValue,
  shouldHideEmptyGroups: false,
  position: 0,
  icon: 'IconBuildingSkyscraper',
  isPrivate: false,
  isActive: true,
});

const renderEffect = (store: ReturnType<typeof createStore>) => {
  const wrapper = ({ children }: { children: ReactNode }) => (
    <Provider store={store}>
      <ViewComponentInstanceContext.Provider
        value={{ instanceId: RECORD_INDEX_ID }}
      >
        {children}
      </ViewComponentInstanceContext.Provider>
    </Provider>
  );

  return render(<RecordIndexSavedViewSyncEffect />, { wrapper });
};

describe('RecordIndexSavedViewSyncEffect', () => {
  it('keeps the prior saved view snapshot across a remount', async () => {
    const store = createStore();
    const previousSavedView = buildSavedView('');
    const refreshedSavedView = buildSavedView('acme');
    const previousSavedViewAtom =
      recordIndexPreviousSavedViewComponentState.atomFamily({
        instanceId: RECORD_INDEX_ID,
      });
    const currentRecordFiltersAtom =
      currentRecordFiltersComponentState.atomFamily({
        instanceId: RECORD_INDEX_ID,
      });
    const anyFieldFilterValueAtom =
      anyFieldFilterValueComponentState.atomFamily({
        instanceId: RECORD_INDEX_ID,
      });
    const unsavedFilter: RecordFilter = {
      id: 'unsaved-filter',
      fieldMetadataId: 'name-field-id',
      value: 'unsaved',
      displayValue: 'unsaved',
      operand: ViewFilterOperand.CONTAINS,
      label: 'Name',
      type: FieldMetadataType.TEXT,
    };

    mockCurrentView = previousSavedView;
    const firstMount = renderEffect(store);
    firstMount.unmount();
    store.set(previousSavedViewAtom, previousSavedView);
    store.set(currentRecordFiltersAtom, [unsavedFilter]);
    store.set(anyFieldFilterValueAtom, '');
    mockCurrentView = refreshedSavedView;

    const secondMount = renderEffect(store);

    await waitFor(() =>
      expect(store.get(anyFieldFilterValueAtom)).toBe('acme'),
    );

    expect(store.get(currentRecordFiltersAtom)).toEqual([unsavedFilter]);
    expect(store.get(previousSavedViewAtom)).toBe(refreshedSavedView);
    secondMount.unmount();
  });
});
