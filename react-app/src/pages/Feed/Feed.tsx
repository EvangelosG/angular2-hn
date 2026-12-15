import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';

import { FEED_PAGE_SIZE, fetchFeed } from '../../api/hn';
import ErrorMessage from '../../components/ErrorMessage/ErrorMessage';
import FeedItem from '../../components/FeedItem/FeedItem';
import Loader from '../../components/Loader/Loader';
import type { FeedType } from '../../types';
import './Feed.scss';

export default function Feed({ type }: { type: FeedType }) {
  const { page } = useParams();
  const pageNum = page ? Number(page) : 1;

  const { data, error } = useQuery({
    queryKey: ['feed', type, pageNum],
    queryFn: async ({ signal }) => ({ items: await fetchFeed(type, pageNum, signal), page: pageNum }),
    placeholderData: keepPreviousData,
  });
  const items = data?.items;
  const shownPage = data?.page ?? pageNum;
  const listStart = (shownPage - 1) * FEED_PAGE_SIZE + 1;

  useEffect(() => {
    if (items) {
      window.scrollTo(0, 0);
    }
  }, [items]);

  return (
    <div className="feed main-content">
      {!items && !error && <Loader />}
      {!items && error && <ErrorMessage message={`Could not load ${type} stories.`} />}

      {items && (
        <div>
          {type === 'jobs' && (
            <p className="job-header">
              These are jobs at startups that were funded by Y Combinator. You can also get a job at a YC startup
              through <a href="https://triplebyte.com/?ref=yc_jobs">Triplebyte</a>.
            </p>
          )}
          <ol className={type !== 'jobs' ? 'feed-list list-margin' : 'feed-list'} start={listStart}>
            {items.map((item) => (
              <li key={item.id} className="post">
                <FeedItem item={item} />
              </li>
            ))}
          </ol>
          <div className="nav">
            {listStart !== 1 && (
              <Link to={`/${type}/${shownPage - 1}`} className="prev">
                ‹ Prev
              </Link>
            )}
            {items.length === FEED_PAGE_SIZE && (
              <Link to={`/${type}/${shownPage + 1}`} className="more">
                More ›
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
