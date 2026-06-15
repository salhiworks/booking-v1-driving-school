import { Routes, Route, Navigate } from 'react-router-dom';
import { PublicSite } from './pages/PublicSite';
import { AdminApp } from './pages/AdminApp';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<PublicSite />} />
      <Route path="/admin" element={<AdminApp />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
