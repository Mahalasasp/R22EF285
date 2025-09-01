import React, { useState } from 'react';
import { Link as LinkIcon, Copy, Check, ExternalLink } from 'lucide-react';
import { urlStorage } from '../utils/storage';
import { isValidUrl, formatUrl, getShortUrl } from '../utils/url';
import { logger } from '../utils/logger';

export function UrlShortener() {
  const [longUrl, setLongUrl] = useState('');
  const [shortUrl, setShortUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!longUrl.trim()) {
      setError('Please enter a URL');
      return;
    }

    const formattedUrl = formatUrl(longUrl.trim());
    
    if (!isValidUrl(formattedUrl)) {
      setError('Please enter a valid URL');
      return;
    }

    setIsLoading(true);
    
    try {
      // Simulate API delay for better UX
      await new Promise(resolve => setTimeout(resolve, 800));
      
      const mapping = urlStorage.createShortUrl(formattedUrl);
      const generatedShortUrl = getShortUrl(mapping.shortCode);
      
      setShortUrl(generatedShortUrl);
      logger.success('URL shortened successfully', {
        originalUrl: formattedUrl,
        shortCode: mapping.shortCode
      });
    } catch (err) {
      setError('Failed to create short URL. Please try again.');
      logger.error('URL shortening failed', { error: err });
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(shortUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      logger.info('Short URL copied to clipboard', { shortUrl });
    } catch (err) {
      logger.error('Failed to copy to clipboard', { error: err });
    }
  };

  const reset = () => {
    setLongUrl('');
    setShortUrl('');
    setError('');
    setCopied(false);
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="text-center mb-8">
        <div className="flex items-center justify-center mb-4">
          <div className="bg-white/20 backdrop-blur-md p-3 rounded-full">
            <LinkIcon className="w-8 h-8 text-white" />
          </div>
        </div>
        <h1 className="text-4xl font-bold text-white mb-2">URL Shortener</h1>
        <p className="text-white/80 text-lg">Transform long URLs into short, shareable links</p>
      </div>

      <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-8 shadow-xl">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="longUrl" className="block text-sm font-medium text-white mb-2">
              Enter your long URL
            </label>
            <input
              type="text"
              id="longUrl"
              value={longUrl}
              onChange={(e) => setLongUrl(e.target.value)}
              placeholder="https://example.com/very-long-url-that-needs-shortening"
              className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-white/30 focus:border-white/40 transition-all duration-200"
              disabled={isLoading}
            />
            {error && (
              <p className="mt-2 text-sm text-red-300">{error}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={isLoading || !longUrl.trim()}
            className="w-full bg-white text-blue-600 font-semibold py-3 px-6 rounded-xl hover:bg-white/90 focus:outline-none focus:ring-2 focus:ring-white/30 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98]"
          >
            {isLoading ? (
              <span className="flex items-center justify-center">
                <div className="w-5 h-5 border-2 border-blue-600/20 border-t-blue-600 rounded-full animate-spin mr-2"></div>
                Shortening...
              </span>
            ) : (
              'Shorten URL'
            )}
          </button>
        </form>

        {shortUrl && (
          <div className="mt-8 p-6 bg-white/10 border border-white/20 rounded-xl">
            <h3 className="text-lg font-semibold text-white mb-4">Your shortened URL:</h3>
            <div className="flex items-center space-x-3">
              <div className="flex-1 bg-white/10 border border-white/20 rounded-lg p-3">
                <p className="text-white font-mono text-sm break-all">{shortUrl}</p>
              </div>
              <button
                onClick={copyToClipboard}
                className="bg-white/20 hover:bg-white/30 text-white p-3 rounded-lg transition-all duration-200 transform hover:scale-105"
                title="Copy to clipboard"
              >
                {copied ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
              </button>
              <a
                href={shortUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-white/20 hover:bg-white/30 text-white p-3 rounded-lg transition-all duration-200 transform hover:scale-105"
                title="Open in new tab"
              >
                <ExternalLink className="w-5 h-5" />
              </a>
            </div>
            {copied && (
              <p className="text-green-300 text-sm mt-2">Copied to clipboard!</p>
            )}
            <div className="flex space-x-4 mt-4">
              <button
                onClick={() => window.location.href = `/stats/${shortUrl.split('/').pop()}`}
                className="text-white/80 hover:text-white text-sm underline transition-colors duration-200"
              >
                View Analytics
              </button>
              <button
                onClick={reset}
                className="text-white/80 hover:text-white text-sm underline transition-colors duration-200"
              >
                Shorten Another URL
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}