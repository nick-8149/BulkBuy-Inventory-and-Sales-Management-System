import React, { useEffect, useMemo, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, Circle } from "react-leaflet";
import { Icon, LatLngExpression, DivIcon } from "leaflet";
import "leaflet/dist/leaflet.css";

type Coord = { lat: number; lng: number };

type GroupWithGeo = {
  id: number;
  name?: string;
  product: string;
  savings?: number;
  pricePerUnit?: number;
  members?: number;
  maxMembers?: number;
  status?: string;
  location?: string;
  coord?: Coord | null;
  distanceKm?: number;
  matchScore?: number;
};

type NearbyGroupsMapProps = {
  userCoord: Coord | null;
  radiusKm: number;
  groups: GroupWithGeo[];
  onSelectGroup: (group: GroupWithGeo) => void;
};

const userIcon = new Icon({
  iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png",
  iconRetinaUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

const groupIcon = new Icon({
  iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png",
  iconRetinaUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

export function NearbyGroupsMap({
  userCoord,
  radiusKm,
  groups,
  onSelectGroup,
}: NearbyGroupsMapProps) {
  const [center, setCenter] = useState<LatLngExpression | null>(null);

  useEffect(() => {
    if (userCoord) {
      setCenter([userCoord.lat, userCoord.lng]);
    } else {
      setCenter([18.5204, 73.8567]);
    }
  }, [userCoord]);

  const displayGroups = useMemo(() => groups.filter((g) => !!g.coord), [groups]);

  if (!center) {
    return (
      <div className="h-96 flex items-center justify-center text-sm text-muted-foreground">
        Set your location to view nearby groups
      </div>
    );
  }

  return (
    <div className="h-96">
      <MapContainer center={center} zoom={13} scrollWheelZoom className="h-full w-full">
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        {userCoord && (
          <>
            <Circle
              center={[userCoord.lat, userCoord.lng]}
              radius={radiusKm * 1000}
              pathOptions={{ color: "#ef4444", fillColor: "#93c5fd", fillOpacity: 0.2, opacity: 0.8 }}
            />
            <Marker position={[userCoord.lat, userCoord.lng]} icon={userIcon}>
              <Popup>You are here</Popup>
            </Marker>
          </>
        )}
        {displayGroups.map((g) => (
          <Marker
            key={g.id}
            position={[g.coord!.lat, g.coord!.lng]}
            icon={groupIcon}
          >
            <Popup>
              <div className="space-y-1">
                <div className="font-medium">
                  {g.product || g.name}
                </div>
                <div className="text-xs text-muted-foreground">
                  {g.distanceKm ? `${g.distanceKm.toFixed(1)} km away` : "Distance unavailable"}
                </div>
                <div className="text-xs text-green-600">
                  {typeof g.savings === "number" ? `Save ₹${g.savings}` : "Savings TBD"}
                </div>
                <button
                  className="mt-2 px-3 py-1 rounded-md bg-green-600 text-white text-xs"
                  onClick={() => onSelectGroup(g)}
                >
                  Join Group
                </button>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}

export type { GroupWithGeo, Coord };
