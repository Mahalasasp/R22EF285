import React from 'react';
import { Link, History, BarChart3 } from 'lucide-react';

interface NavigationProps {
  currentPage: 'shortener' | 'stats' | 'history';
  onPageChange: (page: 'shortener' | 'stats' | 'history') => void;
}

export function Navigation({ currentPage, onPageChange }: NavigationProps) {
  const navItems = [
    { id: 'shortener' as const, label: 'Shortener', icon: Link },
    { id: 'stats' as const, label: 'Analytics', icon: BarChart3 },
    { id: 'history' as const, label: 'History', icon: History }
  ];

  return (
    <nav className="bg-white/10 backdrop-blur-md border border-white/20 rounded-full p-2 mb-8">
      <div className="flex space-x-1">
        {navItems.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => onPageChange(id)}
            className={`
              flex items-center space-x-2 px-4 py-2 rounded-full font-medium text-sm
              transition-all duration-200 ease-in-out
              ${currentPage === id
                ? 'bg-white text-blue-600 shadow-md'
                : 'text-white hover:bg-white/10 hover:text-white'
              }
            `}
          >
            <Icon className="w-4 h-4" />
            <span>{label}</span>
          </button>
        ))}
      </div>
    </nav>
  );
}