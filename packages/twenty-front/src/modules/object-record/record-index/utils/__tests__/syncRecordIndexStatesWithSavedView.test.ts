import { createStore } from 'jotai';

import { anyFieldFilterValueComponentState } from '@/object-record/record-filter/states/anyFieldFilterValueComponentState';
import { currentRecordFiltersComponentState } from '@/object-record/record-filter/states/currentRecordFiltersComponentState';
import { type RecordFilter } from '@/object-record/record-filter/types/RecordFilter';
import { currentRecordSortsComponentState } from '@/object-record/record-sort/states/currentRecordSortsComponentState';
import { syncRecordIndexStatesWithSavedView } from '@/object-record/record-index/utils/syncRecordIndexStatesWithSavedView';
import { type View } from '@/views/types/View';
import { type ViewSort } from '@/views/types/ViewSort';
import { FieldMetadataType, ViewFilterOperand } from 'twenty-shared/types';
import { ViewSortDirection, ViewType } from '~/generated-metadata/graphql';

const RECORD_INDEX_ID = 'companies-view-id-pane-page-id';

const NAME_SORT: ViewSort = {
  id: 'name-sort-id',
  fieldMetadataId: 'name-field-id',
  direction: ViewSortDirection.ASC,
};

const EMPLOYEES_SORT: ViewSort = {
  id: 'employees-sort-id',
  fieldMetadataId: 'employees-field-id',
  direction: ViewSortDirection.DESC,
};

const buildSavedView = ({
  viewSorts,
  anyFieldFilterValue,
}: Pick<View, 'viewSorts' | 'anyFieldFilterValue'>): View => ({
  id: 'companies-view-id',
  name: 'All companies',
  type: ViewType.TABLE,
  objectMetadataId: 'company-object-id',
  isCompact: false,
  viewFields: [],
  viewGroups: [],
  viewFilters: [],
  viewFilterGroups: [],
  viewSorts,
  anyFieldFilterValue,
  shouldHideEmptyGroups: false,
  position: 0,
  icon: 'IconBuildingSkyscraper',
  isPrivate: false,
  isActive: true,
});

const previousSavedView = buildSavedView({
  viewSorts: [],
  anyFieldFilterValue: '',
});

const savedView = buildSavedView({
  viewSorts: [NAME_SORT],
  anyFieldFilterValue: 'acme',
});

const currentRecordSortsAtom = currentRecordSortsComponentState.atomFamily({
  instanceId: RECORD_INDEX_ID,
});

const anyFieldFilterValueAtom = anyFieldFilterValueComponentState.atomFamily({
  instanceId: RECORD_INDEX_ID,
});
const currentRecordFiltersAtom = currentRecordFiltersComponentState.atomFamily({
  instanceId: RECORD_INDEX_ID,
});

describe('syncRecordIndexStatesWithSavedView', () => {
  it('follows a save from another pane when the list has no unsaved changes', () => {
    const store = createStore();

    syncRecordIndexStatesWithSavedView({
      store,
      recordIndexId: RECORD_INDEX_ID,
      previousSavedView,
      savedView,
    });

    expect(store.get(currentRecordSortsAtom)).toEqual([NAME_SORT]);
    expect(store.get(anyFieldFilterValueAtom)).toBe('acme');
  });

  it('keeps unsaved changes and follows only the untouched states', () => {
    const store = createStore();

    store.set(currentRecordSortsAtom, [EMPLOYEES_SORT]);

    syncRecordIndexStatesWithSavedView({
      store,
      recordIndexId: RECORD_INDEX_ID,
      previousSavedView,
      savedView,
    });

    expect(store.get(currentRecordSortsAtom)).toEqual([EMPLOYEES_SORT]);
    expect(store.get(anyFieldFilterValueAtom)).toBe('acme');
  });

  it('keeps unsaved filters when saved view metadata refreshes', () => {
    const store = createStore();
    const unsavedFilters: RecordFilter[] = [
      {
        id: 'unsaved-filter',
        fieldMetadataId: 'name-field-id',
        value: 'unsaved',
        displayValue: 'unsaved',
        operand: ViewFilterOperand.CONTAINS,
        label: 'Name',
        type: FieldMetadataType.TEXT,
      },
    ];

    store.set(currentRecordFiltersAtom, unsavedFilters);

    syncRecordIndexStatesWithSavedView({
      store,
      recordIndexId: RECORD_INDEX_ID,
      previousSavedView,
      savedView,
    });

    expect(store.get(currentRecordFiltersAtom)).toEqual(unsavedFilters);
  });
});
