"use client";

import { useEffect, useMemo, useRef, useState, useCallback } from "react";
import { GoogleMap, MarkerF, useJsApiLoader } from "@react-google-maps/api";
import { AlertCircle, LocateFixed, MapPinned, MoveUpRight, RefreshCw } from "lucide-react";

const DEFAULT_CENTER = { lat: 28.6139, lng: 77.209 };
const MAP_CONTAINER_STYLE = { width: "100%", height: "100%" };

const MODERN_MAP_STYLES = [
  { featureType: "all", elementType: "geometry", stylers: [{ color: "#f8f9fa" }] },
  { featureType: "all", elementType: "labels.text.fill", stylers: [{ color: "#374151" }] },
  { featureType: "road", elementType: "geometry", stylers: [{ color: "#e2e8f0" }] },
  { featureType: "water", elementType: "geometry", stylers: [{ color: "#bae6fd" }] },
  { featureType: "poi", stylers: [{ visibility: "off" }] },
  { featureType: "transit", stylers: [{ visibility: "off" }] },
];

function extractCoordinates(space) {
  const locCandidates = [
    space?.address?.location?.coordinates?.coordinates,
    space?.address?.location?.coordinates,
    space?.location?.coordinates?.coordinates,
    space?.location?.coordinates,
    space?.geo?.coordinates?.coordinates,
    space?.geo?.coordinates,
  ];
  for (const candidate of locCandidates) {
    if (Array.isArray(candidate) && candidate.length === 2) {
      const [lng, lat] = candidate.map(Number);
      if (Number.isFinite(lat) && Number.isFinite(lng) && !(lat === 0 && lng === 0)) {
        return { lat, lng };
      }
    }
  }
  const lat = Number(space?.lat ?? space?.latitude ?? space?.location?.lat);
  const lng = Number(space?.lng ?? space?.longitude ?? space?.location?.lng);
  if (Number.isFinite(lat) && Number.isFinite(lng) && !(lat === 0 && lng === 0)) {
    return { lat, lng };
  }
  return null;
}

function buildMapLink(space) {
  const coords = extractCoordinates(space);
  if (coords) {
    return `https://www.google.com/maps?q=${coords.lat},${coords.lng}`;
  }
  const label = space?.location?.addressLine || space?.location?.street || space?.name || "workspace";
  return `https://www.google.com/maps?q=${encodeURIComponent(label)}`;
}

function getMarkerLabel(space) {
  return space?.name?.charAt(0)?.toUpperCase() || "W";
}

