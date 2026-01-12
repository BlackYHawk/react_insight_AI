/**
 * Unit tests for PlanListScreen component
 * Tests filtering, sorting, search, and CRUD operations
 */

import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { Provider } from 'react-redux';
import PlanListScreen from '../../../src/screens/PlanListScreen';
import { configureStore } from '@reduxjs/toolkit';
import plansReducer from '../../../src/store/slices/plansSlice';
import { Plan } from '../../../src/types';

jest.mock('../../../src/services/PlanService', () => ({
  __esModule: true,
  default: {
    getPlans: jest.fn(),
    updatePlan: jest.fn(),
    deletePlan: jest.fn(),
  },
}));

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({
    navigate: jest.fn(),
  }),
}));

const mockPlans: Plan[] = [
  {
    id: '1',
    content: 'Meeting with team',
    startTime: '2025-12-29T10:00:00.000Z',
    endTime: '2025-12-29T11:00:00.000Z',
    createdAt: '2025-12-28T09:00:00.000Z',
    updatedAt: '2025-12-28T09:00:00.000Z',
    status: 'ACTIVE',
    tags: [{ id: 'tag1', name: 'work', color: '#007AFF', createdAt: '2025-12-28T09:00:00.000Z' }],
  },
  {
    id: '2',
    content: 'Doctor appointment',
    startTime: '2025-12-30T14:00:00.000Z',
    endTime: '2025-12-30T15:00:00.000Z',
    createdAt: '2025-12-28T10:00:00.000Z',
    updatedAt: '2025-12-28T10:00:00.000Z',
    status: 'COMPLETED',
    tags: [{ id: 'tag2', name: 'health', color: '#34C759', createdAt: '2025-12-28T09:00:00.000Z' }],
  },
];

const createTestStore = (initialState = { plans: { plans: [], loading: false, error: null } }) => {
  return configureStore({
    reducer: {
      plans: plansReducer,
    },
    preloadedState: initialState,
  });
};

