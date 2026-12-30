'use client';

import dynamic from 'next/dynamic';

const EventMapView = dynamic(() => import('@/components/pages/EventMapView'), {
  ssr: false,
});

export default function EventMapLoader() {
  return <EventMapView />;
}
