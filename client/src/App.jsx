import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Toaster } from 'sonner';
import Loader from './components/Loader';
import { AuthProvider, REDIRECT_AFTER_LOGIN_KEY, useAuth } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import Dashboard from './pages/Dashboard';
import Editor from './pages/Editor';
import EmailTemplates from './pages/EmailTemplates';
import JoinViaLink from './pages/JoinViaLink';
import NotFound from './pages/NotFound';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import VerifyEmail from './pages/auth/VerifyEmail';

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  useEffect(() => {
    if (user && sessionStorage.getItem(REDIRECT_AFTER_LOGIN_KEY)) {
      sessionStorage.removeItem(REDIRECT_AFTER_LOGIN_KEY);
    }
  }, [user, location.pathname]);

  if (loading) {
    return (
      <div className="min-h-screen bg-light-background flex items-center justify-center">
        <Loader message="Loading..." subtitle="Checking your session." />
      </div>
    );
  }

  if (!user) {
    const intended = `${location.pathname}${location.search}`;
    if (intended && intended !== '/' && intended !== '/login' && intended !== '/register') {
      sessionStorage.setItem(REDIRECT_AFTER_LOGIN_KEY, intended);
    }
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return children;
}

function PublicOnlyRoute({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen bg-light-background flex items-center justify-center">
        <Loader message="Loading..." subtitle="Checking your session." />
      </div>
    );
  }

  if (user) {
    const target =
      sessionStorage.getItem(REDIRECT_AFTER_LOGIN_KEY) || location.state?.from?.pathname || '/';
    return <Navigate to={target} replace />;
  }

  return children;
}

export default function App() {
  return (
    <AuthProvider>
      <SocketProvider>
        <BrowserRouter>
          <Routes>
          <Route
            path="/login"
            element={
              <PublicOnlyRoute>
                <Login />
              </PublicOnlyRoute>
            }
          />
          <Route
            path="/register"
            element={
              <PublicOnlyRoute>
                <Register />
              </PublicOnlyRoute>
            }
          />
          <Route path="/verify-email" element={<VerifyEmail />} />
          <Route
            path="/join"
            element={
              <ProtectedRoute>
                <JoinViaLink />
              </ProtectedRoute>
            }
          />
          <Route
            path="/join/:token"
            element={
              <ProtectedRoute>
                <JoinViaLink />
              </ProtectedRoute>
            }
          />
          <Route path="/email-templates" element={<EmailTemplates />} />
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/doc/:id"
            element={
              <ProtectedRoute>
                <Editor />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<NotFound />} />
        </Routes>
        <Toaster
          position="bottom-right"
          toastOptions={{
            style: {
              border: '3px solid #000000',
              borderRadius: '4px',
              boxShadow: '4px 4px 0 #000000',
              fontFamily: '"Space Grotesk", sans-serif',
              fontWeight: 700,
              textTransform: 'uppercase',
              background: '#FFFFFF',
              color: '#000000',
            },
          }}
        />
      </BrowserRouter>
      </SocketProvider>
    </AuthProvider>
  );
}
