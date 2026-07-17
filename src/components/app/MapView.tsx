"use client";
import { useEffect, type ReactNode } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import { fixLeafletIcons } from "@/lib/leaflet-icon-fix";

export interface MapMarker {
  id: string;
  latitude: number;
  longitude: number;
  label: string;
  type?: string;
  /**
   * Optional rich popup content. When set, it replaces the default
   * label/type popup — lets a caller show dates, links, etc. without
   * forking the whole component.
   */
  popup?: ReactNode;
}

interface MapViewProps {
  markers: MapMarker[];
  center?: { lat: number; lng: number };
  zoom?: number;
  height?: string;
}

export function MapView({ markers, center, zoom = 15, height = "300px" }: MapViewProps) {
  useEffect(() => {
    fixLeafletIcons();
  }, []);

  if (markers.length === 0) {
    return (
      <div
        className="flex items-center justify-center rounded-lg border border-hairline bg-page text-sm text-muted"
        style={{ height }}
      >
        No locations to show
      </div>
    );
  }

  const mapCenter = center ?? { lat: markers[0].latitude, lng: markers[0].longitude };

  return (
    <div style={{ height }} className="overflow-hidden rounded-lg border border-hairline">
      <MapContainer
        center={[mapCenter.lat, mapCenter.lng]}
        zoom={zoom}
        style={{ height: "100%", width: "100%" }}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />
        {markers.map((m) => (
          <Marker key={m.id} position={[m.latitude, m.longitude]}>
            <Popup>
              {m.popup ?? (
                <>
                  <strong>{m.label}</strong>
                  {m.type && <div className="text-xs text-muted">{m.type}</div>}
                </>
              )}
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
