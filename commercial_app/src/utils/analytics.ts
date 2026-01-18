/**
 * Analytics utility for tracking search events
 * Ready for integration with Google Analytics, Mixpanel, etc.
 */

export type SearchEventType =
  | 'search_opened'
  | 'search_query'
  | 'search_result_click'
  | 'search_no_results'
  | 'search_voice_used'
  | 'search_cleared';

export interface SearchEventData {
  query?: string;
  resultType?: 'product' | 'category' | 'occasion' | 'collection';
  resultId?: string;
  resultName?: string;
  position?: number;
  totalResults?: number;
  searchDuration?: number;
}

/**
 * Track search events
 */
export const trackSearchEvent = (
  eventType: SearchEventType,
  data?: SearchEventData
): void => {
  // Log to console in development
  if (import.meta.env.DEV) {
    console.log('[Analytics]', eventType, data);
  }

  // TODO: Integrate with your analytics provider
  // Examples:

  // Google Analytics 4
  // if (window.gtag) {
  //   window.gtag('event', eventType, {
  //     ...data,
  //     timestamp: Date.now(),
  //   });
  // }

  // Mixpanel
  // if (window.mixpanel) {
  //   window.mixpanel.track(eventType, data);
  // }

  // Custom analytics endpoint
  // fetch('/api/analytics/track', {
  //   method: 'POST',
  //   headers: { 'Content-Type': 'application/json' },
  //   body: JSON.stringify({ event: eventType, data }),
  // });
};

/**
 * Track search query with debouncing awareness
 */
export const trackSearchQuery = (query: string, totalResults: number): void => {
  trackSearchEvent('search_query', {
    query,
    totalResults,
  });

  if (totalResults === 0) {
    trackSearchEvent('search_no_results', { query });
  }
};

/**
 * Track search result click with position
 */
export const trackSearchResultClick = (
  resultType: SearchEventData['resultType'],
  resultId: string,
  resultName: string,
  position: number,
  query: string
): void => {
  trackSearchEvent('search_result_click', {
    query,
    resultType,
    resultId,
    resultName,
    position,
  });
};
