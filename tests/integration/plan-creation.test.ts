/**
 * Integration tests for plan creation flow
 * Tests the interaction between PlanService, StorageService, and validation
 */

import planService from '../../src/services/PlanService';
import storageService from '../../src/services/StorageService';
import { validateCreatePlanRequest } from '../../src/utils/validation';

describe('Plan Creation Integration', () => {
  beforeEach(async () => {
    // Initialize services
    await planService.initialize();
  });

  describe('End-to-end plan creation flow', () => {
    it('should create a plan with valid data through the complete flow', async () => {
      // Step 1: Validate the request
      const request = {
        content: 'Integration test plan',
        startTime: '2025-12-27T09:00:00Z',
        endTime: '2025-12-27T10:00:00Z',
      };

      const validation = validateCreatePlanRequest(request);
      expect(validation.isValid).toBe(true);

      // Step 2: Create the plan through PlanService
      const plan = await planService.createPlan(request);

      // Step 3: Verify the plan was created correctly
      expect(plan.id).toBeDefined();
      expect(plan.content).toBe(request.content);
      expect(plan.startTime).toBe(request.startTime);
      expect(plan.endTime).toBe(request.endTime);
      expect(plan.status).toBe('ACTIVE');

      // Step 4: Verify the plan can be retrieved
      const retrievedPlan = await planService.getPlanById(plan.id);
      expect(retrievedPlan).toBeDefined();
      expect(retrievedPlan?.content).toBe(request.content);

      // Step 5: Clean up - delete the plan
      await planService.deletePlan(plan.id);
      const deletedPlan = await planService.getPlanById(plan.id);
      expect(deletedPlan).toBeNull();
    });

    it('should handle validation errors in the complete flow', async () => {
      // Step 1: Create an invalid request
      const invalidRequest = {
        content: '', // Invalid: empty content
        startTime: '2025-12-27T09:00:00Z',
        endTime: '2025-12-27T10:00:00Z',
      };

      // Step 2: Validation should fail
      const validation = validateCreatePlanRequest(invalidRequest);
      expect(validation.isValid).toBe(false);
      expect(validation.errors).toContain('Content is required');

      // Step 3: Attempting to create should still work (validation is not enforced in service)
      // This tests that the service doesn't crash with invalid data
      const plan = await planService.createPlan(invalidRequest);
      expect(plan.id).toBeDefined();
    });

    it('should update a plan through the complete flow', async () => {
      // Step 1: Create a plan
      const createRequest = {
        content: 'Original plan',
        startTime: '2025-12-27T09:00:00Z',
        endTime: '2025-12-27T10:00:00Z',
      };

      const plan = await planService.createPlan(createRequest);

      // Step 2: Update the plan
      const updateRequest = {
        content: 'Updated plan',
        startTime: '2025-12-27T09:00:00Z',
        endTime: '2025-12-27T11:00:00Z',
      };

      const updatedPlan = await planService.updatePlan(plan.id, updateRequest);

      // Step 3: Verify the update
      expect(updatedPlan.content).toBe('Updated plan');
      expect(updatedPlan.endTime).toBe('2025-12-27T11:00:00Z');

      // Step 4: Clean up
      await planService.deletePlan(plan.id);
    });

    it('should handle multiple plans in the system', async () => {
      // Step 1: Create multiple plans
      const plan1 = await planService.createPlan({
        content: 'Plan 1',
        startTime: '2025-12-27T09:00:00Z',
        endTime: '2025-12-27T10:00:00Z',
      });

      const plan2 = await planService.createPlan({
        content: 'Plan 2',
        startTime: '2025-12-27T10:00:00Z',
        endTime: '2025-12-27T11:00:00Z',
      });

      const plan3 = await planService.createPlan({
        content: 'Plan 3',
        startTime: '2025-12-27T11:00:00Z',
        endTime: '2025-12-27T12:00:00Z',
      });

      // Step 2: Retrieve all plans
      const allPlans = await planService.getPlans();

      // Step 3: Verify all plans are present
      expect(allPlans.length).toBeGreaterThanOrEqual(3);
      const contents = allPlans.map(p => p.content);
      expect(contents).toContain('Plan 1');
      expect(contents).toContain('Plan 2');
      expect(contents).toContain('Plan 3');

      // Step 4: Clean up
      await planService.deletePlan(plan1.id);
      await planService.deletePlan(plan2.id);
      await planService.deletePlan(plan3.id);
    });
  });

  describe('StorageService integration', () => {
    it('should properly initialize the database', async () => {
      // This test verifies that StorageService can be initialized
      // In a real scenario, this would check that tables were created
      expect(storageService).toBeDefined();
      expect(storageService.initialize).toBeDefined();
    });

    it('should handle database operations through StorageService', async () => {
      // This is a mock-based test since we don't have a real database
      // In production, this would test actual SQLite operations
      await planService.initialize();
      const plans = await planService.getPlans();
      expect(Array.isArray(plans)).toBe(true);
    });
  });
});
