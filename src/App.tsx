import React from 'react';
import { Navigation } from './components/Navigation';
import { UrlShortener } from './components/UrlShortener';
import { Stats } from './components/Stats';
import { History } from './components/History';
import { RedirectHandler } from './components/RedirectHandler';
import { useRouter } from './hooks/useRouter';

function App() {
  const { route, navigate } = useRouter();

  const handlePageChange = (page: 'shortener' | 'stats' | 'history') => {
    navigate({ page });
  };

  const handleViewStats = (shortCode: string) => {
    navigate({ page: 'stats', params: { shortCode } });
  };

  const handleBackToHome = () => {
    navigate({ page: 'shortener' });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 via-purple-600 to-indigo-800">
      <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg width=%2260%22 height=%2260%22 viewBox=%220 0 60 60%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cg fill=%22none%22 fill-rule=%22evenodd%22%3E%3Cg fill=%22%23ffffff%22 fill-opacity=%220.05%22%3E%3Ccircle cx=%227%22 cy=%227%22 r=%222%22/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')] opacity-30"></div>
      
      <div className="relative z-10 container mx-auto px-4 py-8">
        {route.page === 'redirect' ? (
          <RedirectHandler 
            shortCode={route.params?.shortCode || ''} 
            onBack={handleBackToHome}
          />
        ) : (
          <>
            <div className="flex justify-center mb-8">
              <Navigation currentPage={route.page} onPageChange={handlePageChange} />
            </div>

            {route.page === 'shortener' && <UrlShortener />}
            
            {route.page === 'stats' && (
              <Stats 
                shortCode={route.params?.shortCode}
                onBack={handleBackToHome}
              />
            )}
            
            {route.page === 'history' && (
              <History onViewStats={handleViewStats} />
            )}
          </>
        )}
      </div>

      <footer className="relative z-10 text-center py-8">
        <p className="text-white/50 text-sm">
          Built with React & Tailwind CSS • No backend required
        </p>
      </footer>
    </div>
  );
}

export default App;