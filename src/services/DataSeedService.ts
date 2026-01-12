/**
 * Data Seed Service
 * Seeds the database with initial demo data for a better user experience
 */

import storageService from './StorageService';
import { Plan, Tag, Location } from '../types';

class DataSeedService {
  private hasSeeded = false;

  /**
   * Check if data has already been seeded
   */
  async isDataSeeded(): Promise<boolean> {
    try {
      const plans = await storageService.getPlans();
      return plans.length > 0;
    } catch (error) {
      console.error('Failed to check if data is seeded:', error);
      return false;
    }
  }

  /**
   * Seed the database with demo data
   */
  async seedData(): Promise<void> {
    if (this.hasSeeded) {
      console.log('Data already seeded in this session');
      return;
    }

    try {
      console.log('Seeding database with demo data...');

      // Check if data already exists
      const isSeeded = await this.isDataSeeded();
      if (isSeeded) {
        console.log('Data already exists, skipping seed');
        return;
      }

      // Create sample locations
      const locations = await this.createSampleLocations();

      // Create sample tags
      const tags = await this.createSampleTags();

      // Create sample plans
      await this.createSamplePlans(tags, locations);

      this.hasSeeded = true;
      console.log('Database seeded successfully with demo data');
    } catch (error) {
      console.error('Failed to seed database:', error);
      throw error;
    }
  }

  /**
   * Create sample locations
   */
  private async createSampleLocations(): Promise<Location[]> {
    const locations: Location[] = [
      {
        id: this.generateId(),
        name: 'Home Office',
        latitude: 37.7749,
        longitude: -122.4194,
        address: '123 Home St, San Francisco, CA',
        createdAt: new Date().toISOString(),
      },
      {
        id: this.generateId(),
        name: 'Downtown Office',
        latitude: 37.7849,
        longitude: -122.4094,
        address: '456 Business Ave, San Francisco, CA',
        createdAt: new Date().toISOString(),
      },
      {
        id: this.generateId(),
        name: 'Coffee Shop',
        latitude: 37.7649,
        longitude: -122.4294,
        address: '789 Coffee Lane, San Francisco, CA',
        createdAt: new Date().toISOString(),
      },
    ];

    for (const location of locations) {
      await storageService.insertLocation(location);
      console.log('Created location:', location.name);
    }

    return locations;
  }

  /**
   * Create sample tags
   */
  private async createSampleTags(): Promise<Tag[]> {
    const tags: Tag[] = [
      {
        id: this.generateId(),
        name: 'Work',
        color: '#007AFF',
        createdAt: new Date().toISOString(),
      },
      {
        id: this.generateId(),
        name: 'Personal',
        color: '#34C759',
        createdAt: new Date().toISOString(),
      },
      {
        id: this.generateId(),
        name: 'Urgent',
        color: '#FF3B30',
        createdAt: new Date().toISOString(),
      },
      {
        id: this.generateId(),
        name: 'Meeting',
        color: '#AF52DE',
        createdAt: new Date().toISOString(),
      },
      {
        id: this.generateId(),
        name: 'Project',
        color: '#FF9500',
        createdAt: new Date().toISOString(),
      },
    ];

    for (const tag of tags) {
      await storageService.insertTag(tag);
      console.log('Created tag:', tag.name);
    }

    return tags;
  }

  /**
   * Create sample plans
   */
  private async createSamplePlans(tags: Tag[], locations: Location[]): Promise<void> {
    const now = new Date();

    // Plan 1: Today's work meeting
    const plan1: Plan = {
      id: this.generateId(),
      content: 'Daily Standup Meeting - Discuss sprint progress and blockers',
      startTime: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 9, 0).toISOString(),
      endTime: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 9, 30).toISOString(),
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
      locationId: locations[1].id, // Downtown Office
      status: 'ACTIVE',
    };

    // Plan 2: Project work
    const plan2: Plan = {
      id: this.generateId(),
      content: 'React Native App Development - Implement voice input feature',
      startTime: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 10, 0).toISOString(),
      endTime: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12, 0).toISOString(),
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
      locationId: locations[0].id, // Home Office
      status: 'ACTIVE',
    };

    // Plan 3: Future plan
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const plan3: Plan = {
      id: this.generateId(),
      content: 'Client Presentation - Show progress on mobile app development',
      startTime: new Date(tomorrow.getFullYear(), tomorrow.getMonth(), tomorrow.getDate(), 14, 0).toISOString(),
      endTime: new Date(tomorrow.getFullYear(), tomorrow.getMonth(), tomorrow.getDate(), 15, 30).toISOString(),
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
      locationId: locations[1].id, // Downtown Office
      status: 'ACTIVE',
    };

    // Plan 4: Completed plan
    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);
    const plan4: Plan = {
      id: this.generateId(),
      content: 'Code Review - Review pull requests for authentication module',
      startTime: new Date(yesterday.getFullYear(), yesterday.getMonth(), yesterday.getDate(), 16, 0).toISOString(),
      endTime: new Date(yesterday.getFullYear(), yesterday.getMonth(), yesterday.getDate(), 17, 0).toISOString(),
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
      locationId: locations[0].id, // Home Office
      status: 'COMPLETED',
    };

    // Plan 5: Coffee meeting
    const dayAfter = new Date(now);
    dayAfter.setDate(dayAfter.getDate() + 2);
    const plan5: Plan = {
      id: this.generateId(),
      content: 'Coffee Meeting with Team - Discuss upcoming features and roadmap',
      startTime: new Date(dayAfter.getFullYear(), dayAfter.getMonth(), dayAfter.getDate(), 10, 30).toISOString(),
      endTime: new Date(dayAfter.getFullYear(), dayAfter.getMonth(), dayAfter.getDate(), 11, 30).toISOString(),
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
      locationId: locations[2].id, // Coffee Shop
      status: 'ACTIVE',
    };

    const plans = [plan1, plan2, plan3, plan4, plan5];

    for (const plan of plans) {
      await storageService.insertPlan(plan);
      console.log('Created plan:', plan.content.substring(0, 50) + '...');
    }

    console.log(`Created ${plans.length} sample plans`);
  }

  /**
   * Generate a unique ID
   */
  private generateId(): string {
    return Date.now().toString() + '-' + Math.random().toString(36).substr(2, 9);
  }
}

export default new DataSeedService();
