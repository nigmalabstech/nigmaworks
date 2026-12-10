import { Navigate, Route, Routes } from 'react-router';
import { AdminLayout } from './AdminLayout';
import { InboxPage } from './InboxPage';
import { LoginPage } from './LoginPage';
import { ServicesPage } from './ServicesPage';
import { SettingsPage } from './SettingsPage';
import { TeamPage } from './TeamPage';

/** Everything under /admin. Loaded on demand, so visitors never download it. */
export function AdminApp() {
  return (
    <Routes>
      <Route path="login" element={<LoginPage />} />
      <Route element={<AdminLayout />}>
        <Route index element={<InboxPage />} />
        <Route path="team" element={<TeamPage />} />
        <Route path="services" element={<ServicesPage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Route>
    </Routes>
  );
}
