import React from 'react';
import { Route, Routes } from 'react-router-dom';
import { AppRootProps } from '@grafana/data';
import { ROUTES } from '../../constants';
const PageUsers = React.lazy(() => import('../../pages/users'));

function App(props: AppRootProps) {
  return (
    <Routes>

      {/* Full-width page (this page will have no side navigation) */}
      <Route path={ROUTES.Users} element={<PageUsers />} />

      {/* Default page */}
      <Route path="*" element={<PageUsers />} />
    </Routes>
  );
}

export default App;
