import React, { useEffect, useRef, useState } from 'react';
import { PostType, type Post, type Coordinates } from '../types';

// Let TypeScript know that Leaflet's 'L' object is available globally.
declare var L: any;

const postTypeColors: Record<PostType, string> = {
  [PostType.Discussion]: '#3b82f6', // blue-500
  [PostType.Event]: '#8b5cf6', // purple-500
  [PostType.Alert]: '#ef4444', // red-500
};

interface MapViewProps {
  center: Coordinates;
  posts: Post[];
  radius: number; // in km
}

export const MapView: React.FC<MapViewProps> = ({ center, posts, radius }) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any | null>(null); // Using 'any' for the Leaflet Map instance
  const markersRef = useRef<any>(null); // Using 'any' for LayerGroup
  const radiusCircleRef = useRef<any | null>(null);
  const userMarkerRef = useRef<any | null>(null);
  const [isMapInitialized, setIsMapInitialized] = useState(false);

  // Initialize map on component mount
  useEffect(() => {
    if (mapContainerRef.current && !mapRef.current) {
      const map = L.map(mapContainerRef.current).setView([center.latitude, center.longitude], 13);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      }).addTo(map);

      map.whenReady(() => {
        setIsMapInitialized(true);
      });

      mapRef.current = map;
      markersRef.current = L.layerGroup().addTo(map);
    }
  }, [center.latitude, center.longitude]);

  // Update map view, markers, and circle when props change
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !isMapInitialized) return;

    // Smoothly pan to the new center and adjust zoom based on radius
    const zoomLevel = Math.max(10, Math.round(15 - Math.log2(radius * 1.5)));
    map.flyTo([center.latitude, center.longitude], zoomLevel);

    // Update user location marker
    const userIcon = L.divIcon({
        html: `<div class="relative flex items-center justify-center"><div class="absolute w-6 h-6 bg-blue-500 rounded-full animate-pulse-fast"></div><div class="w-4 h-4 bg-blue-500 rounded-full border-2 border-white"></div></div>`,
        className: '',
        iconSize: [24, 24],
        iconAnchor: [12, 12]
    });
    if (userMarkerRef.current) {
        userMarkerRef.current.setLatLng([center.latitude, center.longitude]);
    } else {
        userMarkerRef.current = L.marker([center.latitude, center.longitude], { icon: userIcon, zIndexOffset: 1000 }).addTo(map);
        userMarkerRef.current.bindPopup("<b>Your Location</b>").openPopup();
    }

    // Update radius circle
    if (radiusCircleRef.current) {
      radiusCircleRef.current.setLatLng([center.latitude, center.longitude]);
      radiusCircleRef.current.setRadius(radius * 1000); // radius is in km, setRadius needs meters
    } else {
      radiusCircleRef.current = L.circle([center.latitude, center.longitude], {
        radius: radius * 1000,
        color: '#3b82f6',
        fillColor: '#3b82f6',
        fillOpacity: 0.1,
        weight: 1,
      }).addTo(map);
    }

    // Update post markers
    markersRef.current.clearLayers();
    posts.forEach(post => {
      const color = postTypeColors[post.type];
      const markerIcon = L.divIcon({
          html: `<svg viewBox="0 0 24 24" width="28" height="28" fill="${color}" xmlns="http://www.w3.org/2000/svg"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg>`,
          className: 'custom-map-marker transition-transform duration-200 hover:scale-125',
          iconSize: [28, 28],
          iconAnchor: [14, 28],
          popupAnchor: [0, -28]
      });

      const marker = L.marker([post.location.latitude, post.location.longitude], { icon: markerIcon });
      marker.bindPopup(`<b>${post.title}</b><br>${post.type}`);
      markersRef.current.addLayer(marker);
    });

  }, [center, posts, radius, isMapInitialized]);

  return (
    <div className="relative h-96 md:h-[450px] w-full rounded-lg shadow-md mb-6 overflow-hidden bg-gray-200 dark:bg-gray-800">
      {!isMapInitialized && (
        <div className="absolute inset-0 flex items-center justify-center z-10" aria-label="Loading map">
          <div className="flex flex-col items-center gap-2 text-gray-600 dark:text-gray-400">
            <svg className="animate-spin h-8 w-8" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <span className="text-sm font-medium">Loading Map...</span>
          </div>
        </div>
      )}
      <div 
        ref={mapContainerRef} 
        className={`h-full w-full transition-opacity duration-500 ${isMapInitialized ? 'opacity-100' : 'opacity-0'}`} 
      />
    </div>
  );
};
