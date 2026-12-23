import haversine from 'haversine-distance';
import type { Coordinate } from '../../types/types';
import * as location from 'expo-location';

 export default function withinDistance(userLocation: location.LocationObject | null, target: Coordinate, radiusMeters = 15) {
    if (!userLocation || !userLocation.coords.accuracy || userLocation.coords.accuracy === 0) return false;
    return (
      haversine(target, userLocation.coords) <=
      radiusMeters + userLocation.coords.accuracy
    );
  }