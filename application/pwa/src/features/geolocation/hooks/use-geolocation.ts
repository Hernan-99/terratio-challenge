'use client';

import { GpsPosition } from '@/types/geolocation';
import { useEffect, useState } from 'react';

export function useGeolocation() {
  const [position, setPosition] = useState<GpsPosition | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tracking, setTracking] = useState(false);

  useEffect(() => {
    if (!tracking) return;
    if (!navigator.geolocation) return;

    const watchId = navigator.geolocation.watchPosition(
      ({ coords }) => {
        setPosition({
          lat: coords.latitude,
          long: coords.longitude,
          accuracy: coords.accuracy,
        });

        setError(null);
      },
      (err) => {
        setPosition(null);
        switch (err.code) {
          case 1:
            setError('Permiso de ubicacion denegado.');
            break;

          case 2:
            setError('No se pudo obtener la ubicacion.');
            break;

          case 3:
            setError('tiempo de espera del GPS agotado.');
            break;

          default:
            setError('Error al obtener la ubicacion');
        }
      },
      {
        enableHighAccuracy: true,
        maximumAge: 0,
        timeout: 15000,
      },
    );
    return () => {
      navigator.geolocation.clearWatch(watchId);
    };
  }, [tracking]);

  const start = () => {
    if (!navigator.geolocation) {
      setError('La geolocalizacion no esta disponible');
      return;
    }
    setError(null);
    setTracking(true);
  };

  const stop = () => {
    setTracking(false);
    setPosition(null);
    setError(null);
  };

  return {
    position,
    error,
    tracking,
    start,
    stop,
  };
}
