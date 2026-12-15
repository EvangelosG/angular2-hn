import type { FeedType, PollResult, Story, User } from '../types';

export const HN_API_URL = import.meta.env.VITE_HN_API_URL || 'https://node-hnapi.herokuapp.com';
export const HN_USER_API_URL = import.meta.env.VITE_HN_USER_API_URL || 'https://api.hnpwa.com/v0';

export const FEED_PAGE_SIZE = 30;

async function getJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error(`Request to ${url} failed with status ${response.status}`);
  }
  const data = await response.json();
  if (data === null || (typeof data === 'object' && !Array.isArray(data) && 'error' in data)) {
    throw new Error(`Request to ${url} returned no data`);
  }
  return data as T;
}

export function fetchFeed(feedType: FeedType, page: number, signal?: AbortSignal): Promise<Story[]> {
  return getJson<Story[]>(`${HN_API_URL}/${feedType}?page=${page}`, signal);
}

export function fetchPollContent(id: number, signal?: AbortSignal): Promise<PollResult> {
  return getJson<PollResult>(`${HN_API_URL}/item/${id}`, signal);
}

export async function fetchItemContent(id: number, signal?: AbortSignal): Promise<Story> {
  const story = await getJson<Story>(`${HN_API_URL}/item/${id}`, signal);
  if (story.type === 'poll' && story.poll) {
    const pollResults = await Promise.all(
      story.poll.map((_, index) => fetchPollContent(story.id + index + 1, signal))
    );
    story.poll = pollResults;
    story.poll_votes_count = pollResults.reduce((total, result) => total + result.points, 0);
  }
  return story;
}

export function fetchUser(id: string, signal?: AbortSignal): Promise<User> {
  return getJson<User>(`${HN_USER_API_URL}/user/${encodeURIComponent(id)}.json`, signal);
}
