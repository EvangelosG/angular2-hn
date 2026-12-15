import { useQuery } from '@tanstack/react-query';
import { useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';

import { fetchItemContent } from '../../api/hn';
import Comment from '../../components/Comment/Comment';
import ErrorMessage from '../../components/ErrorMessage/ErrorMessage';
import Loader from '../../components/Loader/Loader';
import SafeHtml from '../../components/SafeHtml/SafeHtml';
import { useSettings } from '../../settings/SettingsContext';
import type { Story } from '../../types';
import { formatCommentCount, hasExternalUrl, linkTargetProps } from '../../utils/format';
import './ItemDetails.scss';

function ItemTitle({ item, openInNewTab }: { item: Story; openInNewTab: boolean }) {
  return hasExternalUrl(item.url) ? (
    <a className="title" href={item.url} {...linkTargetProps(openInNewTab)}>
      {item.title}
    </a>
  ) : (
    <Link className="title" to={`/item/${item.id}`}>
      {item.title}
    </Link>
  );
}

export default function ItemDetails() {
  const { id } = useParams();
  const itemId = Number(id);
  const navigate = useNavigate();
  const { settings } = useSettings();

  const { data: item, error } = useQuery({
    queryKey: ['item', itemId],
    queryFn: ({ signal }) => fetchItemContent(itemId, signal),
  });

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [itemId]);

  const laptopClasses = ['laptop'];
  if (item && (item.comments_count > 0 || item.type === 'job')) laptopClasses.push('item-header');
  if (item?.content) laptopClasses.push('head-margin');

  return (
    <div className="item-details-page main-content">
      {!item && !error && <Loader />}
      {!item && error && <ErrorMessage message="Could not load item comments." />}

      {item && (
        <div className="item">
          <div className="mobile item-header">
            <p className="title-block">
              <span className="back-button" role="button" aria-label="Back" onClick={() => navigate(-1)}></span>
              <ItemTitle item={item} openInNewTab={settings.openLinkInNewTab} />
            </p>
          </div>
          <div className={laptopClasses.join(' ')}>
            <p>
              <ItemTitle item={item} openInNewTab={settings.openLinkInNewTab} />
              {hasExternalUrl(item.url) && item.domain && <span className="domain"> ({item.domain})</span>}
            </p>
            <div className="subtext">
              {item.type !== 'job' && (
                <span>
                  {item.points} points by <Link to={`/user/${item.user}`}>{item.user}</Link>{' '}
                </span>
              )}
              <span className={item.type !== 'job' ? 'item-details' : undefined}>
                {item.time_ago}
                {item.type !== 'job' && (
                  <span>
                    {' | '}
                    <Link to={`/item/${item.id}`}>{formatCommentCount(item.comments_count)}</Link>
                  </span>
                )}
              </span>
            </div>
          </div>
          {item.type === 'poll' && (
            <div className="pollResults">
              {item.poll?.map((pollResult, index) => (
                <div key={index} className="pollContent">
                  <SafeHtml html={pollResult.content} />
                  <div className="subtext">{pollResult.points} points</div>
                  <div
                    className="pollBar"
                    style={{ width: `${(pollResult.points / (item.poll_votes_count || 1)) * 100}%` }}
                  ></div>
                </div>
              ))}
            </div>
          )}
          <SafeHtml as="p" className="subject" html={item.content} />
          <ul className="comment-list">
            {item.comments?.map((comment) => (
              <li key={comment.id}>
                <Comment comment={comment} />
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
