import React, { useState, useEffect } from 'react';
import { BarChart3, ExternalLink, Calendar, MousePointer, ArrowLeft } from 'lucide-react';
import { urlStorage, UrlMapping } from '../utils/storage';
import { formatDate, getRelativeTime } from '../utils/url';
import { logger } from '../utils/logger';

interface StatsProps {
  shortCode?: string;
  onBack: () => void;
}

export function Stats({ shortCode, onBack }: StatsProps) {
  const [mapping, setMapping] = useState<UrlMapping | null>(null);
  const [allMappings, setAllMappings] = useState<UrlMapping[]>([]);
  const [searchCode, setSearchCode] = useState(shortCode || '');
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    loadData();
  }, [shortCode]);

  const loadData = () => {
    setAllMappings(urlStorage.getAllMappings());
    
    if (shortCode) {
      const found = urlStorage.getMapping(shortCode);
      if (found) {
        setMapping(found);
        setNotFound(false);
        logger.info('Stats page viewed', { shortCode });
      } else {
        setNotFound(true);
        logger.warning('Stats requested for non-existent URL', { shortCode });
      }
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchCode.trim()) return;

    const found = urlStorage.getMapping(searchCode.trim());
    if (found) {
      setMapping(found);
      setNotFound(false);
      logger.info('Stats searched and found', { shortCode: searchCode });
    } else {
      setMapping(null);
      setNotFound(true);
      logger.warning('Stats search failed - URL not found', { shortCode: searchCode });
    }
  };

  const handleDelete = (codeToDelete: string) => {
    if (confirm('Are you sure you want to delete this short URL?')) {
      urlStorage.deleteMapping(codeToDelete);
      if (mapping?.shortCode === codeToDelete) {
        setMapping(null);
      }
      loadData();
    }
  };

  const StatCard = ({ title, value, icon: Icon, subtitle }: {
    title: string;
    value: string | number;
    icon: React.ElementType;
    subtitle?: string;
  }) => (
    <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl p-6">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-white/80 text-sm font-medium">{title}</h3>
        <Icon className="w-5 h-5 text-white/60" />
      </div>
      <p className="text-2xl font-bold text-white">{value}</p>
      {subtitle && <p className="text-white/60 text-sm mt-1">{subtitle}</p>}
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto">
      <div className="text-center mb-8">
        <div className="flex items-center justify-center mb-4">
          <button
            onClick={onBack}
            className="absolute left-0 bg-white/20 hover:bg-white/30 text-white p-2 rounded-full transition-all duration-200"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="bg-white/20 backdrop-blur-md p-3 rounded-full">
            <BarChart3 className="w-8 h-8 text-white" />
          </div>
        </div>
        <h1 className="text-4xl font-bold text-white mb-2">URL Analytics</h1>
        <p className="text-white/80 text-lg">Track performance and engagement metrics</p>
      </div>

      {!shortCode && (
        <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-6 mb-8">
          <form onSubmit={handleSearch} className="flex space-x-4">
            <input
              type="text"
              value={searchCode}
              onChange={(e) => setSearchCode(e.target.value)}
              placeholder="Enter short code (e.g., abc123)"
              className="flex-1 px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-white/30"
            />
            <button
              type="submit"
              className="bg-white text-blue-600 font-semibold px-6 py-3 rounded-xl hover:bg-white/90 transition-all duration-200"
            >
              View Stats
            </button>
          </form>
        </div>
      )}

      {notFound && (
        <div className="bg-red-500/20 border border-red-500/30 rounded-xl p-6 text-center">
          <p className="text-white">Short URL not found. Please check the code and try again.</p>
        </div>
      )}

      {mapping && (
        <div className="space-y-6">
          <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-8">
            <div className="flex items-start justify-between mb-6">
              <div className="flex-1">
                <h2 className="text-xl font-bold text-white mb-2">Short URL Details</h2>
                <p className="text-white/80 font-mono text-sm break-all mb-4">
                  {window.location.origin}/{mapping.shortCode}
                </p>
                <div className="bg-white/10 border border-white/20 rounded-lg p-3">
                  <p className="text-white/60 text-xs uppercase tracking-wide mb-1">Original URL</p>
                  <a
                    href={mapping.originalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-white text-sm break-all hover:text-blue-300 transition-colors duration-200 flex items-center"
                  >
                    {mapping.originalUrl}
                    <ExternalLink className="w-4 h-4 ml-2 flex-shrink-0" />
                  </a>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <StatCard
                title="Total Clicks"
                value={mapping.clickCount}
                icon={MousePointer}
                subtitle="All-time clicks"
              />
              <StatCard
                title="Created"
                value={getRelativeTime(mapping.createdAt)}
                icon={Calendar}
                subtitle={formatDate(mapping.createdAt)}
              />
              <StatCard
                title="Last Clicked"
                value={mapping.lastClicked ? getRelativeTime(mapping.lastClicked) : 'Never'}
                icon={BarChart3}
                subtitle={mapping.lastClicked ? formatDate(mapping.lastClicked) : 'No clicks yet'}
              />
            </div>
          </div>
        </div>
      )}

      {!shortCode && allMappings.length > 0 && (
        <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-6">
          <h2 className="text-xl font-bold text-white mb-6">Recent Short URLs</h2>
          <div className="space-y-4">
            {allMappings.slice(0, 10).map((item) => (
              <div
                key={item.id}
                className="bg-white/10 border border-white/20 rounded-xl p-4 hover:bg-white/15 transition-all duration-200"
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                    <p className="text-white font-mono text-sm mb-1">
                      /{item.shortCode}
                    </p>
                    <p className="text-white/70 text-sm truncate">
                      {item.originalUrl}
                    </p>
                    <div className="flex items-center space-x-4 mt-2 text-xs text-white/50">
                      <span>{item.clickCount} clicks</span>
                      <span>Created {getRelativeTime(item.createdAt)}</span>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2 ml-4">
                    <button
                      onClick={() => {
                        setSearchCode(item.shortCode);
                        setMapping(item);
                        setNotFound(false);
                      }}
                      className="bg-blue-500/20 hover:bg-blue-500/30 text-white px-3 py-1 rounded-lg text-sm transition-all duration-200"
                    >
                      View Stats
                    </button>
                    <button
                      onClick={() => handleDelete(item.shortCode)}
                      className="bg-red-500/20 hover:bg-red-500/30 text-white px-3 py-1 rounded-lg text-sm transition-all duration-200"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}