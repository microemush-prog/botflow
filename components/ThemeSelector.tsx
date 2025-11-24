import React from 'react';
import { Palette, Check } from 'lucide-react';
import { THEMES, Theme } from '../constants';
import { twMerge } from 'tailwind-merge';

interface ThemeSelectorProps {
  currentTheme: Theme;
  onThemeChange: (theme: Theme) => void;
}

const ThemeSelector: React.FC<ThemeSelectorProps> = ({ currentTheme, onThemeChange }) => {
  const [isOpen, setIsOpen] = React.useState(false);

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="p-2 hover:bg-gray-800 text-gray-400 hover:text-white rounded-lg transition-colors"
        title="Change Color Theme"
      >
        <Palette size={20} />
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
          <div className="absolute right-0 top-full mt-2 w-48 bg-gray-900 border border-gray-700 rounded-xl shadow-xl z-50 p-2 animate-in fade-in slide-in-from-top-2 duration-200">
            <div className="text-xs font-bold text-gray-500 uppercase px-2 py-1 mb-1">Select Theme</div>
            <div className="space-y-1">
              {Object.values(THEMES).map((theme) => (
                <button
                  key={theme.id}
                  onClick={() => {
                    onThemeChange(theme);
                    setIsOpen(false);
                  }}
                  className={twMerge(
                    "w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors",
                    currentTheme.id === theme.id 
                      ? "bg-gray-800 text-white" 
                      : "text-gray-400 hover:bg-gray-800 hover:text-gray-200"
                  )}
                >
                  <div className="flex items-center gap-2">
                    <div className={`w-3 h-3 rounded-full bg-${theme.accent}-500`} />
                    {theme.label}
                  </div>
                  {currentTheme.id === theme.id && <Check size={14} className="text-emerald-500" />}
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default ThemeSelector;