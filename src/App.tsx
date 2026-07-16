import { RouterProvider } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { ThemeProvider } from './contexts/ThemeContext';
import { AuthProvider } from './contexts/AuthContext';
import { BackupProvider } from './contexts/BackupContext';
import { router } from './router';
import Toast from './components/ui/Toast';

export default function App() {
  return (
    <HelmetProvider>
      <ThemeProvider>
        <AuthProvider>
          <BackupProvider>
            <RouterProvider router={router} />
            <Toast />
          </BackupProvider>
        </AuthProvider>
      </ThemeProvider>
    </HelmetProvider>
  );
}
