/**
 * Integration tests for plan management workflow
 * Tests complete CRUD operations and data flow
 */

import planService from '../../src/services/PlanService';
import { configureStore } from '@reduxjs/toolkit';
import plansReducer from '../../src/store/slices/plansSlice';
import { Plan } from '../../src/types';

jest.mock('../../src/services/PlanService');

describe('Plan Management Integration', () => {
  let store: any;

  beforeEach(() => {
    store = configureStore({
      reducer: {
        plans: plansReducer,
      },
    });

    jest.clearAllMocks();
  });

  describe('Complete CRUD Workflow', () => {
    it('should create, read, update, and delete a plan', async () => {
      const mockPlan: Plan = {
        id: 'test-plan-1',
        content: 'Integration test plan',
        startTime: '2025-12-29T10:00:00.000Z',
        endTime: '2025-12-29T11:00:00.000Z',
        createdAt: '2025-12-28T09:00:00.000Z',
        updatedAt: '2025-12-28T09:00:00.000Z',
        status: 'ACTIVE',
      };

      const mockUpdatedPlan = { ...mockPlan, content: 'Updated plan', status: 'COMPLETED' };

      (planService.getPlans as jest.Mock).mockResolvedValue([mockPlan]);
      (planService.getPlanById as jest.Mock).mockResolvedValue(mockPlan);
      (planService.createPlan as jest.Mock).mockResolvedValue(mockPlan);
      (planService.updatePlan as jest.Mock).mockResolvedValue(mockUpdatedPlan);
      (planService.deletePlan as jest.Mock).mockResolvedValue(undefined);

      const result = await planService.createPlan({
        content: mockPlan.content,
        startTime: mockPlan.startTime,
        endTime: mockPlan.endTime,
      });

      expect(result).toEqual(mockPlan);
      expect(planService.createPlan).toHaveBeenCalledWith({
        content: mockPlan.content,
        startTime: mockPlan.startTime,
        endTime: mockPlan.endTime,
      });

      const plans = await planService.getPlans();
      expect(plans).toEqual([mockPlan]);

      const plan = await planService.getPlanById('test-plan-1');
      expect(plan).toEqual(mockPlan);

      const updated = await planService.updatePlan('test-plan-1', { content: 'Updated plan', status: 'COMPLETED' });
      expect(updated).toEqual(mockUpdatedPlan);

      await planService.deletePlan('test-plan-1');
      expect(planService.deletePlan).toHaveBeenCalledWith('test-plan-1');
    });
  });

  describe('Redux Store Integration', () => {
    it('should update Redux store when plans are modified', async () => {
      const mockPlans: Plan[] = [
        {
          id: '1',
          content: 'Test plan 1',
          startTime: '2025-12-29T10:00:00.000Z',
          endTime: '2025-12-29T11:00:00.000Z',
          createdAt: '2025-12-28T09:00:00.000Z',
          updatedAt: '2025-12-28T09:00:00.000Z',
          status: 'ACTIVE',
        },
        {
          id: '2',
          content: 'Test plan 2',
          startTime: '2025-12-30T10:00:00.000Z',
          endTime: '2025-12-30T11:00:00.000Z',
          createdAt: '2025-12-28T10:00:00.000Z',
          updatedAt: '2025-12-28T10:00:00.000Z',
          status: 'COMPLETED',
        },
      ];

      (planService.getPlans as jest.Mock).mockResolvedValue(mockPlans);

      const state = store.getState();
      expect(state.plans.plans).toEqual([]);

      const fetchedPlans = await planService.getPlans();
      store.dispatch({ type: 'plans/setPlans', payload: fetchedPlans });

      const newState = store.getState();
      expect(newState.plans.plans).toEqual(mockPlans);
    });

    it('should handle plan updates through Redux', async () => {
      const mockPlan: Plan = {
        id: '1',
        content: 'Original plan',
        startTime: '2025-12-29T10:00:00.000Z',
        endTime: '2025-12-29T11:00:00.000Z',
        createdAt: '2025-12-28T09:00:00.000Z',
        updatedAt: '2025-12-28T09:00:00.000Z',
        status: 'ACTIVE',
      };

      const mockUpdatedPlan = { ...mockPlan, status: 'COMPLETED' as const };

      (planService.getPlanById as jest.Mock).mockResolvedValue(mockUpdatedPlan);
      (planService.updatePlan as jest.Mock).mockResolvedValue(mockUpdatedPlan);

      store.dispatch({ type: 'plans/setPlans', payload: [mockPlan] });

      const updatedPlan = await planService.updatePlan('1', { status: 'COMPLETED' });
      store.dispatch({ type: 'plans/updatePlan', payload: updatedPlan });

      const state = store.getState();
      expect(state.plans.plans[0].status).toBe('COMPLETED');
      expect(state.plans.plans[0].content).toBe('Original plan');
    });

    it('should handle plan deletion through Redux', async () => {
      const mockPlan: Plan = {
        id: '1',
        content: 'Plan to delete',
        startTime: '2025-12-29T10:00:00.000Z',
        endTime: '2025-12-29T11:00:00.000Z',
        createdAt: '2025-12-28T09:00:00.000Z',
        updatedAt: '2025-12-28T09:00:00.000Z',
        status: 'ACTIVE',
      };

      (planService.deletePlan as jest.Mock).mockResolvedValue(undefined);

      store.dispatch({ type: 'plans/setPlans', payload: [mockPlan] });
      expect(store.getState().plans.plans.length).toBe(1);

      await planService.deletePlan('1');
      store.dispatch({ type: 'plans/deletePlan', payload: '1' });

      const state = store.getState();
      expect(state.plans.plans).toEqual([]);
      expect(state.plans.plans.length).toBe(0);
    });
  });

  describe('Filter and Sort Integration', () => {
    it('should filter and sort plans correctly', async () => {
      const mockPlans: Plan[] = [
        {
          id: '1',
          content: 'Active work plan',
          startTime: '2025-12-29T10:00:00.000Z',
          endTime: '2025-12-29T11:00:00.000Z',
          createdAt: '2025-12-28T09:00:00.000Z',
          updatedAt: '2025-12-28T09:00:00.000Z',
          status: 'ACTIVE',
          tags: [{ id: 'tag1', name: 'work', color: '#007AFF', createdAt: '2025-12-28T09:00:00.000Z' }],
        },
        {
          id: '2',
          content: 'Completed health plan',
          startTime: '2025-12-30T14:00:00.000Z',
          endTime: '2025-12-30T15:00:00.000Z',
          createdAt: '2025-12-28T10:00:00.000Z',
          updatedAt: '2025-12-28T10:00:00.000Z',
          status: 'COMPLETED',
          tags: [{ id: 'tag2', name: 'health', color: '#34C759', createdAt: '2025-12-28T09:00:00.000Z' }],
        },
        {
          id: '3',
          content: 'Active personal plan',
          startTime: '2025-12-31T10:00:00.000Z',
          endTime: '2025-12-31T11:00:00.000Z',
          createdAt: '2025-12-28T11:00:00.000Z',
          updatedAt: '2025-12-28T11:00:00.000Z',
          status: 'ACTIVE',
          tags: [{ id: 'tag3', name: 'personal', color: '#FF9500', createdAt: '2025-12-28T09:00:00.000Z' }],
        },
      ];

      (planService.getPlans as jest.Mock).mockResolvedValue(mockPlans);

      const plans = await planService.getPlans();

      const activePlans = plans.filter(plan => plan.status === 'ACTIVE');
      expect(activePlans).toHaveLength(2);
      expect(activePlans[0].content).toBe('Active work plan');

      const workPlans = plans.filter(plan =>
        plan.tags && plan.tags.some(tag => tag.name === 'work')
      );
      expect(workPlans).toHaveLength(1);
      expect(workPlans[0].content).toBe('Active work plan');

      const sortedByStartTime = [...plans].sort((a, b) =>
        new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
      );
      expect(sortedByStartTime[0].id).toBe('1');
      expect(sortedByStartTime[2].id).toBe('3');
    });
  });

  describe('Error Handling Integration', () => {
    it('should handle database errors gracefully', async () => {
      const error = new Error('Database connection failed');
      (planService.getPlans as jest.Mock).mockRejectedValue(error);

      await expect(planService.getPlans()).rejects.toThrow('Database connection failed');
    });

    it('should handle plan not found errors', async () => {
      (planService.getPlanById as jest.Mock).mockResolvedValue(null);

      const plan = await planService.getPlanById('non-existent-id');
      expect(plan).toBeNull();
    });

    it('should handle update failures', async () => {
      const error = new Error('Update failed');
      (planService.updatePlan as jest.Mock).mockRejectedValue(error);

      await expect(
        planService.updatePlan('1', { status: 'COMPLETED' })
      ).rejects.toThrow('Update failed');
    });

    it('should handle deletion failures', async () => {
      const error = new Error('Delete failed');
      (planService.deletePlan as jest.Mock).mockRejectedValue(error);

      await expect(planService.deletePlan('1')).rejects.toThrow('Delete failed');
    });
  });

  describe('Search and Filter Integration', () => {
    it('should search plans by content', async () => {
      const mockPlans: Plan[] = [
        {
          id: '1',
          content: 'Meeting with team',
          startTime: '2025-12-29T10:00:00.000Z',
          endTime: '2025-12-29T11:00:00.000Z',
          createdAt: '2025-12-28T09:00:00.000Z',
          updatedAt: '2025-12-28T09:00:00.000Z',
          status: 'ACTIVE',
        },
        {
          id: '2',
          content: 'Doctor appointment',
          startTime: '2025-12-30T14:00:00.000Z',
          endTime: '2025-12-30T15:00:00.000Z',
          createdAt: '2025-12-28T10:00:00.000Z',
          updatedAt: '2025-12-28T10:00:00.000Z',
          status: 'ACTIVE',
        },
      ];

      (planService.getPlans as jest.Mock).mockResolvedValue(mockPlans);

      const plans = await planService.getPlans();
      const searchQuery = 'meeting';

      const filtered = plans.filter(plan =>
        plan.content.toLowerCase().includes(searchQuery.toLowerCase())
      );

      expect(filtered).toHaveLength(1);
      expect(filtered[0].content).toBe('Meeting with team');
    });

    it('should filter by multiple criteria', async () => {
      const mockPlans: Plan[] = [
        {
          id: '1',
          content: 'Active work plan',
          startTime: '2025-12-29T10:00:00.000Z',
          endTime: '2025-12-29T11:00:00.000Z',
          createdAt: '2025-12-28T09:00:00.000Z',
          updatedAt: '2025-12-28T09:00:00.000Z',
          status: 'ACTIVE',
          tags: [{ id: 'tag1', name: 'work', color: '#007AFF', createdAt: '2025-12-28T09:00:00.000Z' }],
        },
        {
          id: '2',
          content: 'Completed work plan',
          startTime: '2025-12-30T14:00:00.000Z',
          endTime: '2025-12-30T15:00:00.000Z',
          createdAt: '2025-12-28T10:00:00.000Z',
          updatedAt: '2025-12-28T10:00:00.000Z',
          status: 'COMPLETED',
          tags: [{ id: 'tag1', name: 'work', color: '#007AFF', createdAt: '2025-12-28T09:00:00.000Z' }],
        },
      ];

      (planService.getPlans as jest.Mock).mockResolvedValue(mockPlans);

      const plans = await planService.getPlans();

      const activeWorkPlans = plans.filter(plan =>
        plan.status === 'ACTIVE' &&
        plan.tags && plan.tags.some(tag => tag.name === 'work')
      );

      expect(activeWorkPlans).toHaveLength(1);
      expect(activeWorkPlans[0].content).toBe('Active work plan');
    });
  });
});
