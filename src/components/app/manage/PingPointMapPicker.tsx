"use client";
import { useEffect } from "react";
import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import { fixLeafletIcons } from "@/lib/leaflet-icon-fix";

function ClickHandler({ onPick }: { onPick: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      onPick(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

export function PingPointMapPicker({
  center,
  onPick,
  pinPosition,
}: {
  center: { lat: number; lng: number };
  onPick: (lat: number, lng: number) => void;
  pinPosition: { lat: number; lng: number } | null;
}) {
  useEffect(() => {
    fixLeafletIcons();
  }, []);
  return (
    <div style={{ height: "280px" }} className="overflow-hidden rounded-lg border border-hairline">
      <MapContainer center={[center.lat, center.lng]} zoom={16} style={{ height: "100%", width: "100%" }}>
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />
        <ClickHandler onPick={onPick} />
        {pinPosition && <Marker position={[pinPosition.lat, pinPosition.lng]} />}
      </MapContainer>
    </div>
  );
}
