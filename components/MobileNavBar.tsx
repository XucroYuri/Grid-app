
import React, { useState, useRef, useEffect } from 'react';
import { useTranslation } from '../i18n';
import { Language } from '../types';
import { useHeaderInteraction } from '../hooks/ui/useHeaderInteraction';

interface MobileNavBarProps {
  lang: Language;
  onToggleScript: () => void;
  onToggleShots: () => void;
  onToggleAssets: () => void;
  isScriptOpen: boolean;
  isShotsOpen: boolean;
  isAssetManagerOpen?: boolean;
}

export const MobileNavBar: React.FC<MobileNavBarProps> = ({
  lang,
  onToggleScript,
  onToggleShots,
  onToggleAssets,
  isScriptOpen,
  isShotsOpen,
  isAssetManagerOpen
}) => {
  const t = useTranslation(lang);
  const { modules } = useHeaderInteraction(); // Reuse module definitions
  
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    };
    if (isMenuOpen) document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isMenuOpen]);

  // Reusable Nav Item Component (Material 3 Style)
  const NavItem = ({ 
    isActive, 
    onClick, 
    label, 
    iconPath,
    activeIconPath // Optional alternate icon path for active state if needed
  }: { 
    isActive: boolean; 
    onClick: () => void; 
    label: string; 
    iconPath: string;
    activeIconPath?: string;
  }) => (
    <button 
      onClick={onClick}
      className="group flex flex-col items-center justify-center w-full gap-1 h-full min-w-[64px]"
    >
      <div className={`
        h-8 w-16 rounded-full flex items-center justify-center transition-all duration-300 ease-out
        ${isActive 
          ? 'bg-[var(--md-sys-color-secondary-container)] text-[var(--md-sys-color-on-secondary-container)]' 
          : 'bg-transparent text-[var(--md-sys-color-on-surface-variant)] group-hover:bg-[var(--md-sys-color-surface-container-high)]'
        }
      `}>
        <svg className={`w-5 h-5 transition-transform duration-200 ${isActive ? 'scale-100' : 'scale-90 group-active:scale-95'}`} fill={isActive ? "currentColor" : "none"} viewBox="0 0 24 24" stroke="currentColor" strokeWidth={isActive ? 0 : 2}>
           {isActive ? (
               <path d={activeIconPath || iconPath} />
           ) : (
               <path strokeLinecap="round" strokeLinejoin="round" d={iconPath} />
           )}
        </svg>
      </div>
      <span className={`text-[11px] leading-tight transition-colors duration-200 ${isActive ? 'font-bold text-[var(--md-sys-color-on-surface)]' : 'font-medium text-[var(--md-sys-color-on-surface-variant)]'}`}>
        {label}
      </span>
    </button>
  );

  return (
    <div 
      className="fixed bottom-0 left-0 right-0 bg-[var(--md-sys-color-surface-container-low)] border-t border-[var(--md-sys-color-outline-variant)] z-50 px-2 lg:hidden transition-transform duration-300 shadow-[0_-4px_20px_-10px_rgba(0,0,0,0.1)]"
      style={{ 
        paddingBottom: 'env(safe-area-inset-bottom)',
        height: 'calc(80px + env(safe-area-inset-bottom))'
      }}
    >
      <div className="flex items-center justify-around h-[80px] max-w-md mx-auto">
        
        {/* 1. Script */}
        <NavItem 
          isActive={isScriptOpen}
          onClick={onToggleScript}
          label="Script"
          iconPath="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
          activeIconPath="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
        />

        {/* 2. Shot List - Updated to Grid Icon */}
        <NavItem 
          isActive={isShotsOpen}
          onClick={onToggleShots}
          label="Shots"
          iconPath="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"
          activeIconPath="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"
        />

        {/* 3. Assets */}
        <NavItem 
          isActive={!!isAssetManagerOpen}
          onClick={onToggleAssets}
          label="Assets"
          iconPath="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
          activeIconPath="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
        />

        {/* 4. Menu / More - Updated to use old Shots Icon (Lines) */}
        <div className="relative h-full" ref={menuRef}>
            <button 
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="group flex flex-col items-center justify-center w-full gap-1 h-full min-w-[64px]"
            >
                <div className={`
                    h-8 w-16 rounded-full flex items-center justify-center transition-all duration-300 ease-out
                    ${isMenuOpen 
                    ? 'bg-[var(--md-sys-color-secondary-container)] text-[var(--md-sys-color-on-secondary-container)]' 
                    : 'bg-transparent text-[var(--md-sys-color-on-surface-variant)] group-hover:bg-[var(--md-sys-color-surface-container-high)]'
                    }
                `}>
                    <svg className="w-5 h-5" fill={isMenuOpen ? "currentColor" : "none"} viewBox="0 0 24 24" stroke="currentColor" strokeWidth={isMenuOpen ? 0 : 2}>
                        {isMenuOpen ? (
                            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                        ) : (
                            <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                        )}
                    </svg>
                </div>
                <span className={`text-[11px] leading-tight transition-colors duration-200 ${isMenuOpen ? 'font-bold text-[var(--md-sys-color-on-surface)]' : 'font-medium text-[var(--md-sys-color-on-surface-variant)]'}`}>
                    Menu
                </span>
            </button>

            {/* Modules Popup Menu - Anchored Above */}
            {isMenuOpen && (
                <div className="absolute bottom-full right-0 mb-4 w-64 bg-[var(--md-sys-color-surface)] border border-[var(--md-sys-color-outline-variant)] rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 origin-bottom-right flex flex-col p-2 z-[60]">
                    <div className="px-3 py-2 text-[10px] font-bold text-[var(--md-sys-color-outline)] uppercase tracking-widest border-b border-[var(--md-sys-color-outline-variant)] mb-1">
                        Modules
                    </div>
                    {modules.map((mod) => (
                        <button
                            key={mod.id}
                            disabled={mod.disabled}
                            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all ${
                                mod.active 
                                ? 'bg-[var(--md-sys-color-secondary-container)] text-[var(--md-sys-color-on-secondary-container)]' 
                                : 'text-[var(--md-sys-color-on-surface-variant)] hover:text-[var(--md-sys-color-on-surface)] hover:bg-[var(--md-sys-color-surface-container-high)]'
                            } ${mod.disabled ? 'opacity-40 cursor-not-allowed' : ''}`}
                        >
                            {mod.icon && (
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d={mod.icon} />
                                </svg>
                            )}
                            <span>{mod.label}</span>
                        </button>
                    ))}
                </div>
            )}
        </div>
      </div>
    </div>
  );
};
