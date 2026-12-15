// Deterministic stand-in for node-hnapi and api.hnpwa.com so e2e runs don't depend on the live API.
import { createServer } from 'node:http';

const PORT = Number(process.env.MOCK_API_PORT || 4010);
const FEED_TYPES = ['news', 'newest', 'show', 'ask', 'jobs'];
const PAGE_SIZE = 30;
const LAST_PAGE = 3;

function story(type, page, index) {
  const id = FEED_TYPES.indexOf(type) * 1000 + (page - 1) * PAGE_SIZE + index + 1;
  const isJob = type === 'jobs';
  const isAsk = type === 'ask';
  return {
    id,
    title: `${type} story ${id}`,
    points: isJob ? null : 100 + index,
    user: isJob ? null : `user${index}`,
    time: 1700000000,
    time_ago: `${index + 1} hours ago`,
    type: isJob ? 'job' : isAsk ? 'ask' : 'link',
    url: isAsk ? `item?id=${id}` : `https://example.com/${type}/${id}`,
    domain: isAsk ? undefined : 'example.com',
    comments_count: isJob ? 0 : index,
  };
}

function feed(type, page) {
  if (page < 1 || page > LAST_PAGE) return [];
  const count = page === LAST_PAGE ? 10 : PAGE_SIZE;
  return Array.from({ length: count }, (_, index) => story(type, page, index));
}

function comment(id, user, content, comments = [], extra = {}) {
  return { id, level: 0, user, time: 1700000000, time_ago: '1 hour ago', content, comments, ...extra };
}

function item(id) {
  if (id === 9000) {
    return {
      id,
      title: 'Poll: Favourite framework?',
      points: 50,
      user: 'pollster',
      time: 1700000000,
      time_ago: '3 hours ago',
      type: 'poll',
      url: `item?id=${id}`,
      poll: [{}, {}],
      content: '<p>Pick one.</p>',
      comments: [],
      comments_count: 0,
    };
  }
  if (id === 9001) return { id, type: 'pollopt', content: 'React', points: 30 };
  if (id === 9002) return { id, type: 'pollopt', content: 'Angular', points: 10 };
  if (id === 404) return { error: `Item ${id} not found` };
  return {
    id,
    title: `Item ${id}`,
    points: 42,
    user: 'author',
    time: 1700000000,
    time_ago: '2 hours ago',
    type: 'link',
    url: `https://example.com/item/${id}`,
    domain: 'example.com',
    content: '<p>Item body text.</p>',
    comments_count: 3,
    comments: [
      comment(1, 'alice', '<p>First comment</p>', [comment(2, 'bob', '<p>Nested reply</p>')]),
      comment(3, 'carol', '', [], { deleted: true }),
    ],
  };
}

function user(id) {
  if (id === 'ghost') return null;
  return { id, created_time: 1160418092, created: '20 years ago', karma: 1234, about: `About <i>${id}</i>.` };
}

const server = createServer((req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);
  let body;
  let match;
  if (FEED_TYPES.includes(url.pathname.slice(1))) {
    body = feed(url.pathname.slice(1), Number(url.searchParams.get('page') || 1));
  } else if ((match = url.pathname.match(/^\/item\/(\d+)$/))) {
    body = item(Number(match[1]));
  } else if ((match = url.pathname.match(/^\/v0\/user\/(.+)\.json$/))) {
    body = user(decodeURIComponent(match[1]));
  }
  res.writeHead(body === undefined ? 404 : 200, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
  });
  res.end(JSON.stringify(body === undefined ? { error: 'not found' } : body));
});

server.listen(PORT, () => console.log(`mock HN API listening on http://localhost:${PORT}`));
