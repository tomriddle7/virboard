'use client';

import { Drawer } from 'vaul';
import { useTranslation } from 'react-i18next';
import EventBadges from '@/components/EventBadges';
import type { VtuberEvent } from '@/types/Event';

export interface DrawerDataType {
  date?: Date;
  location?: string;
  events: VtuberEvent[];
}

interface BottomDrawerProps {
  drawerData: DrawerDataType | null;
  onClose: () => void;
  onEventClick: (eventId: string) => void;
}

function BottomDrawer({ drawerData, onClose, onEventClick }: BottomDrawerProps) {
  const { t } = useTranslation();

  const renderTitle = () => {
    if (!drawerData) return '';
    if (drawerData.location) return drawerData.location.split('|').join(', ');
    if (drawerData.date) {
      const month = drawerData.date.getMonth() + 1;
      const day = drawerData.date.getDate();
      return t('drawer.title', { month, day });
    }
    return '';
  };

  return (
    <Drawer.Root
      open={!!drawerData}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 bg-black/50 z-50 transition-opacity" />

        <Drawer.Content className="fixed bottom-0 left-0 right-0 z-51 bg-white dark:bg-gray-900 flex flex-col rounded-t-[24px] shadow-2xl mt-24 max-h-[70vh]">
          <div className="p-4 bg-transparent rounded-t-[24px] flex justify-center w-full">
            <div className="w-12 h-1.5 bg-gray-300 dark:bg-gray-700 rounded-full" />
          </div>

          <div className="px-6 pb-12 flex flex-col overflow-y-auto">
            <Drawer.Title className="text-xl font-bold mb-4 text-gray-800 dark:text-gray-100">
              {renderTitle()}
            </Drawer.Title>

            <Drawer.Description className="sr-only">{t('drawer.desc')}</Drawer.Description>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {drawerData?.events.map((event) => (
                <div
                  key={event.id}
                  onClick={() => onEventClick(event.id)}
                  className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm cursor-pointer hover:shadow-lg transition active:scale-[0.98] overflow-hidden group border border-gray-100 dark:border-gray-700 flex flex-col"
                >
                  <div className="relative w-full aspect-video shrink-0 bg-gray-200 dark:bg-gray-700 overflow-hidden">
                    {event.thumbnail ? (
                      <img
                        src={event.thumbnail}
                        alt={event.title}
                        className="absolute inset-0 w-full h-full object-cover"
                      />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center text-gray-400 text-sm">
                        {t('drawer.preparing_thumbnail')}
                      </div>
                    )}

                    <EventBadges
                      type={event.type}
                      color={event.color}
                      status={event.status}
                      size="sm"
                      className="absolute top-2 left-2 z-10"
                    />
                  </div>

                  <div className="p-3 sm:p-4 flex flex-col flex-grow">
                    <h3 className="font-bold text-gray-800 dark:text-gray-100 text-sm mb-2 line-clamp-2">
                      {event.title}
                    </h3>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}

export default BottomDrawer;
