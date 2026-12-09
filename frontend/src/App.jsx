import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/layout/ProtectedRoute';
import UpgradeModal from './components/modals/UpgradeModal';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Contact from './pages/Contact';
import Privacy from './pages/Privacy';
import Workspace from './pages/Workspace';
import Account from './pages/Account';
import Plans from './pages/Plans';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <UpgradeModal />
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/privacy" element={<Privacy />} />

          <Route element={<ProtectedRoute />}>
            <Route path="/app" element={<Workspace />} />
            <Route path="/app/account" element={<Account />} />
            <Route path="/app/plans" element={<Plans />} />
          </Route>

          <Route path="*" element={<Navigate to="/app" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
