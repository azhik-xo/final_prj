import './globals.css';
import AppShell from '../components/AppShell';

export const metadata = {
  title: 'GlucoGuard — Intelligent Glucose Monitoring Simulation',
  description:
    'AI-Powered Continuous Glucose Monitoring & Intelligent Emergency Response System (Simulation Prototype)',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen font-sans antialiased bg-slate-50 text-slate-900">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
