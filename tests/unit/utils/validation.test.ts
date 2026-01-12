/**
 * Unit tests for validation utilities
 */

import {
  validatePlanContent,
  validateTimeRange,
  validateCreatePlanRequest,
} from '../../../src/utils/validation';

describe('Validation Utils', () => {
  describe('validatePlanContent', () => {
    it('should pass for valid content', () => {
      const result = validatePlanContent('This is a valid plan content');
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should fail for empty content', () => {
      const result = validatePlanContent('');
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Content is required');
    });

    it('should fail for content that is too long', () => {
      const longContent = 'a'.repeat(501);
      const result = validatePlanContent(longContent);
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Content must be less than 500 characters');
    });

    it('should pass for content at the exact limit', () => {
      const content = 'a'.repeat(500);
      const result = validatePlanContent(content);
      expect(result.isValid).toBe(true);
    });
  });

  describe('validateTimeRange', () => {
    it('should pass for valid time range', () => {
      const startTime = '2025-12-27T09:00:00Z';
      const endTime = '2025-12-27T10:00:00Z';
      const result = validateTimeRange(startTime, endTime);
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should fail when startTime is missing', () => {
      const result = validateTimeRange('', '2025-12-27T10:00:00Z');
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Start time is required');
    });

    it('should fail when endTime is missing', () => {
      const result = validateTimeRange('2025-12-27T09:00:00Z', '');
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('End time is required');
    });

    it('should fail when endTime is before startTime', () => {
      const startTime = '2025-12-27T10:00:00Z';
      const endTime = '2025-12-27T09:00:00Z';
      const result = validateTimeRange(startTime, endTime);
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('End time must be after start time');
    });

    it('should fail for invalid date format', () => {
      const result = validateTimeRange('invalid-date', '2025-12-27T10:00:00Z');
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Invalid date format');
    });
  });

  describe('validateCreatePlanRequest', () => {
    it('should pass for valid request', () => {
      const request = {
        content: 'Test plan',
        startTime: '2025-12-27T09:00:00Z',
        endTime: '2025-12-27T10:00:00Z',
      };
      const result = validateCreatePlanRequest(request);
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should fail for missing content', () => {
      const request = {
        content: '',
        startTime: '2025-12-27T09:00:00Z',
        endTime: '2025-12-27T10:00:00Z',
      };
      const result = validateCreatePlanRequest(request);
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Content is required');
    });

    it('should fail for missing start time', () => {
      const request = {
        content: 'Test plan',
        startTime: '',
        endTime: '2025-12-27T10:00:00Z',
      };
      const result = validateCreatePlanRequest(request);
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Start time is required');
    });

    it('should fail for missing end time', () => {
      const request = {
        content: 'Test plan',
        startTime: '2025-12-27T09:00:00Z',
        endTime: '',
      };
      const result = validateCreatePlanRequest(request);
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('End time is required');
    });

    it('should fail for multiple validation errors', () => {
      const request = {
        content: '',
        startTime: '',
        endTime: '',
      };
      const result = validateCreatePlanRequest(request);
      expect(result.isValid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(1);
    });
  });
});
