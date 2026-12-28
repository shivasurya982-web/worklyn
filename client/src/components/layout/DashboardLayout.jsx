import React from 'react';
import Navbar from './Navbar';
import Sidebar, { MobileBottomNav, TabletTopMenuBar } from './Sidebar';

const DashboardLayout = ({ children, title, subtitle }) => {
  return (
    <div className="min-h-screen min-h-dvh bg-transparent flex flex-col overflow-x-clip">
      <Navbar />

      <div className="flex-1 pt-20 sm:pt-24 pb-[calc(5.5rem+env(safe-area-inset-bottom,0px))] tablet:pb-12 relative z-10">
        <div className="container-responsive h-full">
          {/* Tablet Top Menu Bar (600px - 1023px) */}
          <TabletTopMenuBar />

          <div className="flex flex-col desktop:flex-row gap-6 desktop:gap-8 items-start h-full">
            {/* Desktop Sticky Sidebar (1024px+) */}
            <Sidebar />

            {/* Main Content Area */}
            <main className="flex-1 min-w-0 w-full animate-fade-in">
              {(title || subtitle) && (
                <div className="mb-6 text-center desktop:text-left">
                  {title && (
                    <h1 className="text-2xl sm:text-3xl font-bold text-text-primary tracking-tight">
                      {title}
                    </h1>
                  )}
                  {subtitle && (
                    <p className="text-xs sm:text-sm text-text-secondary mt-1.5 max-w-2xl mx-auto desktop:mx-0 font-medium">
                      {subtitle}
                    </p>
                  )}
                </div>
              )}

              <div className="relative">{children}</div>
            </main>
          </div>
        </div>
      </div>

      <MobileBottomNav />
    </div>
  );
};

export default DashboardLayout;
