'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useGoogleLogin, googleLogout } from '@react-oauth/google';
import { useTranslation } from 'react-i18next';
import {
  X,
  Moon,
  Sun,
  Globe,
  House,
  Heart,
  Map,
  Pill,
  Loader2,
  GraduationCap,
  UserMinus,
} from 'lucide-react';
import { useAtom, useSetAtom } from 'jotai';
import {
  themeAtom,
  favoritesAtom,
  accessTokenAtom,
  driveFileIdAtom,
  userInfoAtom,
  showInactiveAtom,
  showGraduatedAtom,
} from '@/store/atoms';
import { findFavoritesFileId, readFavorites } from '@/services/googleDrive';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  const { t, i18n } = useTranslation();
  const pathname = usePathname();

  const [, setFavorites] = useAtom(favoritesAtom);
  const [accessToken, setAccessToken] = useAtom(accessTokenAtom);
  const [userInfo, setUserInfo] = useAtom(userInfoAtom);
  const setDriveFileId = useSetAtom(driveFileIdAtom);

  const [showInactive, setShowInactive] = useAtom(showInactiveAtom);
  const [showGraduated, setShowGraduated] = useAtom(showGraduatedAtom);

  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const [theme, setTheme] = useAtom(themeAtom);
  const isDarkMode = theme === 'dark';

  const toggleDarkMode = () => {
    setTheme(isDarkMode ? 'light' : 'dark');
  };

  const login = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      const token = tokenResponse.access_token;
      setAccessToken(token);
      setIsLoggingIn(true);

      try {
        const userInfoRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
          headers: { Authorization: `Bearer ${token}` },
        });
        const userData = await userInfoRes.json();
        setUserInfo({ name: userData.name, picture: userData.picture });

        const fileId = await findFavoritesFileId(token);
        setDriveFileId(fileId);
        if (fileId) {
          const savedFavorites = await readFavorites(fileId, token);
          if (Array.isArray(savedFavorites)) setFavorites(savedFavorites);
        }
      } catch (error) {
        console.error('로그인 처리 중 오류:', error);
      } finally {
        setIsLoggingIn(false);
      }
    },
    scope:
      'https://www.googleapis.com/auth/drive.appdata https://www.googleapis.com/auth/userinfo.profile',
  });

  const handleLogout = () => {
    googleLogout();
    setAccessToken(null);
    setDriveFileId(null);
    setUserInfo(null);
  };

  const navItems = [
    {
      href: '/',
      label: t('common.home'),
      active: pathname === '/',
      Icon: House,
    },
    {
      href: '/map',
      label: t('common.map'),
      active: pathname === '/map',
      Icon: Map,
    },
    {
      href: '/streamer',
      label: t('common.favorites'),
      active: pathname === '/streamer',
      Icon: Heart,
    },
    {
      href: '/naming/appraisal',
      label: `${t('common.appraisal')}(βετα)`,
      active: pathname === '/naming/appraisal' || pathname === '/appraisal',
      Icon: Pill,
    },
  ];

  return (
    <>
      <div
        className={`fixed inset-0 bg-black/50 z-40 transition-opacity duration-300 ${isOpen ? 'opacity-100 visible' : 'opacity-0 invisible'}`}
        onClick={onClose}
      />

      <aside
        className={`pt-[env(safe-area-inset-top)] fixed top-0 left-0 h-full w-80 bg-white dark:bg-gray-900 shadow-2xl z-50 transform transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : '-translate-x-full'} overflow-y-auto`}
      >
        <div className="p-6">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <img
                src={accessToken && userInfo ? userInfo.picture : '/images/platforms/google.svg'}
                alt="profile"
                className="w-12 h-12 rounded-full border border-gray-100 dark:border-gray-700"
              />
              <div>
                {accessToken ? (
                  <>
                    {userInfo && (
                      <p className="font-bold text-gray-800 dark:text-gray-100 truncate max-w-[150px]">
                        {userInfo.name}
                      </p>
                    )}
                    <button
                      onClick={handleLogout}
                      className="text-xs text-gray-400 hover:text-red-500 transition-colors"
                    >
                      {t('common.sign_out')}
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() => login()}
                    className="text-base text-blue-500 hover:underline flex items-center gap-1"
                  >
                    {isLoggingIn && <Loader2 className="w-3 h-3 animate-spin" />}
                    {t('common.google_sign_in')}
                  </button>
                )}
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-full text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
            >
              <X />
            </button>
          </div>

          <div className="mb-8">
            {navItems.map(({ href, label, active, Icon }) => (
              <Link
                key={href}
                href={href}
                onClick={onClose}
                className={`flex items-center gap-2 mb-5 font-semibold px-2 transition-colors ${active ? 'text-gray-900 dark:text-white' : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'}`}
              >
                <Icon
                  className={`w-5 h-5 transition-colors ${active ? 'text-gray-900 fill-gray-900/30 dark:text-white dark:fill-white/40' : 'text-gray-500 fill-transparent'}`}
                />
                {label}
              </Link>
            ))}
          </div>

          <div className="border-t dark:border-gray-800 pt-6 space-y-6">
            <p className="text-xs font-bold text-gray-400 dark:text-gray-500 px-2">
              {t('common.settings')}
            </p>

            <div className="flex items-center justify-between px-2">
              <div className="flex items-center gap-3 text-gray-700 dark:text-gray-300 text-sm font-medium">
                {isDarkMode ? (
                  <Moon className="w-5 h-5 text-indigo-400" />
                ) : (
                  <Sun className="w-5 h-5 text-orange-400" />
                )}
                {t('common.dark_mode')}
              </div>
              <button
                onClick={toggleDarkMode}
                className={`w-12 h-6 rounded-full p-1 flex items-center transition-colors duration-300 ${isDarkMode ? 'bg-indigo-500' : 'bg-gray-300'}`}
              >
                <div
                  className={`w-4 h-4 rounded-full bg-white transform transition-transform duration-300 ${isDarkMode ? 'translate-x-6' : 'translate-x-0'}`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between px-2">
              <div className="flex items-center gap-3 text-gray-700 dark:text-gray-300 text-sm font-medium">
                <GraduationCap className="w-5 h-5 text-purple-500" />
                {t('common.show_graduated')}
              </div>
              <button
                onClick={() => setShowGraduated(!showGraduated)}
                className={`w-12 h-6 rounded-full p-1 flex items-center transition-colors duration-300 ${showGraduated ? 'bg-purple-500' : 'bg-gray-300'}`}
              >
                <div
                  className={`w-4 h-4 rounded-full bg-white transform transition-transform duration-300 ${showGraduated ? 'translate-x-6' : 'translate-x-0'}`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between px-2">
              <div className="flex items-center gap-3 text-gray-700 dark:text-gray-300 text-sm font-medium">
                <UserMinus className="w-5 h-5 text-red-400" />
                {t('common.show_inactive')}
              </div>
              <button
                onClick={() => setShowInactive(!showInactive)}
                className={`w-12 h-6 rounded-full p-1 flex items-center transition-colors duration-300 ${showInactive ? 'bg-red-400' : 'bg-gray-300'}`}
              >
                <div
                  className={`w-4 h-4 rounded-full bg-white transform transition-transform duration-300 ${showInactive ? 'translate-x-6' : 'translate-x-0'}`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between px-2">
              <div className="flex items-center gap-3 text-gray-700 dark:text-gray-300 text-sm font-medium">
                <Globe className="w-5 h-5 text-green-500" />
                {t('common.language')}
              </div>
              <select
                value={i18n.language.split('-')[0]}
                onChange={(e) => i18n.changeLanguage(e.target.value)}
                className="bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block p-2 outline-none cursor-pointer"
              >
                <option value="ko">한국어</option>
                <option value="en">English</option>
                <option value="ja">日本語</option>
              </select>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
