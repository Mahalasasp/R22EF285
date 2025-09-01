import React, { useEffect, useState } from 'react';
import { ExternalLink, AlertCircle } from 'lucide-react';
import { urlStorage } from '../utils/storage';
import { logger } from '../utils/logger';

interface RedirectHandlerProps {
  shortCode: string;
  onBack: () => void;
}

export function RedirectHandler({ shortCode, onBack }: RedirectHandlerProps) {
  const [mapping, setMapping] = useState<any>(null);
  const [countdown, setCountdown] = useState(3);
  const [error, setError] = useState(false);

  useEffect(() => {
    const found = urlStorage.getMapping(shortCode);
    
    if (found) {
      setMapping(found);
      urlStorage.incrementClickCount(shortCode);
      logger.info('Redirect initiated', { 
        shortCode, 
        originalUrl: found.originalUrl,
        clickCount: found.clickCount + 1
      });

      // Start countdown
      const timer = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            window.location.href = found.originalUrl;
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(timer);
    } else {
      setError(true);
      logger.warning('Redirect failed - URL not found', { shortCode });
    }
  }, [shortCode]);

  if (error) {
    return (
      <div className="max-w-2xl mx-auto text-center">
        <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-8">
          <div className="flex items-center justify-center mb-4">
            <div className="bg-red-500/20 p-3 rounded-full">
              <AlertCircle className="w-8 h-8 text-red-300" />
            </div>
          </div>
          <h1 className="text-2xl font-bold text-white mb-4">Short URL Not Found</h1>
          <p className="text-white/70 mb-6">
            The short URL "/{shortCode}" doesn't exist or may have been deleted.
          </p>
          <button
            onClick={onBack}
            className="bg-white text-blue-600 font-semibold px-6 py-3 rounded-xl hover:bg-white/90 transition-all duration-200"
          >
            Go Back Home
          </button>
        </div>
      </div>
    );
  }

  if (!mapping) {
    return (
      <div className="max-w-2xl mx-auto text-center">
        <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-8">
          <div className="animate-spin w-8 h-8 border-2 border-white/20 border-t-white rounded-full mx-auto mb-4"></div>
          <p className="text-white/70">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto text-center">
      <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-8">
        <div className="flex items-center justify-center mb-6">
          <div className="bg-white/20 p-3 rounded-full">
            <ExternalLink className="w-8 h-8 text-white" />
          </div>
        </div>
        
        <h1 className="text-2xl font-bold text-white mb-4">Redirecting...</h1>
        
        <div className="bg-white/10 border border-white/20 rounded-xl p-4 mb-6">
          <p className="text-white/60 text-sm mb-2">Taking you to:</p>
          <p className="text-white font-medium break-all">{mapping.originalUrl}</p>
        </div>

        <div className="mb-6">
          <div className="text-4xl font-bold text-white mb-2">{countdown}</div>
          <p className="text-white/70">Redirecting in {countdown} second{countdown !== 1 ? 's' : ''}...</p>
        </div>

        <div className="flex space-x-4 justify-center">
          <a
            href={mapping.originalUrl}
            className="bg-white text-blue-600 font-semibold px-6 py-3 rounded-xl hover:bg-white/90 transition-all duration-200"
          >
            Go Now
          </a>
          <button
            onClick={onBack}
            className="bg-white/20 hover:bg-white/30 text-white font-semibold px-6 py-3 rounded-xl transition-all duration-200"
          >
            Cancel
          </button>
        </div>

        <div className="mt-6 text-center">
          <p className="text-white/50 text-xs">
            Short URL: /{shortCode} • Click #{mapping.clickCount + 1}
          </p>
        </div>
      </div>
    </div>
  );
}