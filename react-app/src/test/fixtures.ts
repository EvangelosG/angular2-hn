import type { Comment, Story, User } from '../types';

export function makeStory(overrides: Partial<Story> = {}): Story {
  return {
    id: 1,
    title: 'A story',
    points: 42,
    user: 'alice',
    time: 0,
    time_ago: '2 hours ago',
    type: 'link',
    url: 'https://example.com/story',
    domain: 'example.com',
    comments_count: 3,
    ...overrides,
  };
}

export function makeComment(overrides: Partial<Comment> = {}): Comment {
  return {
    id: 100,
    level: 0,
    user: 'bob',
    time: 0,
    time_ago: '1 hour ago',
    content: '<p>Top level comment</p>',
    comments: [],
    ...overrides,
  };
}

export function makeUser(overrides: Partial<User> = {}): User {
  return {
    id: 'pg',
    created_time: 1160418092,
    created: '20 years ago',
    karma: 157316,
    about: 'Bug fixer.',
    ...overrides,
  };
}

export function makeFeed(count: number, startId = 1): Story[] {
  return Array.from({ length: count }, (_, index) =>
    makeStory({ id: startId + index, title: `Story ${startId + index}` })
  );
}
