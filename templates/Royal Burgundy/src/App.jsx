import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import RoyalBurgundyPage from './pages/RoyalBurgundyPage.jsx';
import PhonePreviewPage from './pages/PhonePreviewPage.jsx';
import HostDashboardPage from './pages/HostDashboardPage.jsx';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<RoyalBurgundyPage isFramePreview={false} />} />
        <Route path="/preview" element={<PhonePreviewPage />} />
        <Route path="/host" element={<HostDashboardPage />} />
        <Route path="/templates/royal-burgundy" element={<PhonePreviewPage />} />
        <Route path="/template-frame/royal-burgundy" element={<RoyalBurgundyPage isFramePreview={true} />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
