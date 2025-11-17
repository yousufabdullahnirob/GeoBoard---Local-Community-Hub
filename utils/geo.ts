
import type { Coordinates } from '../types';

/**
 * Calculates the distance between two coordinates in kilometers.
 * Uses the equirectangular approximation, which is faster and accurate enough for small distances.
 */
export function calculateDistance(coord1: Coordinates, coord2: Coordinates): number {
  const R = 6371; // Radius of the Earth in km
  const lat1 = (coord1.latitude * Math.PI) / 180;
  const lat2 = (coord2.latitude * Math.PI) / 180;
  const lon1 = (coord1.longitude * Math.PI) / 180;
  const lon2 = (coord2.longitude * Math.PI) / 180;

  const x = (lon2 - lon1) * Math.cos((lat1 + lat2) / 2);
  const y = lat2 - lat1;
  const distance = Math.sqrt(x * x + y * y) * R;
  return distance;
}

/**
 * Generates a random coordinate within a given radius from a center point.
 */
export function generateRandomPoint(center: Coordinates, radiusInKm: number): Coordinates {
  const y0 = center.latitude;
  const x0 = center.longitude;

  // Convert radius from km to degrees
  const rd = radiusInKm / 111.32;

  const u = Math.random();
  const v = Math.random();

  const w = rd * Math.sqrt(u);
  const t = 2 * Math.PI * v;
  const x = w * Math.cos(t);
  const y = w * Math.sin(t);

  // Adjust for the shrinking of the east-west distances
  const newX = x / Math.cos(y0 * Math.PI / 180);

  return {
    latitude: y0 + y,
    longitude: x0 + newX,
  };
}
