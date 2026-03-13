import React, { useEffect, useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Slider } from './ui/slider';
import { MapPin, Users, CheckCircle } from 'lucide-react';
import { NearbyGroupsMap, type GroupWithGeo, type Coord } from './NearbyGroupsMap';

type Props = {
  user: { name: string; email?: string; location: string };
  availableGroups?: any[];
  onJoinGroup: (group: any) => void;
};

export function NearbyGroupsPanel({ user, availableGroups, onJoinGroup }: Props) {
  const [radius, setRadius] = useState([5]);
  const [minSavings, setMinSavings] = useState([100]);
  const [searchLocation, setSearchLocation] = useState(user.location || '');
  const [userCoord, setUserCoord] = useState<Coord | null>(null);

  const geoCache = useMemo(() => new Map<string, Coord>(), []);

  const haversine = (a: Coord, b: Coord) => {
    const toRad = (x: number) => (x * Math.PI) / 180;
    const R = 6371;
    const dLat = toRad(b.lat - a.lat);
    const dLon = toRad(b.lng - a.lng);
    const lat1 = toRad(a.lat);
    const lat2 = toRad(b.lat);
    const h =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1) * Math.cos(lat2) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return 2 * R * Math.asin(Math.sqrt(h));
  };

  const geocode = async (label: string): Promise<Coord | null> => {
    const key = label.trim().toLowerCase();
    if (!key) return null;
    if (geoCache.has(key)) return geoCache.get(key)!;
    try {
      const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(label)}`;
      const res = await fetch(url, { headers: { Accept: 'application/json' } });
      const arr = await res.json();
      if (Array.isArray(arr) && arr.length > 0) {
        const first = arr[0];
        const coord = { lat: parseFloat(first.lat), lng: parseFloat(first.lon) };
        geoCache.set(key, coord);
        return coord;
      }
    } catch {}
    return null;
  };

  useEffect(() => {
    let active = true;
    const run = async () => {
      const c = await geocode(searchLocation || user.location || '');
      if (active) setUserCoord(c);
    };
    run();
    return () => {
      active = false;
    };
  }, [searchLocation, user.location]);

  const [groupsGeo, setGroupsGeo] = useState<GroupWithGeo[]>([]);

  useEffect(() => {
    let active = true;
    const enrich = async () => {
      const src = Array.isArray(availableGroups) && availableGroups.length > 0 ? availableGroups : [];
      const base = src.map((g) => ({ ...g }));
      const list: GroupWithGeo[] = [];
      for (const g of base) {
        const label = (g.location || user.location || '').toString();
        const coord = await geocode(label);
        list.push({
          id: Number(g.id),
          name: (g as any).name,
          product: (g as any).product || (g as any).name || 'Group',
          savings: (g as any).savings ?? 200,
          pricePerUnit: (g as any).pricePerUnit ?? 1500,
          members: (g as any).members ?? (g as any).member_count ?? 1,
          maxMembers: (g as any).maxMembers ?? (g as any).max_members ?? 10,
          status: (g as any).status || 'forming',
          location: label,
          coord,
        });
      }
      if (active) setGroupsGeo(list);
    };
    enrich();
    return () => {
      active = false;
    };
  }, [availableGroups, user.location]);

  const filteredSortedGroups = useMemo(() => {
    if (!userCoord) return [];
    const within = groupsGeo
      .map((g) => {
        const d = g.coord ? haversine(userCoord, g.coord) : undefined;
        const s = typeof g.savings === 'number' ? g.savings : 0;
        const score = (s / 500) * 0.6 + ((d ? Math.max(0, 20 - d) / 20 : 0) * 0.4);
        return { ...g, distanceKm: d, matchScore: score };
      })
      .filter((g) => g.distanceKm !== undefined && (g.distanceKm as number) <= radius[0] && (g.savings || 0) >= minSavings[0])
      .sort((a, b) => {
        const byScore = (b.matchScore || 0) - (a.matchScore || 0);
        if (Math.abs(byScore) > 0.001) return byScore;
        const byDist = (a.distanceKm || 0) - (b.distanceKm || 0);
        if (Math.abs(byDist) > 0.001) return byDist;
        return (b.savings || 0) - (a.savings || 0);
      });
    return within;
  }, [groupsGeo, userCoord, radius, minSavings]);

  return (
    <Card className="border-blue-200">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MapPin className="h-5 w-5 text-green-600" />
          Nearby Groups
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label className="text-blue-700">🚗 Radius: {radius[0]} km</Label>
              <Slider value={radius} onValueChange={setRadius} max={20} min={1} step={0.5} />
              <p className="text-xs text-blue-600">Limit groups to your travel distance</p>
            </div>
            <div className="space-y-2">
              <Label className="text-blue-700">💰 Min Savings: ₹{minSavings[0]}</Label>
              <Slider value={minSavings} onValueChange={setMinSavings} max={500} min={50} step={25} />
              <p className="text-xs text-blue-600">Filter out low-savings groups</p>
            </div>
            <div className="space-y-2">
              <Label className="text-blue-700">📍 Your Location</Label>
              <Input value={searchLocation} onChange={(e) => setSearchLocation(e.target.value)} placeholder="e.g., Koramangala, Bangalore" />
              <p className="text-xs text-blue-600">Adjust to refine nearby matches</p>
            </div>
          </div>
          <div>
            <NearbyGroupsMap
              userCoord={userCoord}
              radiusKm={radius[0]}
              groups={filteredSortedGroups}
              onSelectGroup={(g) => onJoinGroup(g)}
            />
          </div>
        </div>

        <div className="space-y-4">
          {filteredSortedGroups.map((group) => (
            <Card key={group.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <h3 className="font-medium">{group.product || group.name}</h3>
                      <Badge variant={group.status === 'ready' ? 'default' : 'secondary'}>
                        {group.status === 'ready' ? 'Ready' : 'Forming'}
                      </Badge>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {group.distanceKm ? `${group.distanceKm.toFixed(1)} km away` : ''}
                    </div>
                  </div>
                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                    <div className="text-right">
                      <div className="font-bold text-lg">₹{group.pricePerUnit || 1500}</div>
                      <div className="text-sm text-muted-foreground line-through">₹{Math.round((group.pricePerUnit || 1500) * 1.2)}</div>
                      <div className="text-sm text-green-600">Save ₹{group.savings || 200}</div>
                    </div>
                    <div className="flex gap-2">
                      <Button className="flex-1 sm:flex-none" onClick={() => onJoinGroup(group)}>
                        {group.status === 'ready' ? (
                          <>
                            <CheckCircle className="h-4 w-4 mr-2" />
                            Join Group
                          </>
                        ) : (
                          <>
                            <Users className="h-4 w-4 mr-2" />
                            Join Group
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
          {filteredSortedGroups.length === 0 && (
            <div className="text-sm text-muted-foreground">No groups match your filters.</div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

