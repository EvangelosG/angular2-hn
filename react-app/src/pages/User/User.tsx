import { useQuery } from '@tanstack/react-query';
import { useNavigate, useParams } from 'react-router-dom';

import { fetchUser } from '../../api/hn';
import ErrorMessage from '../../components/ErrorMessage/ErrorMessage';
import Loader from '../../components/Loader/Loader';
import SafeHtml from '../../components/SafeHtml/SafeHtml';
import './User.scss';

export default function User() {
  const { id = '' } = useParams();
  const navigate = useNavigate();

  const { data: user, error } = useQuery({
    queryKey: ['user', id],
    queryFn: ({ signal }) => fetchUser(id, signal),
  });

  return (
    <div className="user-page">
      {!user && !error && <Loader />}
      {!user && error && <ErrorMessage message={`Could not load user ${id}.`} />}

      {user && (
        <div className="profile">
          <div className="mobile item-header">
            <p className="title-block">
              <span className="back-button" role="button" aria-label="Back" onClick={() => navigate(-1)}></span>
              Profile: {user.id}
            </p>
          </div>
          <div className="main-details">
            <span className="name">{user.id}</span>
            <span className="right">{user.karma} ★</span>
            <p className="age">Created {user.created}</p>
          </div>
          {user.about && (
            <div className="other-details">
              <SafeHtml as="p" html={user.about} />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
