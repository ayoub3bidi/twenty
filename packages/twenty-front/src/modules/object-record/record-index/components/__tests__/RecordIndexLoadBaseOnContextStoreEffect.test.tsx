import { Provider, createStore } from 'jotai';
import { type ReactNode } from 'react';
import { render, waitFor } from '@testing-library/react';

import { RecordIndexLoadBaseOnContextStoreEffect } from '@/object-record/record-index/components/RecordIndexLoadBaseOnContextStoreEffect';
import { ViewComponentInstanceContext } from '@/views/states/contexts/ViewComponentInstanceContext';
import { type View } from '@/views/types/View';
import { ViewType } from '~/generated-metadata/graphql';

const RECORD_INDEX_ID = 'companies-view-id-pane-page-id';
const VIEW_ID = 'companies-view-id';

const mockLoadRecordIndexStates = jest.fn();
const mockApplyQueryParamsToRecordIndexStates = jest.fn();
let mockCurrentView: View;

jest.mock(
  '@/context-store/hooks/useContextStoreObjectMetadataItemOrThrow',
  () => ({
    useContextStoreObjectMetadataItemOrThrow: () => ({
      objectMetadataItem: { id: 'company-object-id', fields: [] },
    }),
  }),
);

jest.mock(
  '@/context-store/states/contextStoreCurrentViewIdComponentState',
  () => ({
    contextStoreCurrentViewIdComponentState: {},
  }),
);

jest.mock(
  '@/ui/utilities/state/jotai/hooks/useAtomComponentStateValue',
  () => ({
    useAtomComponentStateValue: () => VIEW_ID,
  }),
);

jest.mock(
  '@/ui/utilities/state/jotai/hooks/useAtomFamilySelectorValue',
  () => ({
    useAtomFamilySelectorValue: () => mockCurrentView,
  }),
);

jest.mock(
  '@/object-record/record-index/hooks/useLoadRecordIndexStates',
  () => ({
    useLoadRecordIndexStates: () => ({
      loadRecordIndexStates: mockLoadRecordIndexStates,
    }),
  }),
);

jest.mock(
  '@/object-record/record-index/hooks/useApplyQueryParamsToRecordIndexStates',
  () => ({
    useApplyQueryParamsToRecordIndexStates: () => ({
      hasRecordIndexQueryParams: false,
      applyQueryParamsToRecordIndexStates:
        mockApplyQueryParamsToRecordIndexStates,
    }),
  }),
);

const buildView = (): View =>
  ({
    id: VIEW_ID,
    name: 'All companies',
    type: ViewType.TABLE,
    objectMetadataId: 'company-object-id',
    isCompact: false,
    viewFields: [{ id: 'name-view-field-id' }],
    viewGroups: [],
    viewFilters: [],
    viewFilterGroups: [],
    viewSorts: [],
    shouldHideEmptyGroups: false,
    position: 0,
    icon: 'IconBuildingSkyscraper',
    anyFieldFilterValue: null,
    isPrivate: false,
    isActive: true,
  }) as unknown as View;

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

  return render(<RecordIndexLoadBaseOnContextStoreEffect />, { wrapper });
};

describe('RecordIndexLoadBaseOnContextStoreEffect', () => {
  beforeEach(() => {
    mockCurrentView = buildView();
    mockLoadRecordIndexStates.mockClear();
    mockApplyQueryParamsToRecordIndexStates.mockClear();
  });

  it('does not reload a view after a metadata refresh unmounts and remounts the effect', async () => {
    const store = createStore();

    const firstMount = renderEffect(store);

    await waitFor(() =>
      expect(mockLoadRecordIndexStates).toHaveBeenCalledTimes(1),
    );

    firstMount.unmount();
    renderEffect(store);

    await waitFor(() =>
      expect(mockApplyQueryParamsToRecordIndexStates).toHaveBeenCalled(),
    );

    expect(mockLoadRecordIndexStates).toHaveBeenCalledTimes(1);
  });
});
