/**
 * Analytics Service - Tracks user interactions for insights
 * This is a stub implementation that can be extended with actual analytics providers
 */

export interface AnalyticsEvent {
  name: string;
  properties?: Record<string, any>;
  timestamp: number;
}

export interface UserProperties {
  userId?: string;
  planCount?: number;
  voiceInputEnabled?: boolean;
  [key: string]: any;
}

class AnalyticsService {
  private events: AnalyticsEvent[] = [];
  private userProperties: UserProperties = {};
  private isEnabled: boolean = true;

  /**
   * Initialize analytics service
   */
  initialize(): void {
    if (__DEV__) {
      console.log('[Analytics] Service initialized');
    }
  }

  /**
   * Track a user action
   */
  track(eventName: string, properties?: Record<string, any>): void {
    if (!this.isEnabled) return;

    const event: AnalyticsEvent = {
      name: eventName,
      properties: properties || {},
      timestamp: Date.now(),
    };

    this.events.push(event);

    if (__DEV__) {
      console.log(`[Analytics] Event: ${eventName}`, properties);
    }

    // In a real implementation, you would send this to your analytics provider
    // Example: Mixpanel, Amplitude, Firebase Analytics, etc.
    // this.sendToProvider(event);
  }

  /**
   * Track screen view
   */
  trackScreen(screenName: string, properties?: Record<string, any>): void {
    this.track('screen_view', {
      screen_name: screenName,
      ...properties,
    });
  }

  /**
   * Track button click
   */
  trackButtonClick(buttonName: string, screenName?: string): void {
    this.track('button_click', {
      button_name: buttonName,
      screen_name: screenName,
    });
  }

  /**
   * Track plan creation
   */
  trackPlanCreated(inputMethod: 'text' | 'voice', properties?: Record<string, any>): void {
    this.track('plan_created', {
      input_method: inputMethod,
      ...properties,
    });
  }

  /**
   * Track plan update
   */
  trackPlanUpdated(planId: string, changes: string[]): void {
    this.track('plan_updated', {
      plan_id: planId,
      changed_fields: changes,
    });
  }

  /**
   * Track plan deletion
   */
  trackPlanDeleted(planId: string): void {
    this.track('plan_deleted', {
      plan_id: planId,
    });
  }

  /**
   * Track voice input usage
   */
  trackVoiceInput(action: 'start' | 'stop' | 'transcribe', properties?: Record<string, any>): void {
    this.track('voice_input', {
      action,
      ...properties,
    });
  }

  /**
   * Track filter/sort usage
   */
  trackFilterUsed(filterType: string, filterValue: string): void {
    this.track('filter_used', {
      filter_type: filterType,
      filter_value: filterValue,
    });
  }

  /**
   * Track sort usage
   */
  trackSortUsed(sortBy: string, direction: 'asc' | 'desc'): void {
    this.track('sort_used', {
      sort_by: sortBy,
      direction,
    });
  }

  /**
   * Track search usage
   */
  trackSearch(query: string, resultsCount: number): void {
    this.track('search_performed', {
      query,
      results_count: resultsCount,
    });
  }

  /**
   * Track error occurrence
   */
  trackError(errorType: string, errorMessage: string, screenName?: string): void {
    this.track('error_occurred', {
      error_type: errorType,
      error_message: errorMessage,
      screen_name: screenName,
    });
  }

  /**
   * Set user properties
   */
  setUserProperties(properties: UserProperties): void {
    this.userProperties = {
      ...this.userProperties,
      ...properties,
    };

    if (__DEV__) {
      console.log('[Analytics] User properties updated:', this.userProperties);
    }
  }

  /**
   * Get all tracked events (for debugging)
   */
  getEvents(): AnalyticsEvent[] {
    return [...this.events];
  }

  /**
   * Clear all events (for testing)
   */
  clearEvents(): void {
    this.events = [];
  }

  /**
   * Enable/disable analytics
   */
  setEnabled(enabled: boolean): void {
    this.isEnabled = enabled;
  }

  /**
   * Flush events to analytics provider (if implemented)
   */
  async flush(): Promise<void> {
    if (__DEV__) {
      console.log(`[Analytics] Flushing ${this.events.length} events`);
    }

    // In a real implementation, send all events to your analytics provider
    // Example:
    // await fetch('https://api.analytics-provider.com/events', {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify(this.events),
    // });

    // Clear events after flushing
    // this.events = [];
  }

  /**
   * Get user session duration
   */
  getSessionDuration(): number {
    // This would be implemented based on your session tracking logic
    return 0;
  }

  /**
   * Reset analytics (for testing or when user logs out)
   */
  reset(): void {
    this.events = [];
    this.userProperties = {};
  }
}

// Export singleton instance
const analyticsService = new AnalyticsService();
export default analyticsService;