export default function RealDiscoveryMap({
  spaces = [],
  activeSlug = null,
  hoveredSlug = null,
  onSelectSpace,
}) {
  const mapRef = useRef(null);
  const hasInitialFitRef = useRef(false);
  const [mapError, setMapError] = useState("");
  const [mapCenter, setMapCenter] = useState(DEFAULT_CENTER);
  const [mapZoom, setMapZoom] = useState(13);

  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

  const { isLoaded, loadError } = useJsApiLoader({
    googleMapsApiKey: apiKey || "",
    id: "google-map-script",
  });

  const validPoints = useMemo(() => {
    return (spaces || [])
      .map((space) => ({
        space,
        coords: extractCoordinates(space),
      }))
      .filter((item) => item.coords);
  }, [spaces]);

  const focusedPoint = useMemo(() => {
    return (
      validPoints.find((p) => p.space?.slug === hoveredSlug) ||
      validPoints.find((p) => p.space?.slug === activeSlug) ||
      null
    );
  }, [validPoints, hoveredSlug, activeSlug]);

  const focusedCoords = focusedPoint?.coords || null;

  const handleMapLoad = useCallback((map) => {
    mapRef.current = map;
  }, []);

  const handleMapUnmount = useCallback(() => {
    mapRef.current = null;
  }, []);

  // Hover / active focus
  useEffect(() => {
    if (!focusedCoords || !mapRef.current || !isLoaded) return;
    mapRef.current.panTo(focusedCoords);
    mapRef.current.setZoom(16);
  }, [focusedCoords, isLoaded]);

  // Initial center & zoom
  useEffect(() => {
    if (!validPoints.length) {
      setMapCenter(DEFAULT_CENTER);
      setMapZoom(13);
      return;
    }
    if (validPoints.length === 1) {
      setMapCenter(validPoints[0].coords);
      setMapZoom(15);
      return;
    }
    const lats = validPoints.map((p) => p.coords.lat);
    const lngs = validPoints.map((p) => p.coords.lng);
    const avgLat = lats.reduce((a, b) => a + b, 0) / lats.length;
    const avgLng = lngs.reduce((a, b) => a + b, 0) / lngs.length;
    setMapCenter({ lat: avgLat, lng: avgLng });
    setMapZoom(12);
  }, [validPoints]);

  // Reset initial fit flag when spaces change
  useEffect(() => {
    hasInitialFitRef.current = false;
  }, [spaces]);

  // Auto-fit bounds on load
  useEffect(() => {
    if (!mapRef.current || !window.google || hasInitialFitRef.current) return;
    if (validPoints.length < 2) return;

    const bounds = new window.google.maps.LatLngBounds();
    validPoints.forEach(({ coords }) => bounds.extend(coords));
    mapRef.current.fitBounds(bounds);
    hasInitialFitRef.current = true;
  }, [validPoints, isLoaded]);

  // Reset view handler
  const resetView = useCallback(() => {
    if (!mapRef.current || !validPoints.length) return;
    if (validPoints.length === 1) {
      mapRef.current.setCenter(validPoints[0].coords);
      mapRef.current.setZoom(15);
    } else {
      const bounds = new window.google.maps.LatLngBounds();
      validPoints.forEach(({ coords }) => bounds.extend(coords));
      mapRef.current.fitBounds(bounds);
    }
  }, [validPoints]);

  if (!apiKey) {
    return (
      <div className="flex min-h-[380px] items-center justify-center rounded-3xl border border-amber-100 bg-amber-50 p-6 text-center">
        <div>
          <AlertCircle className="mx-auto mb-3 h-6 w-6 text-amber-600" />
          <p className="text-sm font-medium text-amber-700">
            Google Maps API key missing. Add <code>NEXT_PUBLIC_GOOGLE_MAPS_API_KEY</code>.
          </p>
        </div>
      </div>
    );
  }

  if (loadError || mapError) {
    return (
      <div className="flex min-h-[380px] items-center justify-center rounded-3xl border border-red-100 bg-red-50 p-6 text-center">
        <div>
          <AlertCircle className="mx-auto mb-3 h-6 w-6 text-red-600" />
          <p className="text-sm font-medium text-red-700">Map failed to load.</p>
          <p className="mt-1 text-xs text-red-600">{loadError?.message || mapError}</p>
        </div>
      </div>
    );
  }

  if (!isLoaded) {
    return (
      <div className="flex min-h-[380px] items-center justify-center rounded-3xl border border-slate-200 bg-white">
        <div className="flex items-center gap-3 text-sm font-medium text-slate-500">
          <div className="h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-indigo-600" />
          Loading interactive map...
        </div>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl">
      {/* Modern Header */}
      <div className="flex items-center justify-between border-b border-slate-100 bg-gradient-to-r from-slate-900 to-indigo-700 px-5 py-4 text-white">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-2xl bg-white/10 backdrop-blur-md">
            <MapPinned className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xs font-semibold uppercase tracking-[1px] text-sky-300">Live Discovery</div>
            <h3 className="text-lg font-semibold tracking-tight">Workspaces near you</h3>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="rounded-2xl bg-white/10 px-3 py-1 text-xs font-medium backdrop-blur-md">
            {validPoints.length} spaces
          </div>
          <button
            onClick={resetView}
            className="flex h-9 w-9 items-center justify-center rounded-2xl bg-white/10 text-white transition hover:bg-white/20 active:scale-95"
            aria-label="Reset map view"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Responsive Map Container */}
      <div className="relative h-[380px] w-full sm:h-[460px] lg:h-[520px]">
        <GoogleMap
          mapContainerStyle={MAP_CONTAINER_STYLE}
          center={mapCenter}
          zoom={mapZoom}
          onLoad={handleMapLoad}
          onUnmount={handleMapUnmount}
          options={{
            styles: MODERN_MAP_STYLES,
            streetViewControl: false,
            mapTypeControl: false,
            fullscreenControl: false,
            clickableIcons: false,
            zoomControl: true,
            zoomControlOptions: { position: 9 }, // TOP_RIGHT
            gestureHandling: "greedy",
            disableDefaultUI: false,
          }}
        >
          {validPoints.map(({ space, coords }) => {
            const isActive = space?.slug === hoveredSlug || space?.slug === activeSlug;
            return (
              <MarkerF
                key={space?._id || space?.slug}
                position={coords}
                onClick={() => onSelectSpace?.(space)}
                zIndex={isActive ? 999 : 1}
                label={{
                  text: getMarkerLabel(space),
                  color: "#ffffff",
                  fontWeight: "700",
                  fontSize: isActive ? "14px" : "12px",
                }}
                animation={
                  isActive && globalThis.google?.maps?.Animation
                    ? globalThis.google.maps.Animation.BOUNCE
                    : undefined
                }
              />
            );
          })}
        </GoogleMap>
      </div>

      {/* Modern Footer List */}
      <div className="border-t border-slate-100 p-5">
        {validPoints.length === 0 ? (
          <div className="rounded-2xl border border-amber-100 bg-amber-50 p-6 text-center text-sm text-amber-700">
            No valid coordinates found.<br />
            <span className="text-xs">Map is ready but needs real lat/lng data.</span>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {validPoints.slice(0, 4).map(({ space }) => (
              <div
                key={space?._id || space?.slug}
                className="group flex items-center justify-between rounded-2xl border border-slate-100 bg-slate-50 p-3 transition hover:border-indigo-200 hover:bg-white"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-slate-900 group-hover:text-indigo-700">
                    {space?.name || "Workspace"}
                  </p>
                  <p className="truncate text-xs text-slate-500">
                    {space?.location?.addressLine || space?.location?.street || ""}
                  </p>
                </div>

                <a
                  href={buildMapLink(space)}
                  target="_blank"
                  rel="noreferrer"
                  className="ml-3 inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-indigo-50 hover:text-indigo-700"
                >
                  Open
                  <MoveUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}