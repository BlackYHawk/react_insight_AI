/**
 * Integration tests for offline plan creation
 * Tests that plan creation works fully offline without network connectivity
 */

import storageService from '../../../src/services/StorageService';
import planService from '../../../src/services/PlanService';

describe('Offline Plan Creation', () => {
  beforeEach(async () => {
    // Initialize storage service before each test
    await storageService.initialize();
  });

  afterEach(async () => {
    // Clean up after each test
    const plans = await storageService.getPlans();
    for (const plan of plans) {
      await storageService.deletePlan(plan.id);
    }
    await storageService.close();
  });

  describe('Text-based plan creation offline', () => {
    it('should create a plan completely offline', async () => {
      const planData = {
        content: 'Complete project documentation',
        startTime: new Date('2025-12-31T09:00:00Z').toISOString(),
        endTime: new Date('2025-12-31T11:00:00Z').toISOString(),
      };

      const plan = await planService.createPlan(planData);

      expect(plan.id).toBeDefined();
      expect(plan.content).toBe(planData.content);
      expect(plan.startTime).toBe(planData.startTime);
      expect(plan.endTime).toBe(planData.endTime);
      expect(plan.status).toBe('ACTIVE');
      expect(plan.createdAt).toBeDefined();
      expect(plan.updatedAt).toBeDefined();
    });

    it('should persist plan to SQLite database offline', async () => {
      const planData = {
        content: 'Review pull requests',
        startTime: new Date('2025-12-31T14:00:00Z').toISOString(),
        endTime: new Date('2025-12-31T15:00:00Z').toISOString(),
      };

      const createdPlan = await planService.createPlan(planData);

      // Retrieve the plan directly from storage
      const storedPlan = await storageService.getPlanById(createdPlan.id);

      expect(storedPlan).not.toBeNull();
      expect(storedPlan?.id).toBe(createdPlan.id);
      expect(storedPlan?.content).toBe(planData.content);
      expect(storedPlan?.startTime).toBe(planData.startTime);
      expect(storedPlan?.endTime).toBe(planData.endTime);
    });

    it('should create multiple plans offline', async () => {
      const plans = [
        {
          content: 'Morning meeting',
          startTime: new Date('2025-12-31T08:00:00Z').toISOString(),
          endTime: new Date('2025-12-31T08:30:00Z').toISOString(),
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

      const createdPlans = [];
      for (const planData of plans) {
        const plan = await planService.createPlan(planData);
        createdPlans.push(plan);
      }

      expect(createdPlans).toHaveLength(3);

      // Verify all plans are stored
      const allPlans = await storageService.getPlans();
      expect(allPlans).toHaveLength(3);
    });

    it('should create plan with tags offline', async () => {
      const planData = {
        content: 'Work on feature branch',
        startTime: new Date('2025-12-31T09:00:00Z').toISOString(),
        endTime: new Date('2025-12-31T12:00:00Z').toISOString(),
        tagIds: ['tag-work', 'tag-feature'],
      };

      const plan = await planService.createPlan(planData);

      expect(plan.id).toBeDefined();
      expect(plan.content).toBe(planData.content);
    });

    it('should create plan with location offline', async () => {
      const planData = {
        content: 'Client meeting at office',
        startTime: new Date('2025-12-31T15:00:00Z').toISOString(),
        endTime: new Date('2025-12-31T16:00:00Z').toISOString(),
        locationId: 'loc-office-123',
      };

      const plan = await planService.createPlan(planData);

      expect(plan.id).toBeDefined();
      expect(plan.locationId).toBe(planData.locationId);
    });

    it('should validate plan data offline', async () => {
      // Test missing content
      await expect(
        planService.createPlan({
          content: '',
          startTime: new Date('2025-12-31T09:00:00Z').toISOString(),
          endTime: new Date('2025-12-31T11:00:00Z').toISOString(),
        })
      ).rejects.toThrow();

      // Test missing start time
      await expect(
        planService.createPlan({
          content: 'Test plan',
          startTime: '',
          endTime: new Date('2025-12-31T11:00:00Z').toISOString(),
        })
      ).rejects.toThrow();

      // Test end time before start time
      await expect(
        planService.createPlan({
          content: 'Test plan',
          startTime: new Date('2025-12-31T11:00:00Z').toISOString(),
          endTime: new Date('2025-12-31T09:00:00Z').toISOString(),
        })
      ).rejects.toThrow();
    });

    it('should handle concurrent plan creation offline', async () => {
      const promises = [];
      for (let i = 0; i < 10; i++) {
        promises.push(
          planService.createPlan({
            content: `Concurrent plan ${i}`,
            startTime: new Date(`2025-12-31T${9 + i}:00:00Z`).toISOString(),
            endTime: new Date(`2025-12-31T${10 + i}:00:00Z`).toISOString(),
          })
        );
      }

      const createdPlans = await Promise.all(promises);

      expect(createdPlans).toHaveLength(10);
      const allPlans = await storageService.getPlans();
      expect(allPlans).toHaveLength(10);
    });
  });

  describe('Voice-based plan creation offline', () => {
    // Note: Voice functionality would be tested with mocked VoiceService
    // These tests verify the integration between voice input and storage

    it('should process voice-transcribed plan offline', async () => {
      // Simulate voice transcription result
      const transcriptionResult = {
        text: '明天上午十点开会讨论项目进度',
        confidence: 0.95,
      };

      // In a real implementation, VoiceService would parse this
      // For offline testing, we verify the plan gets created
      const planData = {
        content: transcriptionResult.text,
        startTime: new Date('2026-01-01T10:00:00Z').toISOString(),
        endTime: new Date('2026-01-01T11:00:00Z').toISOString(),
      };

      const plan = await planService.createPlan(planData);

      expect(plan.id).toBeDefined();
      expect(plan.content).toBe(transcriptionResult.text);
    });

    it('should create plan from voice with extracted attributes offline', async () => {
      // Simulate parsed voice input with extracted time and tags
      const parsedInput = {
        content: 'Work on quarterly report',
        startTime: new Date('2025-12-31T14:00:00Z').toISOString(),
        endTime: new Date('2025-12-31T16:00:00Z').toISOString(),
        tags: ['work', 'urgent'],
      };

      const plan = await planService.createPlan({
        content: parsedInput.content,
        startTime: parsedInput.startTime,
        endTime: parsedInput.endTime,
      });

      expect(plan.id).toBeDefined();
      expect(plan.content).toBe(parsedInput.content);
    });

    it('should handle voice transcription errors gracefully offline', async () => {
      // Simulate low confidence transcription
      const lowConfidenceResult = {
        text: '',
        confidence: 0.3, // Below threshold
      };

      // Should not create a plan with empty/low-quality transcription
      await expect(
        planService.createPlan({
          content: lowConfidenceResult.text,
          startTime: new Date('2025-12-31T09:00:00Z').toISOString(),
          endTime: new Date('2025-12-31T10:00:00Z').toISOString(),
        })
      ).rejects.toThrow();
    });
  });

  describe('Offline data integrity', () => {
    it('should maintain plan data integrity after creation', async () => {
      const planData = {
        content: 'Verify data integrity test',
        startTime: new Date('2025-12-31T09:00:00Z').toISOString(),
        endTime: new Date('2025-12-31T10:00:00Z').toISOString(),
      };

      const plan = await planService.createPlan(planData);

      // Retrieve and verify
      const retrieved = await storageService.getPlanById(plan.id);
      expect(retrieved?.id).toBe(plan.id);
      expect(retrieved?.content).toBe(planData.content);
      expect(retrieved?.startTime).toBe(planData.startTime);
      expect(retrieved?.endTime).toBe(planData.endTime);
      expect(retrieved?.createdAt).toBe(plan.createdAt);
      expect(retrieved?.updatedAt).toBe(plan.updatedAt);
    });

    it('should set correct timestamps on offline creation', async () => {
      const beforeCreation = new Date();

      const plan = await planService.createPlan({
        content: 'Test timestamps',
        startTime: new Date('2025-12-31T09:00:00Z').toISOString(),
        endTime: new Date('2025-12-31T10:00:00Z').toISOString(),
      });

      const afterCreation = new Date();

      const createdAtTime = new Date(plan.createdAt);
      const updatedAtTime = new Date(plan.updatedAt);

      expect(createdAtTime.getTime()).toBeGreaterThanOrEqual(beforeCreation.getTime());
      expect(createdAtTime.getTime()).toBeLessThanOrEqual(afterCreation.getTime());
      expect(updatedAtTime.getTime()).toBeGreaterThanOrEqual(beforeCreation.getTime());
      expect(updatedAtTime.getTime()).toBeLessThanOrEqual(afterCreation.getTime());
      expect(plan.createdAt).toBe(plan.updatedAt); // Should be same on creation
    });

    it('should create plan with default status ACTIVE offline', async () => {
      const plan = await planService.createPlan({
        content: 'Test default status',
        startTime: new Date('2025-12-31T09:00:00Z').toISOString(),
        endTime: new Date('2025-12-31T10:00:00Z').toISOString(),
      });

      expect(plan.status).toBe('ACTIVE');

      // Verify in database
      const stored = await storageService.getPlanById(plan.id);
      expect(stored?.status).toBe('ACTIVE');
    });
  });

  describe('Offline storage constraints', () => {
    it('should handle database connection errors gracefully', async () => {
      // Close database before attempting to create plan
      await storageService.close();

      await expect(
        planService.createPlan({
          content: 'Test',
          startTime: new Date('2025-12-31T09:00:00Z').toISOString(),
          endTime: new Date('2025-12-31T10:00:00Z').toISOString(),
        })
      ).rejects.toThrow();
    });

    it('should validate SQLite constraints offline', async () => {
      const planData = {
        content: 'Test constraint validation',
        startTime: new Date('2025-12-31T09:00:00Z').toISOString(),
        endTime: new Date('2025-12-31T10:00:00Z').toISOString(),
      };

      const plan = await planService.createPlan(planData);

      // Try to create plan with same ID (should fail)
      await expect(
        storageService.insertPlan({
          ...plan,
          content: 'Duplicate ID',
        })
      ).rejects.toThrow();
    });
  });
});
