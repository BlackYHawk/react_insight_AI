/**
 * Plan Service - Business logic for plan management
 */

import storageService from './StorageService';
import { Plan, CreatePlanRequest, UpdatePlanRequest, Tag, Location } from '../types';
import errorHandler, { handleDatabaseError, handleValidationError } from '../utils/errorHandler';
import logger from '../utils/logger';

class PlanService {
  private initialized = false;

  /**
   * Initialize the plan service
   */
  async initialize(): Promise<void> {
    try {
      if (!this.initialized) {
        logger.info('Initializing PlanService', 'PlanService');
        const startTime = Date.now();

        await storageService.initialize();

        this.initialized = true;
        const duration = Date.now() - startTime;
        logger.logPerformance('PlanService initialization', duration, 'PlanService');
        logger.info('PlanService initialized successfully', 'PlanService');
      }
    } catch (error) {
      logger.error('Failed to initialize PlanService', 'PlanService', undefined, error as Error);
      handleDatabaseError(error, 'initialize', {
        title: 'Initialization Error',
        showDetails: __DEV__, // Show details in development only
      });
      throw error;
    }
  }

  /**
   * Create a new plan
   */
  async createPlan(request: CreatePlanRequest): Promise<Plan> {
    const startTime = Date.now();
    logger.info('Creating plan', 'PlanService', { request });

    try {
      // Validate request
      if (!request.content || request.content.trim().length === 0) {
        const error = new Error('Plan content is required');
        logger.warn('Plan creation validation failed: empty content', 'PlanService');
        handleValidationError(error, 'createPlan');
        throw error;
      }

      if (!request.startTime || !request.endTime) {
        const error = new Error('Start time and end time are required');
        logger.warn('Plan creation validation failed: missing time range', 'PlanService');
        handleValidationError(error, 'createPlan');
        throw error;
      }

      const plan: Plan = {
        id: this.generateId(),
        content: request.content,
        startTime: request.startTime,
        endTime: request.endTime,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        status: 'ACTIVE',
      };

      await storageService.insertPlan(plan);

      const duration = Date.now() - startTime;
      logger.logPerformance('createPlan', duration, 'PlanService');
      logger.info('Plan created successfully', 'PlanService', { planId: plan.id });
      return plan;
    } catch (error) {
      logger.error('Failed to create plan', 'PlanService', { request }, error as Error);
      handleDatabaseError(error, 'createPlan', {
        title: 'Failed to Create Plan',
        retryAction: () => this.createPlan(request),
      });
      throw error;
    }
  }

  /**
   * Get all plans
   */
  async getPlans(): Promise<Plan[]> {
    const startTime = Date.now();
    logger.debug('Fetching all plans', 'PlanService');

    try {
      const plans = await storageService.getPlans();
      const duration = Date.now() - startTime;

      logger.logPerformance('getPlans', duration, 'PlanService');
      logger.info(`Retrieved ${plans.length} plans`, 'PlanService', { count: plans.length });

      return plans;
    } catch (error) {
      logger.error('Failed to fetch plans', 'PlanService', undefined, error as Error);
      handleDatabaseError(error, 'getPlans', {
        title: 'Failed to Load Plans',
        retryAction: () => this.getPlans(),
      });
      throw error;
    }
  }

  /**
   * Get a plan by ID
   */
  async getPlanById(id: string): Promise<Plan | null> {
    try {
      if (!id) {
        throw new Error('Plan ID is required');
      }
      return await storageService.getPlanById(id);
    } catch (error) {
      handleDatabaseError(error, 'getPlanById', {
        title: 'Failed to Load Plan',
        retryAction: () => this.getPlanById(id),
      });
      throw error;
    }
  }

  /**
   * Update an existing plan
   */
  async updatePlan(id: string, updates: UpdatePlanRequest): Promise<Plan> {
    try {
      if (!id) {
        throw new Error('Plan ID is required');
      }

      // Validate updates
      if (updates.content !== undefined && (!updates.content || updates.content.trim().length === 0)) {
        const error = new Error('Plan content cannot be empty');
        handleValidationError(error, 'updatePlan');
        throw error;
      }

      const updatesWithTimestamp = {
        ...updates,
        updatedAt: new Date().toISOString(),
      };

      await storageService.updatePlan(id, updatesWithTimestamp);

      const updatedPlan = await storageService.getPlanById(id);
      if (!updatedPlan) {
        const error = new Error('Plan not found after update');
        handleDatabaseError(error, 'updatePlan');
        throw error;
      }

      console.log('Plan updated successfully:', id);
      return updatedPlan;
    } catch (error) {
      handleDatabaseError(error, 'updatePlan', {
        title: 'Failed to Update Plan',
        retryAction: () => this.updatePlan(id, updates),
      });
      throw error;
    }
  }

  /**
   * Delete a plan
   */
  async deletePlan(id: string): Promise<void> {
    try {
      if (!id) {
        throw new Error('Plan ID is required');
      }

      await storageService.deletePlan(id);
      console.log('Plan deleted successfully:', id);
    } catch (error) {
      handleDatabaseError(error, 'deletePlan', {
        title: 'Failed to Delete Plan',
        retryAction: () => this.deletePlan(id),
      });
      throw error;
    }
  }

  /**
   * Get all tags
   */
  async getTags(): Promise<Tag[]> {
    try {
      return await storageService.getTags();
    } catch (error) {
      handleDatabaseError(error, 'getTags');
      throw error;
    }
  }

  /**
   * Create a new tag
   */
  async createTag(request: { name: string; color: string }): Promise<Tag> {
    try {
      if (!request.name || request.name.trim().length === 0) {
        const error = new Error('Tag name is required');
        handleValidationError(error, 'createTag');
        throw error;
      }

      const tag: Tag = {
        id: this.generateId(),
        name: request.name.trim(),
        color: request.color,
        createdAt: new Date().toISOString(),
      };

      await storageService.insertTag(tag);
      return tag;
    } catch (error) {
      handleDatabaseError(error, 'createTag');
      throw error;
    }
  }

  /**
   * Get all locations
   */
  async getLocations(): Promise<Location[]> {
    try {
      return await storageService.getLocations();
    } catch (error) {
      handleDatabaseError(error, 'getLocations');
      throw error;
    }
  }

  /**
   * Create a new location
   */
  async createLocation(request: {
    name: string;
    latitude: number;
    longitude: number;
    address?: string;
  }): Promise<Location> {
    try {
      if (!request.name || request.name.trim().length === 0) {
        const error = new Error('Location name is required');
        handleValidationError(error, 'createLocation');
        throw error;
      }

      const location: Location = {
        id: this.generateId(),
        name: request.name.trim(),
        latitude: request.latitude,
        longitude: request.longitude,
        address: request.address,
        createdAt: new Date().toISOString(),
      };

      await storageService.insertLocation(location);
      return location;
    } catch (error) {
      handleDatabaseError(error, 'createLocation');
      throw error;
    }
  }

  /**
   * Generate a unique ID
   */
  private generateId(): string {
    return Date.now().toString() + '-' + Math.random().toString(36).substr(2, 9);
  }
}

export default new PlanService();
