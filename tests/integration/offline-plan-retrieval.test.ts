/**
 * Integration tests for offline plan retrieval
 * Tests that plan retrieval works fully offline without network connectivity
 */

import storageService from '../../../src/services/StorageService';
import planService from '../../../src/services/PlanService';

describe('Offline Plan Retrieval', () => {
  beforeEach(async () => {
    await storageService.initialize();
  });

  afterEach(async () => {
    const plans = await storageService.getPlans();
    for (const plan of plans) {
      await storageService.deletePlan(plan.id);
    }
    await storageService.close();
  });

  describe('Retrieve all plans offline', () => {
    it('should return empty array when no plans exist', async () => {
      const plans = await planService.getPlans();

      expect(plans).toEqual([]);
      expect(plans).toHaveLength(0);
    });

    it('should retrieve all plans offline', async () => {
      // Create multiple plans
      const planData = [
        {
          content: 'Morning standup',
          startTime: new Date('2025-12-31T09:00:00Z').toISOString(),
          endTime: new Date('2025-12-31T09:30:00Z').toISOString(),
        },
        {
          content: 'Code review',
          startTime: new Date('2025-12-31T10:00:00Z').toISOString(),
          endTime: new Date('2025-12-31T11:00:00Z').toISOString(),
        },
        {
          content: 'Lunch break',
          startTime: new Date('2025-12-31T12:00:00Z').toISOString(),
          endTime: new Date('2025-12-31T13:00:00Z').toISOString(),
        },
      ];

      for (const data of planData) {
        await planService.createPlan(data);
      }

      const plans = await planService.getPlans();

      expect(plans).toHaveLength(3);
      expect(plans.map(p => p.content)).toEqual(
        expect.arrayContaining(['Morning standup', 'Code review', 'Lunch break'])
      );
    });

    it('should retrieve plans in sorted order offline', async () => {
      // Create plans with different start times
      await planService.createPlan({
        content: 'Plan 3',
        startTime: new Date('2025-12-31T15:00:00Z').toISOString(),
        endTime: new Date('2025-12-31T16:00:00Z').toISOString(),
      });

      await planService.createPlan({
        content: 'Plan 1',
        startTime: new Date('2025-12-31T09:00:00Z').toISOString(),
        endTime: new Date('2025-12-31T10:00:00Z').toISOString(),
      });

      await planService.createPlan({
        content: 'Plan 2',
        startTime: new Date('2025-12-31T12:00:00Z').toISOString(),
        endTime: new Date('2025-12-31T13:00:00Z').toISOString(),
      });

      const plans = await planService.getPlans();

      // Should be sorted by startTime in descending order (newest first)
      expect(plans[0].content).toBe('Plan 3');
      expect(plans[1].content).toBe('Plan 2');
      expect(plans[2].content).toBe('Plan 1');
    });

    it('should retrieve plans with all fields intact', async () => {
      const createdPlan = await planService.createPlan({
        content: 'Full plan with all fields',
        startTime: new Date('2025-12-31T09:00:00Z').toISOString(),
        endTime: new Date('2025-12-31T10:00:00Z').toISOString(),
      });

      const plans = await planService.getPlans();
      const retrieved = plans.find(p => p.id === createdPlan.id);

      expect(retrieved).toBeDefined();
      expect(retrieved?.id).toBe(createdPlan.id);
      expect(retrieved?.content).toBe(createdPlan.content);
      expect(retrieved?.startTime).toBe(createdPlan.startTime);
      expect(retrieved?.endTime).toBe(createdPlan.endTime);
      expect(retrieved?.createdAt).toBe(createdPlan.createdAt);
      expect(retrieved?.updatedAt).toBe(createdPlan.updatedAt);
      expect(retrieved?.status).toBe(createdPlan.status);
      expect(retrieved?.locationId).toBe(createdPlan.locationId);
    });
  });

  describe('Retrieve single plan offline', () => {
    it('should return null for non-existent plan', async () => {
      const plan = await storageService.getPlanById('non-existent-id');

      expect(plan).toBeNull();
    });

    it('should retrieve plan by ID offline', async () => {
      const createdPlan = await planService.createPlan({
        content: 'Find me by ID',
        startTime: new Date('2025-12-31T09:00:00Z').toISOString(),
        endTime: new Date('2025-12-31T10:00:00Z').toISOString(),
      });

      const retrieved = await storageService.getPlanById(createdPlan.id);

      expect(retrieved).not.toBeNull();
      expect(retrieved?.id).toBe(createdPlan.id);
      expect(retrieved?.content).toBe('Find me by ID');
    });

    it('should retrieve plan with correct timestamps', async () => {
      const beforeCreate = new Date();

      const createdPlan = await planService.createPlan({
        content: 'Timestamp verification',
        startTime: new Date('2025-12-31T09:00:00Z').toISOString(),
        endTime: new Date('2025-12-31T10:00:00Z').toISOString(),
      });

      const afterCreate = new Date();

      const retrieved = await storageService.getPlanById(createdPlan.id);

      expect(retrieved).not.toBeNull();
      expect(retrieved?.createdAt).toBe(createdPlan.createdAt);
      expect(retrieved?.updatedAt).toBe(createdPlan.updatedAt);

      const createdAt = new Date(retrieved!.createdAt);
      expect(createdAt.getTime()).toBeGreaterThanOrEqual(beforeCreate.getTime());
      expect(createdAt.getTime()).toBeLessThanOrEqual(afterCreate.getTime());
    });
  });

  describe('Filter plans offline', () => {
    it('should filter plans by status offline', async () => {
      // Create plans with different statuses
      const activePlan = await planService.createPlan({
        content: 'Active plan',
        startTime: new Date('2025-12-31T09:00:00Z').toISOString(),
        endTime: new Date('2025-12-31T10:00:00Z').toISOString(),
      });

      const completedPlan = await planService.createPlan({
        content: 'Completed plan',
        startTime: new Date('2025-12-31T10:00:00Z').toISOString(),
        endTime: new Date('2025-12-31T11:00:00Z').toISOString(),
      });

      // Manually update status to COMPLETED (in real app, this would be done via UI)
      await storageService.updatePlan(completedPlan.id, { status: 'COMPLETED' });

      const allPlans = await planService.getPlans();
      const activePlans = allPlans.filter(p => p.status === 'ACTIVE');
      const completedPlans = allPlans.filter(p => p.status === 'COMPLETED');

      expect(activePlans).toHaveLength(1);
      expect(activePlans[0].content).toBe('Active plan');

      expect(completedPlans).toHaveLength(1);
      expect(completedPlans[0].content).toBe('Completed plan');
    });

    it('should filter plans by date range offline', async () => {
      // Create plans for different dates
      await planService.createPlan({
        content: 'Yesterday plan',
        startTime: new Date('2025-12-30T09:00:00Z').toISOString(),
        endTime: new Date('2025-12-30T10:00:00Z').toISOString(),
      });

      await planService.createPlan({
        content: 'Today plan',
        startTime: new Date('2025-12-31T09:00:00Z').toISOString(),
        endTime: new Date('2025-12-31T10:00:00Z').toISOString(),
      });

      await planService.createPlan({
        content: 'Tomorrow plan',
        startTime: new Date('2026-01-01T09:00:00Z').toISOString(),
        endTime: new Date('2026-01-01T10:00:00Z').toISOString(),
      });

      const allPlans = await planService.getPlans();

      // Filter for today's plans
      const today = new Date('2025-12-31T00:00:00Z').toISOString().split('T')[0];
      const todayPlans = allPlans.filter(p => p.startTime.startsWith(today));

      expect(todayPlans).toHaveLength(1);
      expect(todayPlans[0].content).toBe('Today plan');
    });

    it('should search plans by content offline', async () => {
      await planService.createPlan({
        content: 'Meeting with client John',
        startTime: new Date('2025-12-31T09:00:00Z').toISOString(),
        endTime: new Date('2025-12-31T10:00:00Z').toISOString(),
      });

      await planService.createPlan({
        content: 'Code review session',
        startTime: new Date('2025-12-31T10:00:00Z').toISOString(),
        endTime: new Date('2025-12-31T11:00:00Z').toISOString(),
      });

      await planService.createPlan({
        content: 'Write documentation',
        startTime: new Date('2025-12-31T11:00:00Z').toISOString(),
        endTime: new Date('2025-12-31T12:00:00Z').toISOString(),
      });

      const allPlans = await planService.getPlans();

      // Search for plans containing "meeting"
      const meetingPlans = allPlans.filter(p =>
        p.content.toLowerCase().includes('meeting')
      );

      expect(meetingPlans).toHaveLength(1);
      expect(meetingPlans[0].content).toBe('Meeting with client John');

      // Search for plans containing "review"
      const reviewPlans = allPlans.filter(p =>
        p.content.toLowerCase().includes('review')
      );

      expect(reviewPlans).toHaveLength(1);
      expect(reviewPlans[0].content).toBe('Code review session');
    });
  });

  describe('Offline retrieval performance', () => {
    it('should handle large number of plans efficiently', async () => {
      const numPlans = 100;
      const createPromises = [];

      for (let i = 0; i < numPlans; i++) {
        createPromises.push(
          planService.createPlan({
            content: `Plan ${i}`,
            startTime: new Date(`2025-12-31T${9 + (i % 8)}:00:00Z`).toISOString(),
            endTime: new Date(`2025-12-31T${10 + (i % 8)}:00:00Z`).toISOString(),
          })
        );
      }

      await Promise.all(createPromises);

      const plans = await planService.getPlans();

      expect(plans).toHaveLength(numPlans);

      // Verify retrieval is still fast
      const startTime = Date.now();
      await planService.getPlans();
      const endTime = Date.now();

      // Should retrieve in less than 1 second
      expect(endTime - startTime).toBeLessThan(1000);
    });

    it('should retrieve plans without network dependency', async () => {
      // Create a plan
      await planService.createPlan({
        content: 'Offline retrieval test',
        startTime: new Date('2025-12-31T09:00:00Z').toISOString(),
        endTime: new Date('2025-12-31T10:00:00Z').toISOString(),
      });

      // Simulate offline mode (no network calls needed for SQLite)
      const plans = await planService.getPlans();

      expect(plans).toHaveLength(1);
      expect(plans[0].content).toBe('Offline retrieval test');
    });
  });

  describe('Offline data consistency', () => {
    it('should maintain consistent data across multiple retrievals', async () => {
      const createdPlan = await planService.createPlan({
        content: 'Consistency check',
        startTime: new Date('2025-12-31T09:00:00Z').toISOString(),
        endTime: new Date('2025-12-31T10:00:00Z').toISOString(),
      });

      // Retrieve multiple times
      const retrieval1 = await planService.getPlans();
      const retrieval2 = await planService.getPlans();
      const retrieval3 = await planService.getPlans();

      // All retrievals should return same data
      expect(retrieval1).toEqual(retrieval2);
      expect(retrieval2).toEqual(retrieval3);

      // Individual plan retrieval should also be consistent
      const byId1 = await storageService.getPlanById(createdPlan.id);
      const byId2 = await storageService.getPlanById(createdPlan.id);

      expect(byId1).toEqual(byId2);
    });

    it('should handle concurrent retrieval requests offline', async () => {
      // Create some plans
      for (let i = 0; i < 10; i++) {
        await planService.createPlan({
          content: `Concurrent plan ${i}`,
          startTime: new Date(`2025-12-31T${9 + i}:00:00Z`).toISOString(),
          endTime: new Date(`2025-12-31T${10 + i}:00:00Z`).toISOString(),
        });
      }

      // Make concurrent retrieval requests
      const retrievalPromises = [];
      for (let i = 0; i < 5; i++) {
        retrievalPromises.push(planService.getPlans());
      }

      const results = await Promise.all(retrievalPromises);

      // All requests should return same data
      results.forEach(plans => {
        expect(plans).toHaveLength(10);
      });

      // Verify all results are identical
      for (let i = 1; i < results.length; i++) {
        expect(results[i]).toEqual(results[0]);
      }
    });
  });

  describe('Offline retrieval with errors', () => {
    it('should handle database closed state', async () => {
      await storageService.close();

      await expect(planService.getPlans()).rejects.toThrow();
      await expect(storageService.getPlanById('test-id')).rejects.toThrow();
    });

    it('should handle corrupted data gracefully', async () => {
      const plan = await planService.createPlan({
        content: 'Valid plan',
        startTime: new Date('2025-12-31T09:00:00Z').toISOString(),
        endTime: new Date('2025-12-31T10:00:00Z').toISOString(),
      });

      // Manually insert invalid data (simulating corruption)
      await storageService.updatePlan(plan.id, {
        content: null as any, // Invalid null content
      });

      // Should still retrieve, but with potentially invalid data
      const retrieved = await storageService.getPlanById(plan.id);
      expect(retrieved).not.toBeNull();
      expect(retrieved?.id).toBe(plan.id);
    });
  });
});
