/**
 * Storage Service - SQLite database operations
 *
 * Using react-native-sqlite-storage (legacy library)
 * NOTE: This library has known issues with promise handling
 */

import SQLite from 'react-native-sqlite-storage';
import { Plan, Tag, Location } from '../types';

// Enable SQLite promise support
SQLite.enablePromise(true);

class StorageService {
  private db: SQLite.SQLiteDatabase | null = null;

  /**
   * Initialize the SQLite database
   */
  async initialize(): Promise<void> {
    try {
      console.log('Opening SQLite database...');
      this.db = await SQLite.openDatabase({
        name: 'TimeManager.db',
        location: 'default',
      });
      console.log('Database opened successfully:', this.db);

      // Test the database with a simple query
      console.log('Testing database with simple query...');
      const testResult = await this.db.executeSql('SELECT 1 as test');
      console.log('Test query result:', testResult);
      console.log('Test query successful!');

      // Enable WAL mode for better concurrency
      console.log('Setting WAL mode...');
      await this.db.executeSql('PRAGMA journal_mode = WAL;');
      console.log('WAL mode enabled');

      // Create tables
      console.log('Creating tables...');
      await this.createTables();
      console.log('Tables created successfully');

      console.log('Database initialized successfully');
    } catch (error) {
      console.error('Failed to initialize database:', error);
      console.error('Error details:', error);
      throw error;
    }
  }

  /**
   * Create database tables
   */
  private async createTables(): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    // Plans table
    await this.db.executeSql(`
      CREATE TABLE IF NOT EXISTS plans (
        id TEXT PRIMARY KEY,
        content TEXT NOT NULL,
        startTime TEXT NOT NULL,
        endTime TEXT NOT NULL,
        createdAt TEXT NOT NULL,
        updatedAt TEXT NOT NULL,
        locationId TEXT,
        status TEXT NOT NULL DEFAULT 'ACTIVE'
      );
    `);

    // Tags table
    await this.db.executeSql(`
      CREATE TABLE IF NOT EXISTS tags (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL UNIQUE,
        color TEXT NOT NULL,
        createdAt TEXT NOT NULL
      );
    `);

    // PlanTags junction table
    await this.db.executeSql(`
      CREATE TABLE IF NOT EXISTS plan_tags (
        id TEXT PRIMARY KEY,
        planId TEXT NOT NULL,
        tagId TEXT NOT NULL,
        createdAt TEXT NOT NULL,
        FOREIGN KEY (planId) REFERENCES plans(id),
        FOREIGN KEY (tagId) REFERENCES tags(id),
        UNIQUE(planId, tagId)
      );
    `);

    // Locations table
    await this.db.executeSql(`
      CREATE TABLE IF NOT EXISTS locations (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        latitude REAL NOT NULL,
        longitude REAL NOT NULL,
        address TEXT,
        createdAt TEXT NOT NULL
      );
    `);

