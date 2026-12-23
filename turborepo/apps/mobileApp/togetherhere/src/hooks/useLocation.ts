import { useState, useEffect, useRef } from 'react';
import * as location from 'expo-location';


export default function useLocation() {
  const [userLocation, setUserLocation] =
    useState<location.LocationObject | null>(null);
  const locationSubscription = useRef<location.LocationSubscription | null>(
    null,
  );
  const [error, setError] = useState<string | null>(null);
  const watching = useRef<boolean>(false);

  function locationCallback(location: location.LocationObject) {
    setUserLocation(location);
  }

  async function startWatching() {
    if (watching.current === true) return;
    watching.current = true;
    const { status } = await location.requestForegroundPermissionsAsync();

    if (status !== 'granted') {
      setError('Location access denied');
      watching.current = false;
      return;
    }

    if (watching.current !== true) {
      stopWatching();
      return;
    }

    locationSubscription.current = await location.watchPositionAsync(
      { accuracy: location.Accuracy.BestForNavigation },
      locationCallback,
    );

    if (watching.current !== true) stopWatching();
  }

  function stopWatching() {
    locationSubscription.current?.remove();
    watching.current = false;
  }

  async function getLocationOnce() {
    const { status } = await location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      setError('Location access denied');
      return null;
    }

    try {
      const current = await location.getCurrentPositionAsync({
        accuracy: location.Accuracy.BestForNavigation,
      });
      setUserLocation(current);
      return current;
    } catch (e) {
      setError('Could not determine location');
      return null;
    }
  }

  useEffect(() => {
    (async () => {
      startWatching();
    })();

    return () => {
      stopWatching();
    };
  }, []);

  return {
    userLocation,
    error,
    startWatching,
    stopWatching,
    getLocationOnce,
  };
}
