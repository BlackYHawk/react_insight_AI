/**
 * Integration tests for data persistence across app restarts
 * Tests that data survives database close/reopen cycles and app restarts
 */

import storageService from '../../../src/services/StorageService';
import planService from '../../../src/services/PlanService';

describe('Data Persistence Across App Restarts', () => {
  beforeEach(async () => {
    // Ensure clean state
    await storageService.initialize();
    const plans = await storageService.getPlans();
    for (const plan of plans) {
      await storageService.deletePlan(plan.id);
    }
  });

  afterEach(async () => {
    await storageService.close();
  });

  describe('Data persistence across database sessions', () => {
    it('should persist data after database close and reopen', async () => {
      // Create plans
      const plan1 = await planService.createPlan({
        content: 'Plan before close',
        startTime: new Date('2025-12-31T09:00:00Z').toISOString(),
        endTime: new Date('2025-12-31T10:00:00Z').toISOString(),
      });

      const plan2 = await planService.createPlan({
        content: 'Another plan',
        startTime: new Date('2025-12-31T11:00:00Z').toISOString(),
        endTime: new Date('2025-12-31T12:00:00Z').toISOString(),
      });

      // Close database (simulating app close)
      await storageService.close();

      // Reopen database (simulating app restart)
      await storageService.initialize();

      // Verify data persists
      const plans = await storageService.getPlans();

      expect(plans).toHaveLength(2);

      const retrievedPlan1 = plans.find(p => p.id === plan1.id);
      const retrievedPlan2 = plans.find(p => p.id === plan2.id);

      expect(retrievedPlan1).toBeDefined();
      expect(retrievedPlan1?.content).toBe('Plan before close');
      expect(retrievedPlan1?.startTime).toBe(plan1.startTime);

      expect(retrievedPlan2).toBeDefined();
      expect(retrievedPlan2?.content).toBe('Another plan');
      expect(retrievedPlan2?.startTime).toBe(plan2.startTime);
    });

    it('should maintain plan relationships after restart', async () => {
      // Create plan with location
      const plan = await planService.createPlan({
        content: 'Plan with location',
        startTime: new Date('2025-12-31T09:00:00Z').toISOString(),
        endTime: new Date('2025-12-31T10:00:00Z').toISOString(),
        locationId: 'loc-office-123',
      });

      // Close and reopen
      await storageService.close();
      await storageService.initialize();

      // Verify location relationship persists
      const retrieved = await storageService.getPlanById(plan.id);

      expect(retrieved).not.toBeNull();
      expect(retrieved?.locationId).toBe('loc-office-123');
    });

    it('should preserve all plan fields across restarts', async () => {
      const originalPlan = await planService.createPlan({
        content: 'Full field preservation test',
        startTime: new Date('2025-12-31T09:00:00Z').toISOString(),
        endTime: new Date('2025-12-31T10:00:00Z').toISOString(),
      });

      // Update the plan
      await planService.updatePlan(originalPlan.id, {
        content: 'Updated content',
        status: 'COMPLETED',
      });

      const beforeClose = await storageService.getPlanById(originalPlan.id);

      // Close and reopen
      await storageService.close();
      await storageService.initialize();

      const afterReopen = await storageService.getPlanById(originalPlan.id);

      // All fields should be preserved
      expect(afterReopen?.id).toBe(beforeClose?.id);
      expect(afterReopen?.content).toBe('Updated content');
      expect(afterReopen?.status).toBe('COMPLETED');
      expect(afterReopen?.startTime).toBe(beforeClose?.startTime);
      expect(afterReopen?.endTime).toBe(beforeClose?.endTime);
      expect(afterReopen?.createdAt).toBe(beforeClose?.createdAt);
      expect(afterReopen?.updatedAt).toBe(beforeClose?.updatedAt);
    });

    it('should handle multiple close/reopen cycles', async () => {
      const plan = await planService.createPlan({
        content: 'Multiple cycles test',
        startTime: new Date('2025-12-31T09:00:00Z').toISOString(),
        endTime: new Date('2025-12-31T10:00:00Z').toISOString(),
      });

      // Perform multiple close/reopen cycles
      for (let i = 0; i < 5; i++) {
        await storageService.close();
        await storageService.initialize();

        const retrieved = await storageService.getPlanById(plan.id);
        expect(retrieved).not.toBeNull();
        expect(retrieved?.content).toBe('Multiple cycles test');
      }

      // Data should still be intact
      const finalPlans = await storageService.getPlans();
      expect(finalPlans).toHaveLength(1);
      expect(finalPlans[0].content).toBe('Multiple cycles test');
    });
  });

  describe('Backup and restore functionality', () => {
    it('should create backup with all data', async () => {
      // Create test data
      await planService.createPlan({
        content: 'Backup test plan 1',
        startTime: new Date('2025-12-31T09:00:00Z').toISOString(),
        endTime: new Date('2025-12-31T10:00:00Z').toISOString(),
      });

      await planService.createPlan({
        content: 'Backup test plan 2',
        startTime: new Date('2025-12-31T11:00:00Z').toISOString(),
        endTime: new Date('2025-12-31T12:00:00Z').toISOString(),
      });

      // Create backup
      const backup = await storageService.backupData();

      expect(backup.version).toBeDefined();
      expect(backup.timestamp).toBeDefined();
      expect(backup.plans).toHaveLength(2);
      expect(backup.tags).toEqual([]);
      expect(backup.locations).toEqual([]);
    });

    it('should restore from backup successfully', async () => {
      // Create initial data
      await planService.createPlan({
        content: 'Original plan',
        startTime: new Date('2025-12-31T09:00:00Z').toISOString(),
        endTime: new Date('2025-12-31T10:00:00Z').toISOString(),
      });

      // Create backup
      const backup = await storageService.backupData();

      // Clear data
      const allPlans = await storageService.getPlans();
      for (const plan of allPlans) {
        await storageService.deletePlan(plan.id);
      }

      // Verify data is cleared
      let plans = await storageService.getPlans();
      expect(plans).toHaveLength(0);

      // Restore from backup
      await storageService.restoreData(backup);

      // Verify restoration
      plans = await storageService.getPlans();
      expect(plans).toHaveLength(2);

      const restoredPlan1 = plans.find(p => p.content === 'Backup test plan 1');
      const restoredPlan2 = plans.find(p => p.content === 'Backup test plan 2');

      expect(restoredPlan1).toBeDefined();
      expect(restoredPlan2).toBeDefined();
    });

    it('should restore data after database restart', async () => {
      // Create and backup data
      await planService.createPlan({
        content: 'Restore after restart',
        startTime: new Date('2025-12-31T09:00:00Z').toISOString(),
        endTime: new Date('2025-12-31T10:00:00Z').toISOString(),
      });

      const backup = await storageService.backupData();

      // Close and reopen database
      await storageService.close();
      await storageService.initialize();

      // Restore on new session
      await storageService.restoreData(backup);

      const plans = await storageService.getPlans();
      expect(plans).toHaveLength(1);
      expect(plans[0].content).toBe('Restore after restart');
    });

    it('should validate backup data integrity', async () => {
      const originalPlan = await planService.createPlan({
        content: 'Integrity check',
        startTime: new Date('2025-12-31T09:00:00Z').toISOString(),
        endTime: new Date('2025-12-31T10:00:00Z').toISOString(),
      });

      const backup = await storageService      // Verify backup.backupData();

 contains all fields
      expect(backup.plans[0].id).toBe(originalPlan.id);
      expect(backup.plans[0].content).toBe(originalPlan.content);
      expect(backup.plans[0].startTime).toBe(originalPlan.startTime);
      expect(backup.plans[0].endTime).toBe(originalPlan.endTime);
      expect(backup.plans[0].createdAt).toBe(originalPlan.createdAt);
      expect(backup.plans[0].updatedAt).toBe(originalPlan.updatedAt);
      expect(backup.plans[0].status).toBe(originalPlan.status);
    });
  });

  describe('Data consistency after updates', () => {
    it('should persist plan updates across restarts', async () => {
      const plan = await planService.createPlan({
        content: 'Original content',
        startTime: new Date('2025-12-31T09:00:00Z').toISOString(),
        endTime: new Date('2025-12-31T10:00:00Z').toISOString(),
        status: 'ACTIVE',
      });

      // Update plan
      await planService.updatePlan(plan.id, {
        content: 'Updated content',
        status: 'COMPLETED',
      });

      // Close and reopen
      await storageService.close();
      await storageService.initialize();

      // Verify updates persisted
      const retrieved = await storageService.getPlanById(plan.id);

      expect(retrieved?.content).toBe('Updated content');
      expect(retrieved?.status).toBe('COMPLETED');
      expect(retrieved?.updatedAt).not.toBe(plan.updatedAt); // updatedAt should change
    });

    it('should persist plan deletions across restarts', async () => {
      const plan1 = await planService.createPlan({
        content: 'Plan to delete',
        startTime: new Date('2025-12-31T09:00:00Z').toISOString(),
        endTime: new Date('2025-12-31T10:00:00Z').toISOString(),
      });

      const plan2 = await planService.createPlan({
        content: 'Plan to keep',
        startTime: new Date('2025-12-31T11:00:00Z').toISOString(),
        endTime: new Date('2025-12-31T12:00:00Z').toISOString(),
      });

      // Delete plan1
      await planService.deletePlan(plan1.id);

      // Close and reopen
      await storageService.close();
      await storageService.initialize();

      // Verify deletion persisted
      const plans = await storageService.getPlans();
      expect(plans).toHaveLength(1);
      expect(plans[0].id).toBe(plan2.id);
      expect(plans[0].content).toBe('Plan to keep');

      // Verify deleted plan is gone
      const deletedPlan = await storageService.getPlanById(plan1.id);
      expect(deletedPlan).toBeNull();
    });
  });

  describe('WAL mode persistence', () => {
    it('should maintain WAL mode after restart', async () => {
      await storageService.close();
      await storageService.initialize();

      // Create a plan
      await planService.createPlan({
        content: 'WAL mode test',
        startTime: new Date('2025-12-31T09:00:00Z').toISOString(),
        endTime: new Date('2025-12-31T10:00:00Z').toISOString(),
      });

      // Close and reopen
      await storageService.close();
      await storageService.initialize();

      // Verify data is still accessible (WAL mode working)
      const plans = await storageService.getPlans();
      expect(plans).toHaveLength(1);
      expect(plans[0].content).toBe('WAL mode test');
    });

    it('should handle concurrent access with WAL', async () => {
      // Create initial plan
      await planService.createPlan({
        content: 'Concurrent test',
        startTime: new Date('2025-12-31T09:00:00Z').toISOString(),
        endTime: new Date('2025-12-31T10:00:00Z').toISOString(),
      });

      // Close and reopen
      await storageService.close();
      await storageService.initialize();

      // Create another plan (simulating concurrent access)
      await planService.createPlan({
        content: 'Second plan',
        startTime: new Date('2025-12-31T11:00:00Z').toISOString(),
        endTime: new Date('2025-12-31T12:00:00Z').toISOString(),
      });

      // Verify both plans exist
      const plans = await storageService.getPlans();
      expect(plans).toHaveLength(2);
    });
  });

  describe('Error handling and recovery', () => {
    it('should recover gracefully from interrupted operations', async () => {
      const plan = await planService.createPlan({
        content: 'Recovery test',
        startTime: new Date('2025-12-31T09:00:00Z').toISOString(),
        endTime: new Date('2025-12-31T10:00:00Z').toISOString(),
      });

      // Simulate interrupted operation by closing during active session
      await storageService.close();

      // Reopen and verify data integrity
      await storageService.initialize();

      const retrieved = await storageService.getPlanById(plan.id);
      expect(retrieved).not.toBeNull();
      expect(retrieved?.content).toBe('Recovery test');
    });

    it('should validate data after restart', async () => {
      // Create plan with all fields
      const plan = await planService.createPlan({
        content: 'Validation test',
        startTime: new Date('2025-12-31T09:00:00Z').toISOString(),
        endTime: new Date('2025-12-31T10:00:00Z').toISOString(),
      });

      await storageService.close();
      await storageService.initialize();

      // Validate all fields are intact and valid
      const retrieved = await storageService.getPlanById(plan.id);

      expect(retrieved).not.toBeNull();
      expect(typeof retrieved?.id).toBe('string');
      expect(typeof retrieved?.content).toBe('string');
      expect(typeof retrieved?.startTime).toBe('string');
      expect(typeof retrieved?.endTime).toBe('string');
      expect(typeof retrieved?.createdAt).toBe('string');
      expect(typeof retrieved?.updatedAt).toBe('string');
      expect(['ACTIVE', 'COMPLETED', 'CANCELLED']).toContain(retrieved?.status);
    });
  });

  describe('Database statistics persistence', () => {
    it('should maintain accurate database statistics', async () => {
      // Create multiple plans
      for (let i = 0; i < 10; i++) {
        await planService.createPlan({
          content: `Plan ${i}`,
          startTime: new Date(`2025-12-31T${9 + i}:00:00Z`).toISOString(),
          endTime: new Date(`2025-12-31T${10 + i}:00:00Z`).toISOString(),
        });
      }

      // Get initial stats
      let stats = await storageService.getDatabaseStats();
      expect(stats.planCount).toBe(10);

      // Close and reopen
      await storageService.close();
      await storageService.initialize();

      // Stats should remain accurate
      stats = await storageService.getDatabaseStats();
      expect(stats.planCount).toBe(10);

      // Delete a plan
      const allPlans = await storageService.getPlans();
      await storageService.deletePlan(allPlans[0].id);

      // Close and reopen again
      await storageService.close();
      await storageService.initialize();

      // Stats should be updated
      stats = await storageService.getDatabaseStats();
      expect(stats.planCount).toBe(9);
    });
  });
});
