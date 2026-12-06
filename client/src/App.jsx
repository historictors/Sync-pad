import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Toaster } from 'sonner';
import { AuthProvider, useAuth } from './context/AuthContext';
import { DocumentsProvider } from './context/DocumentsContext';
import Dashboard from './pages/Dashboard';
import Editor from './pages/Editor';
import NotFound from './pages/NotFound';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';

function ProtectedRoute({ children }) {
  const { user } = useAuth();
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

export default function App() {
  return (
    <AuthProvider>
      <DocumentsProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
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
      </DocumentsProvider>
    </AuthProvider>
  );
}
