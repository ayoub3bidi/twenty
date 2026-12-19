import { renderHook } from '@testing-library/react';

import { useLoadRecordIndexStates } from '@/object-record/record-index/hooks/useLoadRecordIndexStates';
import { anyFieldFilterValueComponentState } from '@/object-record/record-filter/states/anyFieldFilterValueComponentState';
import { currentRecordFiltersComponentState } from '@/object-record/record-filter/states/currentRecordFiltersComponentState';
import { currentRecordFilterGroupsComponentState } from '@/object-record/record-filter-group/states/currentRecordFilterGroupsComponentState';
import { currentRecordSortsComponentState } from '@/object-record/record-sort/states/currentRecordSortsComponentState';
import { recordIndexGroupLoadLimitComponentState } from '@/object-record/record-index/states/recordIndexGroupLoadLimitComponentState';
import { jotaiStore } from '@/ui/utilities/state/jotai/jotaiStore';
import { DEFAULT_VIEW_GROUP_LOAD_LIMIT } from 'twenty-shared/constants';
import { type View } from '@/views/types/View';
import { act } from 'react';
import { ViewSortDirection, ViewType } from '~/generated-metadata/graphql';
import { type RecordFilter } from '@/object-record/record-filter/types/RecordFilter';
import { type RecordFilterGroup } from '@/object-record/record-filter-group/types/RecordFilterGroup';
import { type RecordSort } from '@/object-record/record-sort/types/RecordSort';
import {
  FieldMetadataType,
  RecordFilterGroupLogicalOperator,
  ViewFilterOperand,
} from 'twenty-shared/types';
import { getJestMetadataAndApolloMocksWrapper } from '~/testing/jest/getJestMetadataAndApolloMocksWrapper';
import { getMockObjectMetadataItemOrThrow } from '~/testing/utils/getMockObjectMetadataItemOrThrow';

const recordIndexId = 'record-table-widget-record-index-id';
const objectMetadataItem = getMockObjectMetadataItemOrThrow('company');

// View-scoped states resolve against the wrapper's ViewComponentInstanceContext, not recordIndexId
const viewInstanceId = 'instanceId';

const makeView = (
  anyFieldFilterValue: string | null,
  groupLoadLimit: number = DEFAULT_VIEW_GROUP_LOAD_LIMIT,
): View => ({
  id: 'view-id',
  name: 'Widget view',
  type: ViewType.TABLE,
  objectMetadataId: objectMetadataItem.id,
  isCompact: false,
  viewFields: [],
  viewGroups: [],
  viewFilters: [],
  viewFilterGroups: [],
  viewSorts: [],
  shouldHideEmptyGroups: false,
  groupLoadLimit,
  position: 0,
  icon: 'IconTable',
  anyFieldFilterValue,
  isPrivate: false,
  isActive: true,
});

const renderUseLoadRecordIndexStates = () =>
  renderHook(() => useLoadRecordIndexStates(), {
    wrapper: getJestMetadataAndApolloMocksWrapper({
      apolloMocks: [],
      objectMetadataItems: [objectMetadataItem],
    }),
  });

describe('useLoadRecordIndexStates', () => {
  it('hydrates the scoped any-field filter from the loaded view', () => {
    const { result } = renderUseLoadRecordIndexStates();

    act(() => {
      result.current.loadRecordIndexStates(
        makeView('Acme'),
        objectMetadataItem,
        {
          skipGlobalIndexStates: true,
          recordIndexId,
        },
      );
    });

    expect(
      jotaiStore.get(
        anyFieldFilterValueComponentState.atomFamily({
          instanceId: recordIndexId,
        }),
      ),
    ).toBe('Acme');
  });

  it('clears a stale scoped any-field filter when the loaded view has none', () => {
    const anyFieldFilterValueAtom =
      anyFieldFilterValueComponentState.atomFamily({
        instanceId: recordIndexId,
      });

    const { result } = renderUseLoadRecordIndexStates();

    act(() => {
      jotaiStore.set(anyFieldFilterValueAtom, 'stale value');
      result.current.loadRecordIndexStates(makeView(null), objectMetadataItem, {
        skipGlobalIndexStates: true,
        recordIndexId,
      });
    });

    expect(jotaiStore.get(anyFieldFilterValueAtom)).toBe('');
  });

  it('hydrates the group load limit from the loaded view', () => {
    const { result } = renderUseLoadRecordIndexStates();

    act(() => {
      result.current.loadRecordIndexStates(
        makeView(null, 50),
        objectMetadataItem,
        {
          skipGlobalIndexStates: true,
          recordIndexId,
        },
      );
    });

    expect(
      jotaiStore.get(
        recordIndexGroupLoadLimitComponentState.atomFamily({
          instanceId: viewInstanceId,
        }),
      ),
    ).toBe(50);
  });

  it('falls back to the default group load limit when the view has none', () => {
    const { result } = renderUseLoadRecordIndexStates();

    const viewWithoutGroupLoadLimit = {
      ...makeView(null),
      groupLoadLimit: undefined,
    };

    act(() => {
      result.current.loadRecordIndexStates(
        viewWithoutGroupLoadLimit,
        objectMetadataItem,
        {
          skipGlobalIndexStates: true,
          recordIndexId,
        },
      );
    });

    expect(
      jotaiStore.get(
        recordIndexGroupLoadLimitComponentState.atomFamily({
          instanceId: viewInstanceId,
        }),
      ),
    ).toBe(DEFAULT_VIEW_GROUP_LOAD_LIMIT);
  });

  it('preserves current filters, filter groups, any-field filter, and sorts on refresh', () => {
    const currentRecordFiltersAtom =
      currentRecordFiltersComponentState.atomFamily({
        instanceId: recordIndexId,
      });
    const currentRecordFilterGroupsAtom =
      currentRecordFilterGroupsComponentState.atomFamily({
        instanceId: recordIndexId,
      });
    const currentRecordSortsAtom = currentRecordSortsComponentState.atomFamily({
      instanceId: recordIndexId,
    });
    const anyFieldFilterValueAtom =
      anyFieldFilterValueComponentState.atomFamily({
        instanceId: recordIndexId,
      });
    const currentFilters: RecordFilter[] = [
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
    const currentFilterGroups: RecordFilterGroup[] = [
      {
        id: 'unsaved-filter-group',
        logicalOperator: RecordFilterGroupLogicalOperator.AND,
      },
    ];
    const currentSorts: RecordSort[] = [
      {
        id: 'unsaved-sort',
        fieldMetadataId: 'name-field-id',
        direction: ViewSortDirection.ASC,
      },
    ];

    const { result } = renderUseLoadRecordIndexStates();

    act(() => {
      jotaiStore.set(currentRecordFiltersAtom, currentFilters);
      jotaiStore.set(currentRecordFilterGroupsAtom, currentFilterGroups);
      jotaiStore.set(currentRecordSortsAtom, currentSorts);
      jotaiStore.set(anyFieldFilterValueAtom, 'unsaved search');
      result.current.loadRecordIndexStates(
        makeView('saved search'),
        objectMetadataItem,
        {
          skipGlobalIndexStates: true,
          recordIndexId,
          preserveCurrentFilterAndSortState: true,
        },
      );
    });

    expect(jotaiStore.get(currentRecordFiltersAtom)).toEqual(currentFilters);
    expect(jotaiStore.get(currentRecordFilterGroupsAtom)).toEqual(
      currentFilterGroups,
    );
    expect(jotaiStore.get(currentRecordSortsAtom)).toEqual(currentSorts);
    expect(jotaiStore.get(anyFieldFilterValueAtom)).toBe('unsaved search');
  });
});
