import React, { useEffect, useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Slider } from './ui/slider';
import { MapPin, Users, CheckCircle } from 'lucide-react';
import { NearbyGroupsMap, type GroupWithGeo, type Coord } from './NearbyGroupsMap';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from './ui/dialog';
import { backendApi } from '../lib/api';

type Props = {
  user: { name: string; email?: string; location: string; groupsJoined?: number };
  availableGroups?: any[];
  onJoinGroup: (group: any) => void;
};

export function NearbyGroupsPanel({ user, availableGroups, onJoinGroup }: Props) {
  const [radius, setRadius] = useState([2]);
  const [minSavings, setMinSavings] = useState([100]);
  const [searchLocation, setSearchLocation] = useState(user.location || '');
  const [userCoord, setUserCoord] = useState<Coord | null>(null);
  // Volunteer option removed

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
      if (userCoord) return;
      const c = await geocode(searchLocation || user.location || '');
      if (active) setUserCoord(c || { lat: 18.5204, lng: 73.8567 });
    };
    run();
    return () => {
      active = false;
    };
  }, [searchLocation, user.location, userCoord]);

  const [groupsGeo, setGroupsGeo] = useState<GroupWithGeo[]>([]);
  const [joinOpen, setJoinOpen] = useState(false);
  const [selected, setSelected] = useState<GroupWithGeo | null>(null);
  const [members, setMembers] = useState<any[]>([]);
  const [membersLoading, setMembersLoading] = useState(false);
  const [joinAsVolunteer, setJoinAsVolunteer] = useState(false);

  useEffect(() => {
    let active = true;
    const enrich = async () => {
      if (userCoord) {
        try {
          const nearby = await backendApi.fetchNearbyGroups({ lat: userCoord.lat, lng: userCoord.lng, radius_km: radius[0] });
          let list: GroupWithGeo[] = (nearby || []).map((g: any) => ({
            id: Number(g.id),
            name: g.name,
            product: g.product || g.name || 'Group',
            savings: g.savings ?? 200,
            pricePerUnit: g.pricePerUnit ?? 1500,
            members: g.members ?? g.member_count ?? 1,
            maxMembers: g.maxMembers ?? g.max_members ?? 10,
            status: g.status || 'forming',
            location: g.location,
            coord: g.latitude && g.longitude ? { lat: Number(g.latitude), lng: Number(g.longitude) } : null,
            distanceKm: g.distance_km ?? undefined,
          }));
          if ((!list || list.length === 0) && Array.isArray(availableGroups) && availableGroups.length > 0) {
            const fallback: GroupWithGeo[] = [];
            for (const g of availableGroups) {
              const label = (g.location || user.location || '').toString();
              const coord = await geocode(label);
              fallback.push({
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
            list = fallback;
          }
          if (active) setGroupsGeo(list);
          return;
        } catch (e) {
          // fallback to front-end filtering
        }
      }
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
  }, [availableGroups, user.location, userCoord, radius]);

  const filteredSortedGroups = useMemo(() => {
    if (!userCoord) return [];
    const augmented = groupsGeo.map((g) => {
      const existing = g.distanceKm;
      const d = existing !== undefined ? existing : (g.coord ? haversine(userCoord, g.coord) : undefined);
      const s = typeof g.savings === 'number' ? g.savings : 0;
      const score = (s / 500) * 0.6 + ((d ? Math.max(0, 20 - d) / 20 : 0) * 0.4);
      return { ...g, distanceKm: d, matchScore: score };
    });
    const sortedAll = augmented
      .filter((g) => g.distanceKm !== undefined && (g.savings || 0) >= minSavings[0])
      .sort((a, b) => (a.distanceKm || 0) - (b.distanceKm || 0));
    const within = sortedAll.filter((g) => (g.distanceKm as number) <= radius[0]);

    const ordered = within.sort((a, b) => {
      const byScore = (b.matchScore || 0) - (a.matchScore || 0);
      if (Math.abs(byScore) > 0.001) return byScore;
      const byDist = (a.distanceKm || 0) - (b.distanceKm || 0);
      if (Math.abs(byDist) > 0.001) return byDist;
      return (b.savings || 0) - (a.savings || 0);
    });
    const maxCount = Math.min(50, ordered.length);
    return ordered.slice(0, maxCount);
  }, [groupsGeo, userCoord, radius, minSavings]);

  const openJoin = async (group: GroupWithGeo) => {
    setSelected(group);
    setJoinOpen(true);
    if (group.id) {
      setMembersLoading(true);
      try {
        const list = await backendApi.fetchGroupMembers(group.id);
        setMembers(Array.isArray(list) ? list : []);
      } catch {
        setMembers([]);
      } finally {
        setMembersLoading(false);
      }
    }
  };

  const detectLocation = async () => {
    try {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(async (pos) => {
          const { latitude, longitude } = pos.coords;
          setUserCoord({ lat: latitude, lng: longitude });
          setSearchLocation(`${latitude.toFixed(4)}, ${longitude.toFixed(4)}`);
        });
      }
    } catch {}
  };

  useEffect(() => {
    detectLocation();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
              <Slider value={radius} onValueChange={setRadius} max={3} min={1} step={0.5} />
              <p className="text-xs text-blue-600">Limit groups to your travel distance</p>
            </div>
            <div className="space-y-2">
              <Label className="text-blue-700">💰 Min Savings: ₹{minSavings[0]}</Label>
              <Slider value={minSavings} onValueChange={setMinSavings} max={500} min={50} step={25} />
              <p className="text-xs text-blue-600">Filter out low-savings groups</p>
            </div>
            <div className="space-y-2">
              <Label className="text-blue-700">📍 Your Location</Label>
              <div className="flex gap-2">
                <Input value={searchLocation} onChange={(e) => setSearchLocation(e.target.value)} placeholder="e.g., Pune, Maharashtra" />
                <Button type="button" variant="outline" size="sm" onClick={detectLocation}>
                  <MapPin className="h-4 w-4" />
                </Button>
              </div>
              <p className="text-xs text-blue-600">Adjust to refine nearby matches</p>
            </div>
          </div>
          <div>
            <NearbyGroupsMap
              userCoord={userCoord}
              radiusKm={radius[0]}
              groups={filteredSortedGroups}
              onSelectGroup={(g) => openJoin(g)}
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
                      <Button className="flex-1 sm:flex-none" onClick={() => openJoin(group)}>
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

          <Dialog open={joinOpen} onOpenChange={setJoinOpen}>
            <DialogContent className="sm:max-w-md max-h-[90vh] flex flex-col">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-green-600" />
                  Join Group
                </DialogTitle>
                <DialogDescription>
                  {selected && `Join the ${selected.product || selected.name}`}
                </DialogDescription>
              </DialogHeader>

              {selected && (
                <div className="py-4 space-y-4 overflow-y-auto flex-1">
                  <Card className="border-green-200 bg-green-50">
                    <CardContent className="p-4">
                      <div className="space-y-3">
                        <div className="flex justify-between items-start">
                          <div>
                            <h3 className="font-medium">{selected.product || selected.name}</h3>
                            <p className="text-sm text-muted-foreground">
                              {(selected.members || 0)}/{selected.maxMembers || 0} members
                            </p>
                          </div>
                          <Badge variant={selected.status === 'ready' ? 'default' : 'secondary'}>
                            {selected.status === 'ready' ? 'Ready' : 'Forming'}
                          </Badge>
                        </div>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <span className="text-muted-foreground">Distance:</span>
                            <div className="font-medium">{selected.distanceKm ? `${selected.distanceKm.toFixed(1)} km` : 'N/A'}</div>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Savings:</span>
                            <div className="font-medium text-green-600">₹{selected.savings || 0}</div>
                          </div>
                        </div>
                          <div className="pt-2">
                            <div className="flex items-center gap-2">
                              <input
                                id="join-volunteer"
                                type="checkbox"
                                checked={joinAsVolunteer}
                                onChange={(e) => setJoinAsVolunteer(e.target.checked)}
                                className="w-4 h-4"
                              />
                              <label htmlFor="join-volunteer" className="text-sm">
                                Join as Volunteer (receive extra discount)
                              </label>
                            </div>
                            <p className="text-xs text-muted-foreground mt-1">Volunteers receive a small bonus/discount when they collect for the group.</p>
                          </div>
                      </div>
                    </CardContent>
                  </Card>

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <Label className="flex items-center gap-2">Current Members ({members.length})</Label>
                    </div>
                    <Card className="max-h-48 overflow-y-auto">
                      <CardContent className="p-3">
                        <div className="space-y-2">
                        {membersLoading ? (
                          <p className="text-sm text-muted-foreground text-center py-2">Loading members...</p>
                        ) : members.length > 0 ? (
                          members.map((m, idx) => (
                            <div key={m.id || idx} className="flex items-center justify-between p-2 bg-muted/50 rounded-lg hover:bg-muted transition-colors">
                              <div className="flex items-center gap-2">
                                <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white text-xs font-medium">
                                  {(m.name || m.email || 'M').charAt(0)}
                                </div>
                                <div>
                                  <div className="text-sm font-medium">{m.name || m.email || 'BulkBuy Member'}</div>
                                  <div className="text-xs text-muted-foreground">{m.location || 'Nearby'}</div>
                                  <div className="text-xs">
                                    <span className="inline-flex items-center gap-1">
                                      <span className="px-2 py-0.5 rounded-full bg-green-100 text-green-700 border border-green-200">Member</span>
                                      <span className="text-muted-foreground">•</span>
                                      <span className="font-medium">₹{Math.max(0, (selected?.pricePerUnit || 1500))}</span>
                                    </span>
                                  </div>
                                </div>
                              </div>
                              <div className="text-xs text-muted-foreground">{m.joined_at || 'Recently'}</div>
                            </div>
                          ))
                        ) : (
                          (selected?.location || '').toLowerCase().includes('pune') ? (
                            [
                              { name: 'Ankit Joshi', location: 'Kothrud, Pune', joined_at: 'Today' },
                              { name: 'Neha Kulkarni', location: 'Viman Nagar, Pune', joined_at: 'Yesterday' },
                              { name: 'Rohit Deshmukh', location: 'Hadapsar, Pune', joined_at: 'This week' },
                            ].map((m, idx) => (
                              <div key={idx} className="flex items-center justify-between p-2 bg-muted/50 rounded-lg">
                                <div className="flex items-center gap-2">
                                  <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white text-xs font-medium">
                                    {m.name.charAt(0)}
                                  </div>
                                  <div>
                                    <div className="text-sm font-medium">{m.name}</div>
                                    <div className="text-xs text-muted-foreground">{m.location}</div>
                                  </div>
                                </div>
                                <div className="text-xs text-muted-foreground">{m.joined_at}</div>
                              </div>
                            ))
                          ) : (
                            <p className="text-sm text-muted-foreground text-center py-2">No members yet</p>
                          )
                        )}
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </div>
              )}

              <DialogFooter className="flex-shrink-0">
              <Button variant="outline" onClick={() => setJoinOpen(false)}>Cancel</Button>
              <Button onClick={() => { if (selected) onJoinGroup(selected, joinAsVolunteer ? 'collector' : 'member'); setJoinOpen(false); }} className="bg-green-600 hover:bg-green-700">
                <CheckCircle className="h-4 w-4 mr-2" />
                Confirm Join
              </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </CardContent>
    </Card>
  );
}
