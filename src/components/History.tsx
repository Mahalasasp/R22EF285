import React, { useState, useEffect } from 'react';
import { History as HistoryIcon, Trash2, BarChart3, Copy, Check } from 'lucide-react';
import { urlStorage, UrlMapping } from '../utils/storage';
import { logger, LogEntry } from '../utils/logger';
import { getRelativeTime, formatDate, getShortUrl } from '../utils/url';

interface HistoryProps {
  onViewStats: (shortCode: string) => void;
}

export function History({ onViewStats }: HistoryProps) {
  const [mappings, setMappings] = useState<UrlMapping[]>([]);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [activeTab, setActiveTab] = useState<'urls' | 'logs'>('urls');
  const [copiedId, setCopiedId] = useState<string>('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    setMappings(urlStorage.getAllMappings());
    setLogs(logger.getLogs());
  };

  const handleDelete = (shortCode: string) => {
    if (confirm('Are you sure you want to delete this short URL?')) {
      urlStorage.deleteMapping(shortCode);
      loadData();
    }
  };

  const copyToClipboard = async (shortCode: string) => {
    try {
      const shortUrl = getShortUrl(shortCode);
      await navigator.clipboard.writeText(shortUrl);
      setCopiedId(shortCode);
      setTimeout(() => setCopiedId(''), 2000);
      logger.info('Short URL copied from history', { shortCode });
    } catch (err) {
      logger.error('Failed to copy to clipboard', { error: err });
    }
  };

  const clearAllLogs = () => {
    if (confirm('Are you sure you want to clear all logs?')) {
      logger.clearLogs();
      setLogs([]);
    }
  };

  const getLogLevelColor = (level: LogEntry['level']) => {
    switch (level) {
      case 'success': return 'bg-green-500/20 text-green-300 border-green-500/30';
      case 'warning': return 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30';
      case 'error': return 'bg-red-500/20 text-red-300 border-red-500/30';
      default: return 'bg-blue-500/20 text-blue-300 border-blue-500/30';
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="text-center mb-8">
        <div className="flex items-center justify-center mb-4">
          <div className="bg-white/20 backdrop-blur-md p-3 rounded-full">
            <HistoryIcon className="w-8 h-8 text-white" />
          </div>
        </div>
        <h1 className="text-4xl font-bold text-white mb-2">History & Logs</h1>
        <p className="text-white/80 text-lg">View your shortened URLs and activity logs</p>
      </div>

      <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl overflow-hidden">
        <div className="flex border-b border-white/20">
          <button
            onClick={() => setActiveTab('urls')}
            className={`flex-1 px-6 py-4 text-sm font-medium transition-all duration-200 ${
              activeTab === 'urls'
                ? 'text-white bg-white/10'
                : 'text-white/70 hover:text-white hover:bg-white/5'
            }`}
          >
            Short URLs ({mappings.length})
          </button>
          <button
            onClick={() => setActiveTab('logs')}
            className={`flex-1 px-6 py-4 text-sm font-medium transition-all duration-200 ${
              activeTab === 'logs'
                ? 'text-white bg-white/10'
                : 'text-white/70 hover:text-white hover:bg-white/5'
            }`}
          >
            Activity Logs ({logs.length})
          </button>
        </div>

        <div className="p-6">
          {activeTab === 'urls' ? (
            <div className="space-y-4">
              {mappings.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-white/60 text-lg">No short URLs created yet</p>
                  <p className="text-white/40 text-sm mt-2">Start by shortening your first URL!</p>
                </div>
              ) : (
                mappings.map((mapping) => (
                  <div
                    key={mapping.id}
                    className="bg-white/10 border border-white/20 rounded-xl p-6 hover:bg-white/15 transition-all duration-200"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-2 mb-2">
                          <p className="text-white font-mono text-lg">/{mapping.shortCode}</p>
                          <button
                            onClick={() => copyToClipboard(mapping.shortCode)}
                            className="text-white/60 hover:text-white transition-colors duration-200"
                            title="Copy short URL"
                          >
                            {copiedId === mapping.shortCode ? 
                              <Check className="w-4 h-4" /> : 
                              <Copy className="w-4 h-4" />
                            }
                          </button>
                        </div>
                        <p className="text-white/70 text-sm mb-3 break-all">
                          {mapping.originalUrl}
                        </p>
                        <div className="flex items-center space-x-6 text-xs text-white/50">
                          <span className="flex items-center">
                            <MousePointer className="w-3 h-3 mr-1" />
                            {mapping.clickCount} clicks
                          </span>
                          <span className="flex items-center">
                            <Calendar className="w-3 h-3 mr-1" />
                            Created {getRelativeTime(mapping.createdAt)}
                          </span>
                          {mapping.lastClicked && (
                            <span>Last clicked {getRelativeTime(mapping.lastClicked)}</span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center space-x-2 ml-4">
                        <button
                          onClick={() => onViewStats(mapping.shortCode)}
                          className="bg-blue-500/20 hover:bg-blue-500/30 text-white px-3 py-2 rounded-lg text-sm transition-all duration-200 flex items-center space-x-1"
                        >
                          <BarChart3 className="w-4 h-4" />
                          <span>Stats</span>
                        </button>
                        <button
                          onClick={() => handleDelete(mapping.shortCode)}
                          className="bg-red-500/20 hover:bg-red-500/30 text-white p-2 rounded-lg transition-all duration-200"
                          title="Delete short URL"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold text-white">Activity Logs</h3>
                {logs.length > 0 && (
                  <button
                    onClick={clearAllLogs}
                    className="bg-red-500/20 hover:bg-red-500/30 text-white px-4 py-2 rounded-lg text-sm transition-all duration-200"
                  >
                    Clear All Logs
                  </button>
                )}
              </div>
              
              {logs.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-white/60 text-lg">No activity logs yet</p>
                  <p className="text-white/40 text-sm mt-2">Logs will appear as you use the application</p>
                </div>
              ) : (
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {logs.map((log) => (
                    <div
                      key={log.id}
                      className={`border rounded-lg p-4 ${getLogLevelColor(log.level)}`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <p className="font-medium text-sm">{log.message}</p>
                          {log.data && (
                            <pre className="text-xs mt-2 opacity-80 font-mono">
                              {JSON.stringify(log.data, null, 2)}
                            </pre>
                          )}
                        </div>
                        <div className="text-right text-xs opacity-70 ml-4">
                          <p>{formatDate(log.timestamp)}</p>
                          <p className="uppercase font-medium">{log.level}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}