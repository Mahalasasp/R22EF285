import { useState, useEffect } from 'react';

export type Route = {
  page: 'shortener' | 'stats' | 'history' | 'redirect';
  params?: Record<string, string>;
};

export function useRouter() {
  const [route, setRoute] = useState<Route>({ page: 'shortener' });

  useEffect(() => {
    const handlePopState = () => {
      setRoute(parseRoute());
    };

    const parseRoute = (): Route => {
      const path = window.location.pathname;
      
      if (path === '/' || path === '') {
        return { page: 'shortener' };
      }
      
      if (path.startsWith('/stats/')) {
        const shortCode = path.split('/stats/')[1];
        return { page: 'stats', params: { shortCode } };
      }
      
      if (path === '/history') {
        return { page: 'history' };
      }
      
      // Handle short code redirects (any other path)
      const shortCode = path.substring(1); // Remove leading slash
      if (shortCode) {
        return { page: 'redirect', params: { shortCode } };
      }
      
      return { page: 'shortener' };
    };

    setRoute(parseRoute());
    window.addEventListener('popstate', handlePopState);
    
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = (newRoute: Route) => {
    let path = '/';
    
    switch (newRoute.page) {
      case 'shortener':
        path = '/';
        break;
      case 'stats':
        path = newRoute.params?.shortCode ? `/stats/${newRoute.params.shortCode}` : '/history';
        break;
      case 'history':
        path = '/history';
        break;
      case 'redirect':
        path = `/${newRoute.params?.shortCode || ''}`;
        break;
    }
    
    window.history.pushState({}, '', path);
    setRoute(newRoute);
  };

  return { route, navigate };
}