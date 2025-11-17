import { useState, useEffect, useCallback } from 'react';
import type { Coordinates } from '../types';

interface LocationState {
  location: Coordinates | null;
  error: string | null;
  loading: boolean;
}

export function useLocation(enabled: boolean = true): LocationState & { refetch: () => void } {
  const [state, setState] = useState<LocationState>({
    location: null,
    error: null,
    loading: enabled,
  });
  const [trigger, setTrigger] = useState(0);

  const refetch = useCallback(() => {
    setTrigger(t => t + 1);
  }, []);

  useEffect(() => {
    if (!enabled) {
      setState({ location: null, error: null, loading: false });
      return;
    }

    setState(prevState => ({ ...prevState, loading: true, error: null }));

    if (!navigator.geolocation) {
      setState({
        location: null,
        error: 'Geolocation is not supported by your browser.',
        loading: false,
      });
      return;
    }

    const handleSuccess = (position: GeolocationPosition) => {
      setState({
        location: {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        },
        error: null,
        loading: false,
      });
    };

    const handleError = (error: GeolocationPositionError) => {
      let errorMessage = 'An unknown error occurred.';
      switch (error.code) {
        case error.PERMISSION_DENIED:
          errorMessage = 'Please enable location access to use this app.';
          break;
        case error.POSITION_UNAVAILABLE:
          errorMessage = 'Location information is unavailable.';
          break;
        case error.TIMEOUT:
          errorMessage = 'The request to get user location timed out.';
          break;
      }
      setState({
        location: null,
        error: errorMessage,
        loading: false,
      });
    };

    navigator.geolocation.getCurrentPosition(handleSuccess, handleError, {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 0,
    });
  }, [enabled, trigger]);

  return { ...state, refetch };
}
