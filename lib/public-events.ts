export type PublicEvent = {
  id: string;
  title: string;
  summary: string;
  startsAt: string;
  location: string;
  registrationHref?: string;
};

// Add only events whose dates, locations and publication have been confirmed.
export const publicEvents: readonly PublicEvent[] = [];

export function getUpcomingEvents(now = Date.now()) {
  return publicEvents
    .filter(({ startsAt }) => Date.parse(startsAt) > now)
    .sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt));
}
