import { Toaster } from 'react-hot-toast';

export default function Toast() {
  return (
    <Toaster
      position="top-center"
      toastOptions={{
        duration: 3000,
        style: {
          borderRadius: '0.75rem',
          padding: '0.75rem 1rem',
          fontSize: '0.875rem',
        },
        success: {
          iconTheme: {
            primary: '#4f46e5',
            secondary: '#fff',
          },
        },
      }}
    />
  );
}