    // Create indexes
    await this.db.executeSql('CREATE INDEX IF NOT EXISTS idx_plans_start_time ON plans(startTime)');
    await this.db.executeSql('CREATE INDEX IF NOT EXISTS idx_plans_created_at ON plans(createdAt)');
    await this.db.executeSql('CREATE INDEX IF NOT EXISTS idx_plans_status ON plans(status)');
  }

  /**
   * Insert a new plan
   */
  async insertPlan(plan: Plan): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    await this.db.executeSql(
      `INSERT INTO plans (id, content, startTime, endTime, createdAt, updatedAt, locationId, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [plan.id, plan.content, plan.startTime, plan.endTime, plan.createdAt, plan.updatedAt, plan.locationId || null, plan.status]
    );
  }

  /**
   * Get all plans
   */
  async getPlans(): Promise<Plan[]> {
    console.log('getPlans called, db state:', this.db);

    if (!this.db) {
      console.error('Database not initialized in getPlans');
      console.error('Available methods on db:', this.db ? Object.keys(this.db) : 'db is null/undefined');
      throw new Error('Database not initialized. Call initialize() first.');
    }

    try {
      console.log('About to execute SQL query...');
      const result = await this.db.executeSql('SELECT * FROM plans ORDER BY startTime DESC');
      console.log('Raw SQL result:', result);
      console.log('Result type:', typeof result);
      console.log('Is Array:', Array.isArray(result));

      // Handle null/undefined result - return empty array instead of throwing
      if (result === undefined || result === null) {
        console.warn('executeSql returned null/undefined, returning empty array');
        return [];
      }

      // Check if result is an array
      if (!Array.isArray(result)) {
        console.error('executeSql did not return an array, got:', typeof result, result);
        console.warn('Returning empty array as fallback');
        return [];
      }

      const [results] = result;
      console.log('Results object:', results);
      console.log('Results.rows:', results?.rows);
      console.log('Results.rows.length:', results?.rows?.length);

      // If results is also null/undefined, return empty array
      if (!results) {
        console.warn('Results array is null/undefined, returning empty array');
        return [];
      }

      const plans: Plan[] = [];

      for (let i = 0; i < results.rows.length; i++) {
        const row = results.rows.item(i);
        plans.push({
          id: row.id,
          content: row.content,
          startTime: row.startTime,
          endTime: row.endTime,
          createdAt: row.createdAt,
          updatedAt: row.updatedAt,
          locationId: row.locationId,
          status: row.status,
        });
      }

      // Get all locations
      const locations = await this.getLocations();

      // Populate plans with tags and locations
      const plansWithDetails = await Promise.all(
        plans.map(async (plan) => {
          // Get tags for this plan
          const [tagResults] = await this.db!.executeSql(
            `SELECT t.* FROM tags t
             INNER JOIN plan_tags pt ON t.id = pt.tagId
             WHERE pt.planId = ?`,
            [plan.id]
          );

          const tags: Tag[] = [];
          for (let j = 0; j < tagResults.rows.length; j++) {
            const tagRow = tagResults.rows.item(j);
            tags.push({
              id: tagRow.id,
              name: tagRow.name,
              color: tagRow.color,
              createdAt: tagRow.createdAt,
            });
          }

          // Get location details
          const location = plan.locationId
            ? locations.find(loc => loc.id === plan.locationId)
            : null;

          return {
            ...plan,
            tags,
            location: location || undefined,
          };
        })
      );

      console.log(`Retrieved ${plansWithDetails.length} plans from database`);
      return plansWithDetails;
    } catch (error) {
      console.error('Error executing SQL:', error);
      console.error('Error stack:', error.stack);
      console.warn('Returning empty array due to error');
      return [];
    }
  }

  /**
   * Get a plan by ID
   */
  async getPlanById(id: string): Promise<Plan | null> {
    if (!this.db) throw new Error('Database not initialized');

    const [results] = await this.db.executeSql('SELECT * FROM plans WHERE id = ?', [id]);

    if (results.rows.length === 0) {
      return null;
    }

    const row = results.rows.item(0);
    return {
      id: row.id,
      content: row.content,
      startTime: row.startTime,
      endTime: row.endTime,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
      locationId: row.locationId,
      status: row.status,
    };
  }

  /**
   * Update a plan
   */
  async updatePlan(id: string, updates: Partial<Plan>): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    const fields: string[] = [];
    const values: any[] = [];

    Object.entries(updates).forEach(([key, value]) => {
      if (key !== 'id' && key !== 'createdAt' && value !== undefined) {
        fields.push(`${key} = ?`);
        values.push(value);
      }
    });

    if (fields.length === 0) {
      return;
    }

    values.push(id);

    await this.db.executeSql(
      `UPDATE plans SET ${fields.join(', ')} WHERE id = ?`,
      values
    );
  }

  /**
   * Delete a plan
   */
  async deletePlan(id: string): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    await this.db.executeSql('DELETE FROM plans WHERE id = ?', [id]);
  }

  /**
   * Insert a new tag
   */
  async insertTag(tag: Tag): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    await this.db.executeSql(
      `INSERT INTO tags (id, name, color, createdAt)
       VALUES (?, ?, ?, ?)`,
      [tag.id, tag.name, tag.color, tag.createdAt]
    );
  }

  /**
   * Get all tags
   */
  async getTags(): Promise<Tag[]> {
    if (!this.db) throw new Error('Database not initialized');

    const [results] = await this.db.executeSql('SELECT * FROM tags ORDER BY name ASC');
    const tags: Tag[] = [];

    for (let i = 0; i < results.rows.length; i++) {
      const row = results.rows.item(i);
      tags.push({
        id: row.id,
        name: row.name,
        color: row.color,
        createdAt: row.createdAt,
      });
    }

    return tags;
  }

  /**
   * Insert a new location
   */
  async insertLocation(location: Location): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    await this.db.executeSql(
      `INSERT INTO locations (id, name, latitude, longitude, address, createdAt)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [location.id, location.name, location.latitude, location.longitude, location.address || null, location.createdAt]
    );
  }

  /**
   * Get all locations
   */
  async getLocations(): Promise<Location[]> {
    if (!this.db) throw new Error('Database not initialized');

    const [results] = await this.db.executeSql('SELECT * FROM locations ORDER BY name ASC');
    const locations: Location[] = [];

    for (let i = 0; i < results.rows.length; i++) {
      const row = results.rows.item(i);
      locations.push({
        id: row.id,
        name: row.name,
        latitude: row.latitude,
        longitude: row.longitude,
        address: row.address,
        createdAt: row.createdAt,
      });
    }

    return locations;
  }

  /**
   * Close database connection
   */
  async close(): Promise<void> {
    if (this.db) {
      await this.db.close();
      this.db = null;
    }
  }

  /**
   * Backup all data to JSON format
   * @returns Backup data object with all plans, tags, and locations
   */
  async backupData(): Promise<{
    version: string;
    timestamp: string;
    plans: Plan[];
    tags: Tag[];
    locations: Location[];
  }> {
    if (!this.db) throw new Error('Database not initialized');

    const backup = {
      version: '1.0.0',
      timestamp: new Date().toISOString(),
      plans: [] as Plan[],
      tags: [] as Tag[],
      locations: [] as Location[],
    };

    // Backup plans
    const [planResults] = await this.db.executeSql('SELECT * FROM plans');
    for (let i = 0; i < planResults.rows.length; i++) {
      const row = planResults.rows.item(i);
      backup.plans.push({
        id: row.id,
        content: row.content,
        startTime: row.startTime,
        endTime: row.endTime,
        createdAt: row.createdAt,
        updatedAt: row.updatedAt,
        locationId: row.locationId,
        status: row.status,
      });
    }

    // Backup tags
    const [tagResults] = await this.db.executeSql('SELECT * FROM tags');
    for (let i = 0; i < tagResults.rows.length; i++) {
      const row = tagResults.rows.item(i);
      backup.tags.push({
        id: row.id,
        name: row.name,
        color: row.color,
        createdAt: row.createdAt,
      });
    }

    // Backup locations
    const [locationResults] = await this.db.executeSql('SELECT * FROM locations');
    for (let i = 0; i < locationResults.rows.length; i++) {
      const row = locationResults.rows.item(i);
      backup.locations.push({
        id: row.id,
        name: row.name,
        latitude: row.latitude,
        longitude: row.longitude,
        address: row.address,
        createdAt: row.createdAt,
      });
    }

    console.log(`Backup created: ${backup.plans.length} plans, ${backup.tags.length} tags, ${backup.locations.length} locations`);
    return backup;
  }

  /**
   * Restore data from backup
   * @param backupData Backup data object
   * @returns Promise that resolves when restore is complete
   */
  async restoreData(backupData: {
    version: string;
    timestamp: string;
    plans: Plan[];
    tags: Tag[];
    locations: Location[];
  }): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    if (!backupData || !backupData.plans || !backupData.tags || !backupData.locations) {
      throw new Error('Invalid backup data format');
    }

    try {
      // Begin transaction
      await this.db.executeSql('BEGIN TRANSACTION');

      // Clear existing data
      await this.db.executeSql('DELETE FROM plan_tags');
      await this.db.executeSql('DELETE FROM plans');
      await this.db.executeSql('DELETE FROM tags');
      await this.db.executeSql('DELETE FROM locations');

      // Restore locations first (no dependencies)
      for (const location of backupData.locations) {
        await this.db.executeSql(
          `INSERT INTO locations (id, name, latitude, longitude, address, createdAt)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [location.id, location.name, location.latitude, location.longitude, location.address || null, location.createdAt]
        );
      }

      // Restore tags
      for (const tag of backupData.tags) {
        await this.db.executeSql(
          `INSERT INTO tags (id, name, color, createdAt)
           VALUES (?, ?, ?, ?)`,
          [tag.id, tag.name, tag.color, tag.createdAt]
        );
      }

      // Restore plans
      for (const plan of backupData.plans) {
        await this.db.executeSql(
          `INSERT INTO plans (id, content, startTime, endTime, createdAt, updatedAt, locationId, status)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            plan.id,
            plan.content,
            plan.startTime,
            plan.endTime,
            plan.createdAt,
            plan.updatedAt,
            plan.locationId || null,
            plan.status,
          ]
        );
      }

      // Commit transaction
      await this.db.executeSql('COMMIT');
      console.log(`Restore completed: ${backupData.plans.length} plans, ${backupData.tags.length} tags, ${backupData.locations.length} locations`);
    } catch (error) {
      // Rollback on error
      await this.db.executeSql('ROLLBACK');
      console.error('Restore failed:', error);
      throw new Error(`Failed to restore data: ${error}`);
    }
  }

  /**
   * Export backup to file (placeholder - in real implementation would write to file system)
   * @param filePath Path where backup file should be saved
   */
  async exportBackupToFile(filePath: string): Promise<void> {
    const backupData = await this.backupData();
    const backupJson = JSON.stringify(backupData, null, 2);

    // In a real implementation, use react-native-fs or similar to write file
    console.log(`Would export backup to: ${filePath}`);
    console.log('Backup size:', backupJson.length, 'bytes');

    // For now, just log the backup
    // TODO: Implement actual file writing using react-native-fs
  }

  /**
   * Import backup from file (placeholder - in real implementation would read from file system)
   * @param filePath Path to backup file
   */
  async importBackupFromFile(filePath: string): Promise<void> {
    // In a real implementation, use react-native-fs or similar to read file
    console.log(`Would import backup from: ${filePath}`);

    // For now, throw error to indicate this needs implementation
    throw new Error('File import not yet implemented. Please use restoreData() with parsed JSON.');
  }

  /**
   * Get database statistics
   */
  async getDatabaseStats(): Promise<{
    planCount: number;
    tagCount: number;
    locationCount: number;
    databaseSize: string;
  }> {
    if (!this.db) throw new Error('Database not initialized');

    const [planCountResult] = await this.db.executeSql('SELECT COUNT(*) as count FROM plans');
    const [tagCountResult] = await this.db.executeSql('SELECT COUNT(*) as count FROM tags');
    const [locationCountResult] = await this.db.executeSql('SELECT COUNT(*) as count FROM locations');

    const stats = {
      planCount: planCountResult.rows.item(0).count,
      tagCount: tagCountResult.rows.item(0).count,
      locationCount: locationCountResult.rows.item(0).count,
      databaseSize: 'Unknown', // TODO: Get actual database file size
    };

    return stats;
  }
}

export default new StorageService();
