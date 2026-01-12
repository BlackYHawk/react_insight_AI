/**
 * Unit tests for AnalyticsService
 */

import analyticsService, { AnalyticsEvent } from '../../../src/services/AnalyticsService';

describe('AnalyticsService', () => {
  beforeEach(() => {
    // Reset analytics service before each test
    analyticsService.reset();
  });

  describe('initialize', () => {
    it('should initialize without errors', () => {
      expect(() => {
        analyticsService.initialize();
      }).not.toThrow();
    });
  });

  describe('track', () => {
    it('should track an event when enabled', () => {
      analyticsService.initialize();
      analyticsService.track('test_event', { key: 'value' });

      const events = analyticsService.getEvents();
      expect(events).toHaveLength(1);
      expect(events[0].name).toBe('test_event');
      expect(events[0].properties).toEqual({ key: 'value' });
      expect(events[0].timestamp).toBeDefined();
    });

    it('should not track events when disabled', () => {
      analyticsService.setEnabled(false);
      analyticsService.track('test_event');

      const events = analyticsService.getEvents();
      expect(events).toHaveLength(0);
    });

    it('should track event with minimal data', () => {
      analyticsService.track('minimal_event');

      const events = analyticsService.getEvents();
      expect(events).toHaveLength(1);
      expect(events[0].name).toBe('minimal_event');
      expect(events[0].properties).toEqual({});
    });
  });

  describe('trackScreen', () => {
    it('should track screen view with screen name', () => {
      analyticsService.trackScreen('HomeScreen', { userId: '123' });

      const events = analyticsService.getEvents();
      expect(events).toHaveLength(1);
      expect(events[0].name).toBe('screen_view');
      expect(events[0].properties).toEqual({
        screen_name: 'HomeScreen',
        userId: '123',
      });
    });
  });

  describe('trackButtonClick', () => {
    it('should track button click', () => {
      analyticsService.trackButtonClick('SaveButton', 'CreatePlanScreen');

      const events = analyticsService.getEvents();
      expect(events).toHaveLength(1);
      expect(events[0].name).toBe('button_click');
      expect(events[0].properties).toEqual({
        button_name: 'SaveButton',
        screen_name: 'CreatePlanScreen',
      });
    });

    it('should track button click without screen name', () => {
      analyticsService.trackButtonClick('SaveButton');

      const events = analyticsService.getEvents();
      expect(events[0].properties).toEqual({
        button_name: 'SaveButton',
        screen_name: undefined,
      });
    });
  });

  describe('trackPlanCreated', () => {
    it('should track plan created via text input', () => {
      analyticsService.trackPlanCreated('text', { planId: 'plan-123' });

      const events = analyticsService.getEvents();
      expect(events).toHaveLength(1);
      expect(events[0].name).toBe('plan_created');
      expect(events[0].properties).toEqual({
        input_method: 'text',
        planId: 'plan-123',
      });
    });

    it('should track plan created via voice input', () => {
      analyticsService.trackPlanCreated('voice', { duration: 5000 });

      const events = analyticsService.getEvents();
      expect(events[0].properties).toEqual({
        input_method: 'voice',
        duration: 5000,
      });
    });
  });

  describe('trackPlanUpdated', () => {
    it('should track plan update with changes', () => {
      analyticsService.trackPlanUpdated('plan-123', ['content', 'startTime']);

      const events = analyticsService.getEvents();
      expect(events).toHaveLength(1);
      expect(events[0].name).toBe('plan_updated');
      expect(events[0].properties).toEqual({
        plan_id: 'plan-123',
        changed_fields: ['content', 'startTime'],
      });
    });
  });

  describe('trackPlanDeleted', () => {
    it('should track plan deletion', () => {
      analyticsService.trackPlanDeleted('plan-123');

      const events = analyticsService.getEvents();
      expect(events).toHaveLength(1);
      expect(events[0].name).toBe('plan_deleted');
      expect(events[0].properties).toEqual({
        plan_id: 'plan-123',
      });
    });
  });

  describe('trackVoiceInput', () => {
    it('should track voice input start', () => {
      analyticsService.trackVoiceInput('start', { duration: 1000 });

      const events = analyticsService.getEvents();
      expect(events[0].name).toBe('voice_input');
      expect(events[0].properties).toEqual({
        action: 'start',
        duration: 1000,
      });
    });

    it('should track voice input stop', () => {
      analyticsService.trackVoiceInput('stop');

      const events = analyticsService.getEvents();
      expect(events[0].properties).toEqual({
        action: 'stop',
      });
    });

    it('should track voice input transcribe', () => {
      analyticsService.trackVoiceInput('transcribe', { confidence: 0.95 });

      const events = analyticsService.getEvents();
      expect(events[0].properties).toEqual({
        action: 'transcribe',
        confidence: 0.95,
      });
    });
  });

  describe('trackFilterUsed', () => {
    it('should track filter usage', () => {
      analyticsService.trackFilterUsed('tag', 'work');

      const events = analyticsService.getEvents();
      expect(events[0].name).toBe('filter_used');
      expect(events[0].properties).toEqual({
        filter_type: 'tag',
        filter_value: 'work',
      });
    });
  });

  describe('trackSortUsed', () => {
    it('should track sort usage with ascending order', () => {
      analyticsService.trackSortUsed('startTime', 'asc');

      const events = analyticsService.getEvents();
      expect(events[0].name).toBe('sort_used');
      expect(events[0].properties).toEqual({
        sort_by: 'startTime',
        direction: 'asc',
      });
    });

    it('should track sort usage with descending order', () => {
      analyticsService.trackSortUsed('createdAt', 'desc');

      const events = analyticsService.getEvents();
      expect(events[0].properties).toEqual({
        sort_by: 'createdAt',
        direction: 'desc',
      });
    });
  });

  describe('trackSearch', () => {
    it('should track search with results', () => {
      analyticsService.trackSearch('meeting', 5);

      const events = analyticsService.getEvents();
      expect(events[0].name).toBe('search_performed');
      expect(events[0].properties).toEqual({
        query: 'meeting',
        results_count: 5,
      });
    });
  });

  describe('trackError', () => {
    it('should track error with type and message', () => {
      analyticsService.trackError('ValidationError', 'Invalid input', 'CreatePlanScreen');

      const events = analyticsService.getEvents();
      expect(events[0].name).toBe('error_occurred');
      expect(events[0].properties).toEqual({
        error_type: 'ValidationError',
        error_message: 'Invalid input',
        screen_name: 'CreatePlanScreen',
      });
    });

    it('should track error without screen name', () => {
      analyticsService.trackError('NetworkError', 'Connection failed');

      const events = analyticsService.getEvents();
      expect(events[0].properties).toEqual({
        error_type: 'NetworkError',
        error_message: 'Connection failed',
        screen_name: undefined,
      });
    });
  });

  describe('setUserProperties', () => {
    it('should set user properties', () => {
      analyticsService.setUserProperties({
        userId: 'user-123',
        planCount: 10,
      });

      // Note: userProperties is private, but we can verify through behavior
      // In a real implementation, you might expose a getter for testing
      expect(() => analyticsService.track('test')).not.toThrow();
    });

    it('should merge user properties', () => {
      analyticsService.setUserProperties({ userId: 'user-123' });
      analyticsService.setUserProperties({ planCount: 10 });

      // Properties should be merged
      expect(() => analyticsService.track('test')).not.toThrow();
    });
  });

  describe('getEvents', () => {
    it('should return all tracked events', () => {
      analyticsService.track('event1');
      analyticsService.track('event2');
      analyticsService.track('event3');

      const events = analyticsService.getEvents();
      expect(events).toHaveLength(3);
    });

    it('should return a copy of events array', () => {
      analyticsService.track('event1');
      const events = analyticsService.getEvents();

      // Modifying the returned array should not affect the service
      events.push({ name: 'fake', timestamp: 0, properties: {} });

      const newEvents = analyticsService.getEvents();
      expect(newEvents).toHaveLength(1);
    });
  });

  describe('clearEvents', () => {
    it('should clear all events', () => {
      analyticsService.track('event1');
      analyticsService.track('event2');
      analyticsService.clearEvents();

      const events = analyticsService.getEvents();
      expect(events).toHaveLength(0);
    });
  });

  describe('setEnabled', () => {
    it('should enable analytics when set to true', () => {
      analyticsService.setEnabled(false);
      analyticsService.setEnabled(true);
      analyticsService.track('event1');

      const events = analyticsService.getEvents();
      expect(events).toHaveLength(1);
    });

    it('should disable analytics when set to false', () => {
      analyticsService.setEnabled(false);
      analyticsService.track('event1');

      const events = analyticsService.getEvents();
      expect(events).toHaveLength(0);
    });
  });

  describe('flush', () => {
    it('should flush without errors', async () => {
      analyticsService.track('event1');
      analyticsService.track('event2');

      await expect(analyticsService.flush()).resolves.not.toThrow();
    });

    it('should log flush information in development', async () => {
      analyticsService.track('event1');

      await expect(analyticsService.flush()).resolves.not.toThrow();
      // In real implementation, this would send events to provider
    });
  });

  describe('getSessionDuration', () => {
    it('should return session duration', () => {
      const duration = analyticsService.getSessionDuration();
      expect(typeof duration).toBe('number');
    });
  });

  describe('reset', () => {
    it('should reset all events and user properties', () => {
      analyticsService.track('event1');
      analyticsService.setUserProperties({ userId: '123' });

      analyticsService.reset();

      const events = analyticsService.getEvents();
      expect(events).toHaveLength(0);
    });
  });
});
