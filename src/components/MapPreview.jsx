import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { GoogleMap, Marker } from '@react-google-maps/api';
import { authenticatedFetch } from '../utils/api';
import { useT } from '../i18n/I18nProvider';
import { diffColor } from './MapSearch';
import '../styles/MapPreview.css';

const MAP_STYLE = { width: '100%', height: '100%' };
const FALLBACK_CENTER = { lat: 44.0, lng: 20.9 }; // Srbija

// Tamna paleta da se mapa uklopi u dizajn (#0b0f0d / zelena).
const DARK_STYLES = [
  { elementType: 'geometry', stylers: [{ color: '#18211b' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#7d917f' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#0b0f0d' }] },
  { featureType: 'poi', stylers: [{ visibility: 'off' }] },
  { featureType: 'transit', stylers: [{ visibility: 'off' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#2a352d' }] },
  { featureType: 'road', elementType: 'labels', stylers: [{ visibility: 'off' }] },
  { featureType: 'administrative', elementType: 'geometry.stroke', stylers: [{ color: '#3a4a3d' }] },
  { featureType: 'landscape.natural', elementType: 'geometry', stylers: [{ color: '#1c2a20' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#0e1a1f' }] },
];

// Mapa je samo pregled — bez kontrola i gestova; klik bilo gde otvara /map-search.
const PREVIEW_OPTIONS = {
  disableDefaultUI: true,
  gestureHandling: 'none',
  keyboardShortcuts: false,
  clickableIcons: false,
  styles: DARK_STYLES,
};

/**
 * Umanjena mapa sa pinovima svih ruta — ulaz u "Pretragu na mapi".
 * Zahteva prijavu (/routes/map_pins je iza autentikacije).
 */
export default function MapPreview() {
  const { t } = useT();
  const mapRef = useRef(null);
  const [pins, setPins] = useState([]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await authenticatedFetch('/routes/map_pins');
        if (!cancelled) setPins(Array.isArray(data?.data) ? data.data : []);
      } catch { /* pregled radi i bez pinova */ }
    })();
    return () => { cancelled = true; };
  }, []);

  const fit = useCallback(() => {
    const map = mapRef.current;
    if (!map || !window.google || pins.length === 0) return;
    const bounds = new window.google.maps.LatLngBounds();
    pins.forEach((p) => bounds.extend({ lat: p.lat, lng: p.lng }));
    map.fitBounds(bounds, 24);
    if (pins.length === 1) map.setZoom(10);
  }, [pins]);

  useEffect(() => { fit(); }, [fit]);

  const onLoad = useCallback((map) => { mapRef.current = map; fit(); }, [fit]);

  return (
    <Link to="/map-search" className="mp-card" aria-label={t('map.previewOpen')}>
      <div className="mp-map">
        <GoogleMap mapContainerStyle={MAP_STYLE} center={FALLBACK_CENTER} zoom={6} options={PREVIEW_OPTIONS} onLoad={onLoad}>
          {pins.map((p) => (
            <Marker
              key={p.id}
              position={{ lat: p.lat, lng: p.lng }}
              clickable={false}
              icon={{
                path: window.google.maps.SymbolPath.CIRCLE,
                scale: 5,
                fillColor: diffColor(p.difficulty),
                fillOpacity: 1,
                strokeColor: '#0b0f0d',
                strokeWeight: 1.5,
              }}
            />
          ))}
        </GoogleMap>
        {/* hvata klikove iznad mape da bi ceo blok bio jedan link */}
        <div className="mp-shield" />
      </div>

      <div className="mp-bar">
        <div className="mp-bar__txt">
          <span className="mp-kicker">{t('map.previewKicker')}</span>
          {pins.length > 0 && <span className="mp-count">{t('map.previewCount', { n: pins.length })}</span>}
        </div>
        <span className="mp-open">
          {t('map.previewOpen')}
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 5l7 7-7 7" /></svg>
        </span>
      </div>
    </Link>
  );
}
