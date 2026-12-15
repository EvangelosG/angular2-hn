import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';

import ErrorMessage from './components/ErrorMessage/ErrorMessage';
import Footer from './components/Footer/Footer';
import Header from './components/Header/Header';
import Loader from './components/Loader/Loader';
import Feed from './pages/Feed/Feed';
import { useSettings } from './settings/SettingsContext';
import { FEED_TYPES } from './types';
import ChunkErrorBoundary from './components/ChunkErrorBoundary';

const ItemDetails = lazy(() => import('./pages/ItemDetails/ItemDetails'));
const User = lazy(() => import('./pages/User/User'));

export default function App() {
  const { settings } = useSettings();

  return (
    <div className={settings.theme} data-theme={settings.theme}>
      <div className="body-cover"></div>
      <div className="wrapper">
        <Header />
        <ChunkErrorBoundary fallback={<ErrorMessage message="Could not load this page." />}>
          <Suspense fallback={<Loader />}>
            <Routes>
              <Route path="/" element={<Navigate to="/news/1" replace />} />
              {FEED_TYPES.map((type) => (
                <Route key={type} path={`/${type}/:page`} element={<Feed key={type} type={type} />} />
              ))}
              <Route path="/item/:id" element={<ItemDetails />} />
              <Route path="/user/:id" element={<User />} />
              <Route path="*" element={<Navigate to="/news/1" replace />} />
            </Routes>
          </Suspense>
        </ChunkErrorBoundary>
        <Footer />
      </div>
    </div>
  );
}
