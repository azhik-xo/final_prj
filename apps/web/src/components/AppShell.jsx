'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { Menu, X, Info, ShieldCheck, AlertTriangle } from 'lucide-react';
import PrimaryNavLinks from './PrimaryNavLinks';
import NavbarAuthStatus from './NavbarAuthStatus';

export default function AppShell({ children }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [safetyOpen, setSafetyOpen] = useState(false);

  const drawerRef = useRef(null);
  const safetyDialogRef = useRef(null);

  const supportsModal = () =>
    typeof HTMLDialogElement !== 'undefined' &&
    typeof HTMLDialogElement.prototype.showModal === 'function';

  const openDrawer = () => {
    setDrawerOpen(true);
    const dlg = drawerRef.current;
    if (dlg && typeof dlg.showModal === 'function' && !dlg.open) {
      dlg.showModal();
    }
  };

  const closeDrawer = () => {
    setDrawerOpen(false);
    const dlg = drawerRef.current;
    if (dlg && typeof dlg.close === 'function' && dlg.open) {
      dlg.close();
    }
  };

  const openSafetyModal = () => {
    setSafetyOpen(true);
    const dlg = safetyDialogRef.current;
    if (dlg && typeof dlg.showModal === 'function' && !dlg.open) {
      dlg.showModal();
    }
  };

  const closeSafetyModal = () => {
    setSafetyOpen(false);
    const dlg = safetyDialogRef.current;
    if (dlg && typeof dlg.close === 'function' && dlg.open) {
      dlg.close();
    }
  };

  useEffect(() => {
    const dlg = drawerRef.current;
    const safetyDlg = safetyDialogRef.current;

    const handleDrawerClose = () => setDrawerOpen(false);
    const handleSafetyClose = () => setSafetyOpen(false);

    dlg?.addEventListener('close', handleDrawerClose);
    safetyDlg?.addEventListener('close', handleSafetyClose);
    return () => {
      dlg?.removeEventListener('close', handleDrawerClose);
      safetyDlg?.removeEventListener('close', handleSafetyClose);
    };
  }, []);

  const hasNativeShowModal = supportsModal();

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 border-r border-slate-200 bg-white sticky top-0 h-screen">
        <div className="h-14 px-5 border-b border-slate-200 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-white font-bold text-base shadow-xs">
              G
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-base font-bold tracking-tight text-slate-900">GlucoGuard</span>
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-emerald-100 text-emerald-800 border border-emerald-200">
                Sim
              </span>
            </div>
          </Link>
        </div>

        <nav aria-label="Primary navigation" className="flex-1 overflow-y-auto px-3 py-5">
          <PrimaryNavLinks />
        </nav>

        <div className="p-3 border-t border-slate-200">
          <div className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-2.5 flex items-center justify-between text-[11px]">
            <span className="font-semibold text-slate-700 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
              <span>Virtual CGM</span>
            </span>
            <span className="font-mono text-slate-400">ADR-007</span>
          </div>
        </div>
      </aside>

      {/* Mobile Navigation Drawer (<dialog> modal) */}
      <dialog
        ref={drawerRef}
        id="mobile-nav-drawer"
        aria-label="Navigation drawer"
        open={!hasNativeShowModal && drawerOpen ? true : undefined}
        onClick={(e) => {
          if (e.target === drawerRef.current) {
            closeDrawer();
          }
        }}
        className={`m-0 p-0 h-full max-h-none w-72 max-w-[85vw] bg-white border-r border-slate-200 shadow-2xl ${
          !hasNativeShowModal && !drawerOpen ? 'hidden' : ''
        }`}
      >
        <div className="flex flex-col h-full bg-white">
          <div className="h-14 px-4 border-b border-slate-200 flex items-center justify-between">
            <Link href="/" onClick={closeDrawer} className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-white font-bold text-base">
                G
              </div>
              <span className="text-base font-bold tracking-tight text-slate-900">GlucoGuard</span>
            </Link>
            <button
              type="button"
              onClick={closeDrawer}
              aria-label="Close navigation menu"
              className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
          <nav aria-label="Mobile navigation" className="flex-1 overflow-y-auto px-3 py-4">
            <PrimaryNavLinks onNavigate={closeDrawer} />
          </nav>
        </div>
      </dialog>

      {/* Right Content Frame */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Slim Top Utility Header */}
        <header className="h-14 border-b border-slate-200 bg-white/95 backdrop-blur px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={openDrawer}
              aria-label="Open navigation menu"
              aria-expanded={drawerOpen}
              aria-controls="mobile-nav-drawer"
              className="lg:hidden p-2 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 transition-colors"
            >
              <Menu className="w-4 h-4" aria-hidden="true" />
            </button>

            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-950 text-[11px] font-semibold">
              <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse shrink-0" aria-hidden="true" />
              <span className="tracking-wide uppercase">SIMULATION MODE</span>
              <span className="hidden sm:inline text-amber-800 font-normal">
                &bull; Non-Medical Prototype
              </span>
            </div>

            <button
              type="button"
              onClick={openSafetyModal}
              data-testid="safety-notice-trigger"
              aria-haspopup="dialog"
              aria-expanded={safetyOpen}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-[11px] font-semibold transition-colors"
            >
              <Info className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
              <span>Safety Notice</span>
            </button>
          </div>

          <div className="flex items-center gap-2.5 text-xs shrink-0">
            <NavbarAuthStatus />
            <a
              href="https://github.com/azhik-xo/final_prj"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GlucoGuard GitHub repository"
              className="hidden sm:inline-flex items-center justify-center h-9 w-9 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-600 transition-colors"
            >
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fillRule="evenodd"
                  clipRule="evenodd"
                  d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
                />
              </svg>
            </a>
          </div>
        </header>

        {/* Native <dialog> Modal for Full ADR-007 Safety Notice */}
        <dialog
          ref={safetyDialogRef}
          id="safety-notice-dialog"
          aria-labelledby="safety-notice-title"
          open={!hasNativeShowModal && safetyOpen ? true : undefined}
          onClick={(e) => {
            if (e.target === safetyDialogRef.current) {
              closeSafetyModal();
            }
          }}
          className={`rounded-2xl border border-slate-200 bg-white p-0 shadow-2xl max-w-lg w-[calc(100%-2rem)] m-auto ${
            !hasNativeShowModal && !safetyOpen ? 'hidden' : ''
          }`}
        >
          <div className="p-6 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-amber-100 text-amber-800">
                  <AlertTriangle className="w-5 h-5" aria-hidden="true" />
                </div>
                <h1 id="safety-notice-title" className="text-base font-bold text-slate-900">
                  Simulation &amp; Clinical Safety Boundary (ADR-007)
                </h1>
              </div>
              <button
                type="button"
                onClick={closeSafetyModal}
                aria-label="Close safety notice"
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Educational &amp; Research Prototype Only. Not a Medical Device. No Clinical Prescriptions or Real Emergency Dispatches.
            </p>
            <ul className="text-xs text-slate-600 space-y-1.5 list-disc pl-4">
              <li>All telemetry values are synthetically generated (`source: &quot;simulation&quot;`).</li>
              <li>The platform never recommends or prescribes insulin dosages or drug titrations.</li>
              <li>Emergency SOS ambulance dispatches are simulated strictly for academic demonstration.</li>
            </ul>

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={closeSafetyModal}
                className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </dialog>

        {/* Main Application Content */}
        <main className="flex-1 flex flex-col min-w-0">{children}</main>

        {/* Slim Footer */}
        <footer className="border-t border-slate-200 bg-white px-6 py-3 text-center text-[11px] text-slate-400">
          GlucoGuard Engineering Simulation Prototype &copy; {new Date().getFullYear()} &bull; Synthetic Telemetry Only
        </footer>
      </div>
    </div>
  );
}