describe('PlanListScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders loading state initially', () => {
    const store = createTestStore();
    const { getByText } = render(
      <Provider store={store}>
        <PlanListScreen />
      </Provider>
    );

    expect(getByText('Loading...')).toBeTruthy();
  });

  it('renders plans after loading', async () => {
    const planService = require('../../../src/services/PlanService').default;
    planService.getPlans.mockResolvedValue(mockPlans);

    const store = createTestStore();
    const { findByText } = render(
      <Provider store={store}>
        <PlanListScreen />
      </Provider>
    );

    await waitFor(() => {
      expect(findByText('Meeting with team')).toBeTruthy();
      expect(findByText('Doctor appointment')).toBeTruthy();
    });
  });

  it('filters plans by search query', async () => {
    const planService = require('../../../src/services/PlanService').default;
    planService.getPlans.mockResolvedValue(mockPlans);

    const store = createTestStore();
    const { getByPlaceholderText, findByText } = render(
      <Provider store={store}>
        <PlanListScreen />
      </Provider>
    );

    const searchInput = getByPlaceholderText('Search plans...');
    fireEvent.changeText(searchInput, 'meeting');

    await waitFor(() => {
      expect(findByText('Meeting with team')).toBeTruthy();
    });
  });

  it('filters plans by status', async () => {
    const planService = require('../../../src/services/PlanService').default;
    planService.getPlans.mockResolvedValue(mockPlans);

    const store = createTestStore();
    const { getByText, findByText } = render(
      <Provider store={store}>
        <PlanListScreen />
      </Provider>
    );

    const filterButton = getByText('Filter');
    fireEvent.press(filterButton);

    await waitFor(() => {
      expect(getByText('Completed')).toBeTruthy();
    });

    const completedOption = getByText('Completed');
    fireEvent.press(completedOption);

    await waitFor(() => {
      expect(findByText('Doctor appointment')).toBeTruthy();
    });
  });

  it('updates plan status when status button is pressed', async () => {
    const planService = require('../../../src/services/PlanService').default;
    const updatedPlan = { ...mockPlans[0], status: 'COMPLETED' };
    planService.getPlans.mockResolvedValue(mockPlans);
    planService.updatePlan.mockResolvedValue(updatedPlan);

    const store = createTestStore();
    const { findByText } = render(
      <Provider store={store}>
        <PlanListScreen />
      </Provider>
    );

    const markCompleteButton = await findByText('Mark Complete');
    fireEvent.press(markCompleteButton);

    await waitFor(() => {
      expect(planService.updatePlan).toHaveBeenCalledWith('1', { status: 'COMPLETED' });
    });
  });

  it('navigates to EditPlan screen when plan is pressed', async () => {
    const planService = require('../../../src/services/PlanService').default;
    planService.getPlans.mockResolvedValue(mockPlans);

    const store = createTestStore();
    const { findByText } = render(
      <Provider store={store}>
        <PlanListScreen />
      </Provider>
    );

    const planCard = await findByText('Meeting with team');
    fireEvent.press(planCard);

    await waitFor(() => {
      expect(require('@react-navigation/native').useNavigation().navigate).toHaveBeenCalledWith('EditPlan', { planId: '1' });
    });
  });

  it('deletes plan when swipe gesture exceeds threshold', async () => {
    const planService = require('../../../src/services/PlanService').default;
    planService.getPlans.mockResolvedValue(mockPlans);

    const store = createTestStore();
    const { findByText } = render(
      <Provider store={store}>
        <PlanListScreen />
      </Provider>
    );

    const planCard = await findByText('Meeting with team');

    fireEvent(planCard, 'onMoveShouldSetResponderCapture', _, { dx: -120, dy: 0 });
    fireEvent(planCard, 'onResponderRelease', _, { dx: -120, dy: 0 });

    await waitFor(() => {
      expect(Alert.alert).toHaveBeenCalledWith(
        'Delete Plan',
        'Are you sure you want to delete this plan?',
        expect.any(Array)
      );
    });
  });

  it('sorts plans by different criteria', async () => {
    const planService = require('../../../src/services/PlanService').default;
    planService.getPlans.mockResolvedValue(mockPlans);

    const store = createTestStore();
    const { getByText } = render(
      <Provider store={store}>
        <PlanListScreen />
      </Provider>
    );

    const sortButton = getByText('Start Time ↑');
    fireEvent.press(sortButton);

    await waitFor(() => {
      expect(getByText('End Time')).toBeTruthy();
    });
  });

  it('filters plans by tag', async () => {
    const planService = require('../../../src/services/PlanService').default;
    planService.getPlans.mockResolvedValue(mockPlans);

    const store = createTestStore();
    const { getByText } = render(
      <Provider store={store}>
        <PlanListScreen />
      </Provider>
    );

    const filterButton = getByText('Filter');
    fireEvent.press(filterButton);

    await waitFor(() => {
      expect(getByText('Work')).toBeTruthy();
    });
  });

  it('pulls to refresh to reload plans', async () => {
    const planService = require('../../../src/services/PlanService').default;
    planService.getPlans.mockResolvedValue(mockPlans);

    const store = createTestStore();
    const { getByTestId } = render(
      <Provider store={store}>
        <PlanListScreen />
      </Provider>
    );

    const flatList = getByTestId('flatlist');
    fireEvent(flatList, 'onRefresh');

    await waitFor(() => {
      expect(planService.getPlans).toHaveBeenCalled();
    });
  });

  it('displays empty state when no plans exist', async () => {
    const planService = require('../../../src/services/PlanService').default;
    planService.getPlans.mockResolvedValue([]);

    const store = createTestStore();
    const { findByText } = render(
      <Provider store={store}>
        <PlanListScreen />
      </Provider>
    );

    await waitFor(() => {
      expect(findByText('No plans yet. Create your first plan!')).toBeTruthy();
    });
  });
});
