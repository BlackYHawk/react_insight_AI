/**
 * Unit tests for StorageService
 * Note: These tests use mocks for SQLite operations
 */

import storageService from '../../../src/services/StorageService';
import { Plan, Tag, Location } from '../../../src/types';

// Mock SQLite module
jest.mock('react-native-sqlite-storage', () => ({
  openDatabase: jest.fn(),
}));

describe('StorageService', () => {
  let mockDb: any;

  beforeEach(() => {
    // Reset all mocks
    jest.clearAllMocks();

    // Create mock database
    mockDb = {
      executeSql: jest.fn().mockResolvedValue([{ rows: { length: 0, item: jest.fn() } }]),
      close: jest.fn().mockResolvedValue(undefined),
    };

    const SQLite = require('react-native-sqlite-storage');
    SQLite.openDatabase.mockResolvedValue(mockDb);
  });

  describe('initialize', () => {
    it('should initialize database successfully', async () => {
      await storageService.initialize();

      expect(SQLite.openDatabase).toHaveBeenCalledWith({
        name: 'TimeManager.db',
        location: 'default',
      });
      expect(mockDb.executeSql).toHaveBeenCalledWith('PRAGMA journal_mode = WAL;');
    });

    it('should create all required tables', async () => {
      await storageService.initialize();

      // Verify table creation calls
      const calls = mockDb.executeSql.mock.calls;
      const createTableCalls = calls.filter((call: any[]) =>
        call[0].includes('CREATE TABLE IF NOT EXISTS')
      );

      expect(createTableCalls).toHaveLength(4); // plans, tags, plan_tags, locations
    });

    it('should create indexes', async () => {
      await storageService.initialize();

      const calls = mockDb.executeSql.mock.calls;
      const indexCalls = calls.filter((call: any[]) => call[0].includes('CREATE INDEX'));

      expect(indexCalls).toHaveLength(3); // Three indexes
    });

    it('should throw error on initialization failure', async () => {
      const SQLite = require('react-native-sqlite-storage');
      SQLite.openDatabase.mockRejectedValue(new Error('DB Error'));

      await expect(storageService.initialize()).rejects.toThrow('DB Error');
    });
  });

  describe('insertPlan', () => {
    beforeEach(async () => {
      await storageService.initialize();
    });

    it('should insert a plan successfully', async () => {
      const plan: Plan = {
        id: 'plan-1',
        content: 'Test plan',
        startTime: '2025-01-01T10:00:00Z',
        endTime: '2025-01-01T11:00:00Z',
        createdAt: '2025-01-01T10:00:00Z',
        updatedAt: '2025-01-01T10:00:00Z',
        status: 'ACTIVE',
      };

      await storageService.insertPlan(plan);

      expect(mockDb.executeSql).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO plans'),
        expect.arrayContaining([
          'plan-1',
          'Test plan',
          '2025-01-01T10:00:00Z',
          '2025-01-01T11:00:00Z',
          '2025-01-01T10:00:00Z',
          '2025-01-01T10:00:00Z',
          null,
          'ACTIVE',
        ])
      );
    });

    it('should handle plan with location', async () => {
      const plan: Plan = {
        id: 'plan-2',
        content: 'Test plan with location',
        startTime: '2025-01-01T10:00:00Z',
        endTime: '2025-01-01T11:00:00Z',
        createdAt: '2025-01-01T10:00:00Z',
        updatedAt: '2025-01-01T10:00:00Z',
        locationId: 'loc-1',
        status: 'ACTIVE',
      };

      await storageService.insertPlan(plan);

      expect(mockDb.executeSql).toHaveBeenCalledWith(
        expect.any(String),
        expect.arrayContaining(['loc-1'])
      );
    });

    it('should throw error if database not initialized', async () => {
      const testService = require('../../../src/services/StorageService').default;
      // Create a new instance by clearing the singleton
      const newService = new (require('../../../src/services/StorageService').default.constructor)();

      const plan: Plan = {
        id: 'plan-1',
        content: 'Test',
        startTime: '2025-01-01T10:00:00Z',
        endTime: '2025-01-01T11:00:00Z',
        createdAt: '2025-01-01T10:00:00Z',
        updatedAt: '2025-01-01T10:00:00Z',
        status: 'ACTIVE',
      };

      await expect(newService.insertPlan(plan)).rejects.toThrow('Database not initialized');
    });
  });

  describe('getPlans', () => {
    beforeEach(async () => {
      await storageService.initialize();
    });

    it('should return empty array when no plans exist', async () => {
      const plans = await storageService.getPlans();
      expect(plans).toEqual([]);
    });

    it('should return all plans', async () => {
      // Mock database response
      const mockRow1 = {
        id: 'plan-1',
        content: 'Plan 1',
        startTime: '2025-01-01T10:00:00Z',
        endTime: '2025-01-01T11:00:00Z',
        createdAt: '2025-01-01T10:00:00Z',
        updatedAt: '2025-01-01T10:00:00Z',
        locationId: null,
        status: 'ACTIVE',
      };
      const mockRow2 = {
        id: 'plan-2',
        content: 'Plan 2',
        startTime: '2025-01-02T10:00:00Z',
        endTime: '2025-01-02T11:00:00Z',
        createdAt: '2025-01-02T10:00:00Z',
        updatedAt: '2025-01-02T10:00:00Z',
        locationId: 'loc-1',
        status: 'COMPLETED',
      };

      const mockResults = {
        rows: {
          length: 2,
          item: (index: number) => index === 0 ? mockRow1 : mockRow2,
        },
      };

      mockDb.executeSql.mockResolvedValue([mockResults]);

      const plans = await storageService.getPlans();

      expect(plans).toHaveLength(2);
      expect(plans[0].id).toBe('plan-1');
      expect(plans[1].id).toBe('plan-2');
      expect(plans[0].status).toBe('ACTIVE');
      expect(plans[1].status).toBe('COMPLETED');
    });

    it('should throw error if database not initialized', async () => {
      const newService = new (require('../../../src/services/StorageService').default.constructor)();

      await expect(newService.getPlans()).rejects.toThrow('Database not initialized');
    });
  });

  describe('getPlanById', () => {
    beforeEach(async () => {
      await storageService.initialize();
    });

    it('should return null when plan not found', async () => {
      const mockResults = {
        rows: { length: 0, item: jest.fn() },
      };
      mockDb.executeSql.mockResolvedValue([mockResults]);

      const plan = await storageService.getPlanById('non-existent-id');

      expect(plan).toBeNull();
    });

    it('should return plan when found', async () => {
      const mockRow = {
        id: 'plan-1',
        content: 'Test plan',
        startTime: '2025-01-01T10:00:00Z',
        endTime: '2025-01-01T11:00:00Z',
        createdAt: '2025-01-01T10:00:00Z',
        updatedAt: '2025-01-01T10:00:00Z',
        locationId: 'loc-1',
        status: 'ACTIVE',
      };

      const mockResults = {
        rows: {
          length: 1,
          item: () => mockRow,
        },
      };
      mockDb.executeSql.mockResolvedValue([mockResults]);

      const plan = await storageService.getPlanById('plan-1');

      expect(plan).not.toBeNull();
      expect(plan?.id).toBe('plan-1');
      expect(plan?.locationId).toBe('loc-1');
    });
  });

  describe('updatePlan', () => {
    beforeEach(async () => {
      await storageService.initialize();
    });

    it('should update plan with valid fields', async () => {
      const updates = {
        content: 'Updated content',
        status: 'COMPLETED' as const,
      };

      await storageService.updatePlan('plan-1', updates);

      expect(mockDb.executeSql).toHaveBeenCalledWith(
        expect.stringContaining('UPDATE plans'),
        expect.arrayContaining(['Updated content', 'COMPLETED', 'plan-1'])
      );
    });

    it('should not update id or createdAt fields', async () => {
      const updates = {
        id: 'new-id',
        createdAt: '2025-01-01T10:00:00Z',
        content: 'Updated',
      };

      await storageService.updatePlan('plan-1', updates);

      const sqlCall = mockDb.executeSql.mock.calls[0];
      expect(sqlCall[0]).not.toContain('id');
      expect(sqlCall[0]).not.toContain('createdAt');
      expect(sqlCall[0]).toContain('content');
    });

    it('should not execute query if no valid fields to update', async () => {
      const updates = {
        id: 'plan-1',
      };

      await storageService.updatePlan('plan-1', updates);

      // Should not call executeSql since no valid fields
      expect(mockDb.executeSql).toHaveBeenCalledTimes(1); // Only the initialization call
    });

    it('should handle undefined values', async () => {
      const updates = {
        content: 'Updated',
        locationId: undefined,
      };

      await storageService.updatePlan('plan-1', updates);

      expect(mockDb.executeSql).toHaveBeenCalledWith(
        expect.stringContaining('UPDATE plans'),
        expect.arrayContaining(['Updated', 'plan-1'])
      );
    });
  });

  describe('deletePlan', () => {
    beforeEach(async () => {
      await storageService.initialize();
    });

    it('should delete plan by id', async () => {
      await storageService.deletePlan('plan-1');

      expect(mockDb.executeSql).toHaveBeenCalledWith(
        'DELETE FROM plans WHERE id = ?',
        ['plan-1']
      );
    });
  });

  describe('close', () => {
    beforeEach(async () => {
      await storageService.initialize();
    });

    it('should close database connection', async () => {
      await storageService.close();

      expect(mockDb.close).toHaveBeenCalled();
    });

    it('should handle close when db is null', async () => {
      const newService = new (require('../../../src/services/StorageService').default.constructor)();

      await expect(newService.close()).resolves.not.toThrow();
    });
  });

  describe('backupData', () => {
    beforeEach(async () => {
      await storageService.initialize();
    });

    it('should create backup with all entities', async () => {
      const mockPlans = {
        rows: {
          length: 1,
          item: () => ({
            id: 'plan-1',
            content: 'Test',
            startTime: '2025-01-01T10:00:00Z',
            endTime: '2025-01-01T11:00:00Z',
            createdAt: '2025-01-01T10:00:00Z',
            updatedAt: '2025-01-01T10:00:00Z',
            locationId: null,
            status: 'ACTIVE',
          }),
        },
      };

      const mockTags = {
        rows: {
          length: 1,
          item: () => ({
            id: 'tag-1',
            name: 'Work',
            color: '#FF0000',
            createdAt: '2025-01-01T10:00:00Z',
          }),
        },
      };

      const mockLocations = {
        rows: {
          length: 1,
          item: () => ({
            id: 'loc-1',
            name: 'Office',
            latitude: 37.7749,
            longitude: -122.4194,
            address: '123 Main St',
            createdAt: '2025-01-01T10:00:00Z',
          }),
        },
      };

      mockDb.executeSql
        .mockResolvedValueOnce([mockPlans])
        .mockResolvedValueOnce([mockTags])
        .mockResolvedValueOnce([mockLocations]);

      const backup = await storageService.backupData();

      expect(backup.version).toBe('1.0.0');
      expect(backup.timestamp).toBeDefined();
      expect(backup.plans).toHaveLength(1);
      expect(backup.tags).toHaveLength(1);
      expect(backup.locations).toHaveLength(1);
      expect(backup.plans[0].id).toBe('plan-1');
      expect(backup.tags[0].name).toBe('Work');
      expect(backup.locations[0].name).toBe('Office');
    });

    it('should handle empty database', async () => {
      const backup = await storageService.backupData();

      expect(backup.plans).toHaveLength(0);
      expect(backup.tags).toHaveLength(0);
      expect(backup.locations).toHaveLength(0);
    });
  });

  describe('restoreData', () => {
    beforeEach(async () => {
      await storageService.initialize();
    });

    it('should restore all data from backup', async () => {
      const backupData = {
        version: '1.0.0',
        timestamp: '2025-01-01T10:00:00Z',
        plans: [
          {
            id: 'plan-1',
            content: 'Test plan',
            startTime: '2025-01-01T10:00:00Z',
            endTime: '2025-01-01T11:00:00Z',
            createdAt: '2025-01-01T10:00:00Z',
            updatedAt: '2025-01-01T10:00:00Z',
            status: 'ACTIVE' as const,
          },
        ],
        tags: [
          {
            id: 'tag-1',
            name: 'Work',
            color: '#FF0000',
            createdAt: '2025-01-01T10:00:00Z',
          },
        ],
        locations: [
          {
            id: 'loc-1',
            name: 'Office',
            latitude: 37.7749,
            longitude: -122.4194,
            address: '123 Main St',
            createdAt: '2025-01-01T10:00:00Z',
          },
        ],
      };

      await storageService.restoreData(backupData);

      // Verify transaction began
      expect(mockDb.executeSql).toHaveBeenCalledWith('BEGIN TRANSACTION');

      // Verify data was cleared
      expect(mockDb.executeSql).toHaveBeenCalledWith('DELETE FROM plan_tags');
      expect(mockDb.executeSql).toHaveBeenCalledWith('DELETE FROM plans');
      expect(mockDb.executeSql).toHaveBeenCalledWith('DELETE FROM tags');
      expect(mockDb.executeSql).toHaveBeenCalledWith('DELETE FROM locations');

      // Verify transaction committed
      expect(mockDb.executeSql).toHaveBeenCalledWith('COMMIT');
    });

    it('should rollback transaction on error', async () => {
      const backupData = {
        version: '1.0.0',
        timestamp: '2025-01-01T10:00:00Z',
        plans: [],
        tags: [],
        locations: [],
      };

      // Make one of the insert operations fail
      mockDb.executeSql
        .mockResolvedValueOnce([]) // BEGIN TRANSACTION
        .mockRejectedValueOnce(new Error('Insert failed'));

      await expect(storageService.restoreData(backupData)).rejects.toThrow();

      // Verify rollback was called
      expect(mockDb.executeSql).toHaveBeenCalledWith('ROLLBACK');
    });

    it('should throw error for invalid backup data', async () => {
      await expect(storageService.restoreData(null)).rejects.toThrow('Invalid backup data format');
      await expect(storageService.restoreData({})).rejects.toThrow('Invalid backup data format');
    });
  });

  describe('exportBackupToFile', () => {
    beforeEach(async () => {
      await storageService.initialize();
    });

    it('should export backup to file', async () => {
      await storageService.exportBackupToFile('/path/to/backup.json');

      // Just verify it doesn't throw - in real implementation would write to file
      expect(mockDb.executeSql).toHaveBeenCalled();
    });
  });

  describe('importBackupFromFile', () => {
    beforeEach(async () => {
      await storageService.initialize();
    });

    it('should throw error for not implemented file import', async () => {
      await expect(
        storageService.importBackupFromFile('/path/to/backup.json')
      ).rejects.toThrow('File import not yet implemented');
    });
  });

  describe('getDatabaseStats', () => {
    beforeEach(async () => {
      await storageService.initialize();
    });

    it('should return database statistics', async () => {
      const mockCountResult = {
        rows: {
          item: () => ({ count: 10 }),
        },
      };

      mockDb.executeSql
        .mockResolvedValueOnce([mockCountResult])
        .mockResolvedValueOnce([mockCountResult])
        .mockResolvedValueOnce([mockCountResult]);

      const stats = await storageService.getDatabaseStats();

      expect(stats.planCount).toBe(10);
      expect(stats.tagCount).toBe(10);
      expect(stats.locationCount).toBe(10);
      expect(stats.databaseSize).toBe('Unknown');
    });

    it('should handle zero counts', async () => {
      const mockCountResult = {
        rows: {
          item: () => ({ count: 0 }),
        },
      };

      mockDb.executeSql
        .mockResolvedValueOnce([mockCountResult])
        .mockResolvedValueOnce([mockCountResult])
        .mockResolvedValueOnce([mockCountResult]);

      const stats = await storageService.getDatabaseStats();

      expect(stats.planCount).toBe(0);
      expect(stats.tagCount).toBe(0);
      expect(stats.locationCount).toBe(0);
    });
  });
});
