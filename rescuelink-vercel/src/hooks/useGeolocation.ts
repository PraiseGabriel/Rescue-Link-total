import { useCallback, useEffect, useRef, useState } from 'react';
import { Coordinates, GPSStatus } from '../types/emergency';

interface NominatimAddress {
  road?: string;
  pedestrian?: string;
  residential?: string;
  neighbourhood?: string;
  suburb?: string;
  quarter?: string;
  city_district?: string;
  city?: string;
  town?: string;
  village?: string;
  state?: string;
  amenity?: string;
  building?: string;
}

interface NominatimResponse {
  display_name?: string;
  address?: NominatimAddress;
}

function formatNominatimAddress(data: NominatimResponse): string {
  const addr = data.address;
  if (!addr) {
    return data.display_name ? data.display_name.split(',').slice(0, 3).join(', ').trim() : '';
  }

  const street = addr.road || addr.pedestrian || addr.residential || addr.amenity || addr.building;
  const area = addr.neighbourhood || addr.suburb || addr.quarter || addr.city_district;
  const city = addr.city || addr.town || addr.village;
  const state = addr.state;

  const parts = [street, area, city, state].filter((part): part is string => Boolean(part && part.trim()));
  const uniqueParts = Array.from(new Set(parts));

  if (uniqueParts.length > 0) {
    return uniqueParts.slice(0, 3).join(', ');
  }

  if (data.display_name) {
    return data.display_name.split(',').slice(0, 3).join(', ').trim();
  }

  return '';
}

export function useGeolocation() {
  const [gpsStatus, setGpsStatus] = useState<GPSStatus>('locating');
  const [coordinates, setCoordinates] = useState<Coordinates>({
    latitude: null,
    longitude: null,
    accuracy: null,
  });
  const [detectedAddress, setDetectedAddress] = useState<string>('');
  const [isGeocoding, setIsGeocoding] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const geocodeAbortRef = useRef<AbortController | null>(null);

  const reverseGeocode = useCallback(async (lat: number, lon: number) => {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      return;
    }

    if (geocodeAbortRef.current) {
      geocodeAbortRef.current.abort();
    }

    const controller = new AbortController();
    geocodeAbortRef.current = controller;
    const timeoutId = window.setTimeout(() => controller.abort(), 6500);

    setIsGeocoding(true);
    try {
      const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(
        lat
      )}&lon=${encodeURIComponent(lon)}&zoom=18&addressdetails=1`;
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          Accept: 'application/json',
        },
        signal: controller.signal,
      });

      if (!response.ok) return;
      const data = (await response.json()) as NominatimResponse;
      const formatted = formatNominatimAddress(data);
      if (formatted) {
        setDetectedAddress(formatted);
      }
    } catch {
      // Reverse geocoding is non-blocking; GPS coordinates remain valid offline or on timeout.
    } finally {
      window.clearTimeout(timeoutId);
      setIsGeocoding(false);
    }
  }, []);

  const requestLocation = useCallback(() => {
    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
      setGpsStatus('unavailable');
      setErrorMessage('Location hardware is not supported on this browser.');
      return;
    }

    setGpsStatus('locating');
    setErrorMessage(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude, accuracy } = position.coords;
        setCoordinates({
          latitude,
          longitude,
          accuracy: Number.isFinite(accuracy) ? Math.round(accuracy) : null,
        });
        setGpsStatus('locked');
        setErrorMessage(null);
        void reverseGeocode(latitude, longitude);
      },
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          setGpsStatus('denied');
          setErrorMessage('Location permission denied. Tap Enable Location or enter your landmark below.');
        } else if (err.code === err.POSITION_UNAVAILABLE) {
          setGpsStatus('denied');
          setErrorMessage('GPS signal unavailable. Move near a window or enter your landmark below.');
        } else {
          setGpsStatus('denied');
          setErrorMessage('Location request timed out. Tap to retry or enter your landmark below.');
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 10000,
      }
    );
  }, [reverseGeocode]);

  useEffect(() => {
    requestLocation();
    return () => {
      if (geocodeAbortRef.current) {
        geocodeAbortRef.current.abort();
      }
    };
  }, [requestLocation]);

  return {
    gpsStatus,
    coordinates,
    detectedAddress,
    isGeocoding,
    errorMessage,
    retryLocation: requestLocation,
  };
}
