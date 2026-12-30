'use client';

import { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Menu } from 'lucide-react';
import Sidebar from '@/components/Sidebar';
import { useAtom, useSetAtom } from 'jotai';
import { selectedAgencyKeyAtom, submitModalOpenAtom, agencyMap } from '@/store/atoms';

function CalenderHeader() {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (isOpen && dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const [selectedKey, setSelectedKey] = useAtom(selectedAgencyKeyAtom);
  const setSubmitOpen = useSetAtom(submitModalOpenAtom);

  const handleSelect = (key: string) => {
    setSelectedKey(key);
    setIsOpen(false);
  };

  return (
    <header className="bg-[#266ba1] px-4 flex justify-between items-center pt-[env(safe-area-inset-top)]">
      <div className="flex items-center gap-4 py-2">
        <button
          onClick={() => setIsSidebarOpen(true)}
          className="p-2 -ml-2 rounded-xl hover:bg-white/20 text-white transition-colors"
        >
          <Menu className="w-6 h-6" />
        </button>

        <div className="relative text-2xl font-bold" ref={dropdownRef}>
          <button
            className="flex items-baseline focus:outline-none"
            onClick={() => setIsOpen(!isOpen)}
          >
            <span className="text-white flex items-center underline">{selectedKey}</span>
            <span className="text-[#e8b2bf]">
              board <span className="text-sm text-white">▾</span>
            </span>
          </button>

          {isOpen && (
            <ul className="absolute left-0 top-full mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-50 text-base font-normal">
              {Array.from(agencyMap.entries()).map(([key, value]) => (
                <li key={key}>
                  <button
                    className="w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-100"
                    onClick={() => handleSelect(key)}
                  >
                    {value}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
      <button
        className="vir-secondary-btn vir-small-btn bg-white dark:bg-gray-700"
        onClick={() => setSubmitOpen(true)}
      >
        {t('common.report')}
      </button>

      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
    </header>
  );
}

export default CalenderHeader;
