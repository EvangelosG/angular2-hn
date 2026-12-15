import { fetchFeed, fetchItemContent, fetchUser, HN_API_URL, HN_USER_API_URL } from './hn';

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
}

describe('hn api', () => {
  it('fetches a feed page from node-hnapi', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(jsonResponse([{ id: 1 }]));
    await expect(fetchFeed('show', 2)).resolves.toEqual([{ id: 1 }]);
    expect(fetchMock).toHaveBeenCalledWith(`${HN_API_URL}/show?page=2`, { signal: undefined });
  });

  it('fetches users from the hnpwa API', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(jsonResponse({ id: 'pg', karma: 1 }));
    await expect(fetchUser('pg')).resolves.toEqual({ id: 'pg', karma: 1 });
    expect(fetchMock).toHaveBeenCalledWith(`${HN_USER_API_URL}/user/pg.json`, { signal: undefined });
  });

  it('rejects on HTTP errors', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(jsonResponse({}, 500));
    await expect(fetchFeed('news', 1)).rejects.toThrow(/status 500/);
  });

  it('rejects when the API answers 200 with an error body or null', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(jsonResponse({ error: 'Item 9 not found' }));
    await expect(fetchItemContent(9)).rejects.toThrow(/no data/);
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(jsonResponse(null));
    await expect(fetchUser('nobody')).rejects.toThrow(/no data/);
  });

  it('resolves poll options and totals their votes', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = String(input);
      if (url.endsWith('/item/10')) {
        return jsonResponse({ id: 10, type: 'poll', poll: [{}, {}], comments: [] });
      }
      if (url.endsWith('/item/11')) return jsonResponse({ content: 'Yes', points: 3 });
      if (url.endsWith('/item/12')) return jsonResponse({ content: 'No', points: 5 });
      throw new Error(`unexpected ${url}`);
    });

    const story = await fetchItemContent(10);

    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(story.poll).toEqual([
      { content: 'Yes', points: 3 },
      { content: 'No', points: 5 },
    ]);
    expect(story.poll_votes_count).toBe(8);
  });
});
