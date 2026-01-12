/**
 * Validation utilities for plan creation and management
 */

import { CreatePlanRequest } from '../types';

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
}

/**
 * Validate plan content
 */
export function validatePlanContent(content: string): ValidationResult {
  const errors: string[] = [];
  
  if (!content || content.trim().length === 0) {
    errors.push('Content is required');
  }
  
  if (content.length > 500) {
    errors.push('Content must be less than 500 characters');
  }
  
  if (content.length < 1) {
    errors.push('Content must be at least 1 character');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
}

/**
 * Validate time range
 */
export function validateTimeRange(startTime: string, endTime: string): ValidationResult {
  const errors: string[] = [];
  
  if (!startTime) {
    errors.push('Start time is required');
  }
  
  if (!endTime) {
    errors.push('End time is required');
  }
  
  if (startTime && endTime) {
    const start = new Date(startTime);
    const end = new Date(endTime);
    
    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      errors.push('Invalid date format');
    }
    
    if (end <= start) {
      errors.push('End time must be after start time');
    }
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
}

/**
 * Validate location name
 */
export function validateLocationName(name: string): ValidationResult {
  const errors: string[] = [];
  
  if (name && name.length > 100) {
    errors.push('Location name must be less than 100 characters');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
}

/**
 * Validate tag name
 */
export function validateTagName(name: string): ValidationResult {
  const errors: string[] = [];
  
  if (!name || name.trim().length === 0) {
    errors.push('Tag name is required');
  }
  
  if (name.length > 50) {
    errors.push('Tag name must be less than 50 characters');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
}

/**
 * Validate hex color
 */
export function validateColor(color: string): ValidationResult {
  const errors: string[] = [];

  if (!/^#[0-9A-Fa-f]{6}$/.test(color)) {
    errors.push('Color must be a valid hex color (e.g., #FF5733)');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}

/**
 * Validate create plan request
 */
export function validateCreatePlanRequest(request: CreatePlanRequest): ValidationResult {
  const errors: string[] = [];

  // Validate content
  const contentValidation = validatePlanContent(request.content);
  errors.push(...contentValidation.errors);

  // Validate time range
  const timeValidation = validateTimeRange(request.startTime, request.endTime);
  errors.push(...timeValidation.errors);

  return {
    isValid: errors.length === 0,
    errors
  };
}
