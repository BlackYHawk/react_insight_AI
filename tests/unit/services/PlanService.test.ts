/**
 * Unit tests for PlanService
 *
 * These tests should FAIL initially (RED in TDD cycle)
 * Then implementation should be written to make them pass (GREEN)
 */

jest.mock('../../../src/services/StorageService');

import planService from '../../../src/services/PlanService';

describe('PlanService', () => {
  beforeEach(async () => {
    jest.clearAllMocks();

    // Setup StorageService mock with all required methods
    const StorageService = require('../../../src/services/StorageService').default;
    StorageService.initialize = jest.fn().mockResolvedValue(undefined);
    StorageService.insertPlan = jest.fn();
    StorageService.getPlans = jest.fn();
    StorageService.getPlanById = jest.fn();
    StorageService.updatePlan = jest.fn();
    StorageService.deletePlan = jest.fn();

    // Initialize the plan service before each test
    await planService.initialize();
  });

  describe('createPlan', () => {
    it('should create a plan with valid data', async () => {
      const mockPlan = {
        id: 'test-id',
        content: 'Test Plan',
        startTime: '2025-12-27T09:00:00Z',
        endTime: '2025-12-27T10:00:00Z',
        createdAt: '2025-12-27T08:00:00Z',
        updatedAt: '2025-12-27T08:00:00Z',
        status: 'ACTIVE',
      };

      const storageService = require('../../../src/services/StorageService').default;
      storageService.insertPlan.mockResolvedValue(undefined);
      storageService.getPlanById.mockResolvedValue(mockPlan);

      const result = await planService.createPlan({
        content: 'Test Plan',
        startTime: '2025-12-27T09:00:00Z',
        endTime: '2025-12-27T10:00:00Z',
      });

      expect(result).toBeDefined();
      expect(result.content).toBe('Test Plan');
      expect(result.status).toBe('ACTIVE');
      expect(storageService.insertPlan).toHaveBeenCalled();
    });

    it('should throw error if required fields are missing', async () => {
      // This test should pass after implementing validation
      await expect(planService.createPlan({
        content: '',
        startTime: '',
        endTime: '',
      })).rejects.toThrow();
    });
  });

  describe('getPlans', () => {
    it('should return all plans', async () => {
      const mockPlans = [
        {
          id: 'plan-1',
          content: 'Plan 1',
          startTime: '2025-12-27T09:00:00Z',
          endTime: '2025-12-27T10:00:00Z',
          createdAt: '2025-12-27T08:00:00Z',
          updatedAt: '2025-12-27T08:00:00Z',
          status: 'ACTIVE',
        },
      ];

      const storageService = require('../../../src/services/StorageService').default;
      storageService.getPlans.mockResolvedValue(mockPlans);

      const result = await planService.getPlans();
      
      expect(result).toEqual(mockPlans);
      expect(result.length).toBe(1);
    });
  });

  describe('updatePlan', () => {
    it('should update an existing plan', async () => {
      const updatedPlan = {
        id: 'test-id',
        content: 'Updated Plan',
        startTime: '2025-12-27T09:00:00Z',
        endTime: '2025-12-27T10:00:00Z',
        createdAt: '2025-12-27T08:00:00Z',
        updatedAt: '2025-12-27T08:30:00Z',
        status: 'ACTIVE',
      };

      const storageService = require('../../../src/services/StorageService').default;
      storageService.updatePlan.mockResolvedValue(undefined);
      storageService.getPlanById.mockResolvedValue(updatedPlan);

      const result = await planService.updatePlan('test-id', {
        content: 'Updated Plan',
      });

      expect(result.content).toBe('Updated Plan');
      expect(storageService.updatePlan).toHaveBeenCalled();
    });
  });

  describe('deletePlan', () => {
    it('should delete a plan by ID', async () => {
      const storageService = require('../../../src/services/StorageService').default;
      storageService.deletePlan.mockResolvedValue(undefined);

      await planService.deletePlan('test-id');
      
      expect(storageService.deletePlan).toHaveBeenCalledWith('test-id');
    });
  });
});
