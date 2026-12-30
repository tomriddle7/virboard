'use client';

import { useState, useMemo, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import BottomDrawer from '@/components/BottomDrawer';
import type { DrawerDataType } from '@/components/BottomDrawer';
import DetailPopup from '@/components/DetailPopup';
import { Navigation } from 'lucide-react';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';
import type { VtuberEvent } from '@/types/Event';
import { useAtomValue } from 'jotai';
import { filteredEventsAtom } from '@/store/atoms';

const markerIconUrl = typeof markerIcon === 'string' ? markerIcon : markerIcon.src;
const markerShadowUrl = typeof markerShadow === 'string' ? markerShadow : markerShadow.src;

const DefaultIcon = L.icon({
  iconUrl: markerIconUrl,
  shadowUrl: markerShadowUrl,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});
L.Marker.prototype.options.icon = DefaultIcon;

function LocateButton() {
  const { t } = useTranslation();
  const map = useMap();

  return (
    <div className="absolute top-[90px] left-[10px] z-1000">
      <button
        onClick={() => map.locate({ setView: false })}
        className="box-content w-[30px] h-[30px] flex items-center justify-center bg-white bg-clip-padding rounded border-2 border-black/20! hover:bg-gray-100 transition-colors focus:outline-none group cursor-pointer"
        title={t('map.find_my_location')}
      >
        <Navigation className="w-[18px] h-[18px] text-black fill-blue-500/10 group-hover:fill-blue-500/30" />
      </button>
    </div>
  );
}

function LocationController() {
  const { t } = useTranslation();
  const map = useMap();
  const [position, setPosition] = useState<L.LatLng | null>(null);

  useEffect(() => {
    map.locate().on('locationfound', function (e) {
      setPosition(e.latlng);
      map.flyTo(e.latlng, 14, { animate: true, duration: 1.5 });
    });

    return () => {
      map.off('locationfound');
    };
  }, [map]);

  return position === null ? null : (
    <Marker position={position}>
      <Popup>
        <span className="font-bold text-blue-600">{t('map.my_location')}</span>
      </Popup>
    </Marker>
  );
}

export default function EventMapView() {
  const { t } = useTranslation();
  const baseFilteredEvents = useAtomValue(filteredEventsAtom);

  const today = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }, []);

  const [drawerData, setDrawerData] = useState<DrawerDataType | null>(null);
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [currentSpecificLocation, setCurrentSpecificLocation] = useState<string | null>(null);

  const filteredEvents = useMemo(() => {
    return baseFilteredEvents.filter((event) => {
      if (!event.end) return true;
      const startDate = new Date(event.start);
      const endDate = new Date(event.end);
      return startDate <= today && today <= endDate && event.status === 'ongoing';
    });
  }, [baseFilteredEvents, today]);

  const groupedEvents = useMemo(() => {
    const groups: Record<
      string,
      { locationName: string; lat: number; lng: number; events: VtuberEvent[] }
    > = {};

    filteredEvents.forEach((event) => {
      if (!event.latitude || !event.longitude) return;

      const locArray = (event.location || '').split('|').map((s) => s.trim());
      const latArray = String(event.latitude)
        .split('|')
        .map((s) => parseFloat(s.trim()));
      const lngArray = String(event.longitude)
        .split('|')
        .map((s) => parseFloat(s.trim()));

      const minLength = Math.min(latArray.length, lngArray.length);

      for (let i = 0; i < minLength; i++) {
        const lat = latArray[i];
        const lng = lngArray[i];

        if (isNaN(lat) || isNaN(lng)) continue;

        const key = `${lat},${lng}`;

        if (!groups[key]) {
          groups[key] = {
            locationName: locArray[i] || locArray[0] || t('map.no_address'),
            lat,
            lng,
            events: [],
          };
        }
        groups[key].events.push(event);
      }
    });

    return Object.values(groups);
  }, [filteredEvents, t]);

  const position: [number, number] = [37.5665, 126.978];

  return (
    <main className="w-full flex-1 flex flex-col overflow-hidden border border-gray-200 dark:border-gray-700 shadow-sm">
      <section className="flex-1 flex flex-col min-h-0">
        <MapContainer
          center={position}
          zoom={13}
          scrollWheelZoom={true}
          className="w-full flex-1 z-0"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <LocationController />
          <LocateButton />

          {groupedEvents.map((group, index) => (
            <Marker
              key={`marker-${index}`}
              position={[group.lat, group.lng]}
              eventHandlers={{
                click: () => {
                  setDrawerData({
                    location: group.locationName,
                    events: group.events,
                  });
                },
              }}
            />
          ))}
        </MapContainer>

        <BottomDrawer
          drawerData={drawerData}
          onClose={() => setDrawerData(null)}
          onEventClick={(id) => {
            setSelectedEventId(id);
            setCurrentSpecificLocation(drawerData?.location || t('map.no_address'));
          }}
        />

        {selectedEventId && (
          <DetailPopup
            eventId={selectedEventId}
            specificLocation={currentSpecificLocation || undefined}
            closeModal={() => {
              setSelectedEventId(null);
              setCurrentSpecificLocation(null);
            }}
          />
        )}
      </section>
    </main>
  );
}
