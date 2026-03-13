import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Slider } from './ui/slider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Textarea } from './ui/textarea';
import { toast } from 'sonner';
import { 
  MapPin, 
  Users, 
  Target, 
  Zap, 
  Search,
  Filter,
  Clock,
  TrendingUp,
  Award,
  CheckCircle,
  Plus,
  X,
  Eye,
  ShoppingBag,
  Star
} from 'lucide-react';

interface GroupFormationProps {
  onNavigate: (tab: string) => void;
  user: {
    name: string;
    location: string;
    totalSavings: number;
    groupsJoined: number;
    isCollector: boolean;
  };
  appState: {
    wishlist: any[];
    joinedGroups: any[];
    createdGroups: any[];
    waitlists: any[];
    deliveries: any[];
    messages: any[];
    reports: any[];
    availableGroups?: any[];
  };
  actions: {
    joinGroup: (group: any) => void;
    createGroup: (groupData: any) => void;
    getLocation: () => void;
    loadGroupMembers?: (groupId: number) => Promise<any[]>;
  };
}

export function GroupFormation({ onNavigate, user, appState, actions }: GroupFormationProps) {
  // Modal states
  const [createGroupModal, setCreateGroupModal] = useState(false);
  const [joinGroupModal, setJoinGroupModal] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [viewMembersModal, setViewMembersModal] = useState(false);
  const [membersToView, setMembersToView] = useState(null);
  const [membersLoading, setMembersLoading] = useState(false);

  // Constants
  const MAX_RADIUS_KM = 3;

  const fetchGroupMembers = async (group: any, onDone: (members: any[]) => void) => {
    if (!group) {
      onDone([]);
      return;
    }
    if (!actions.loadGroupMembers || !group.id) {
      onDone(group.membersList || []);
      return;
    }
    setMembersLoading(true);
    try {
      const members = await actions.loadGroupMembers(group.id);
      onDone(members || []);
    } catch (error) {
      console.error('Failed to load members', error);
      onDone(group.membersList || []);
    } finally {
      setMembersLoading(false);
    }
  };
  
  // Form states
  const [newGroupForm, setNewGroupForm] = useState({
    product: '',
    description: '',
    maxMembers: 10,
    location: user.location,
    category: 'groceries',
    radius: 2
  });

  // Update form location when user location changes
  useEffect(() => {
    setNewGroupForm(prev => ({
      ...prev,
      location: user.location
    }));
  }, [user.location]);

  const algorithms = [
    { id: 'kmeans', name: 'K-Means Clustering', description: 'Distance + profit optimization' },
    { id: 'kmedoids', name: 'K-Medoids', description: 'Robust to outliers' },
    { id: 'greedy', name: 'Greedy Radius', description: 'Fast heuristic approach' },
    { id: 'knapsack', name: 'Knapsack Solver', description: 'Constraint optimization' }
  ];

  const remoteGroups = appState.joinedGroups || [];
  const displayGroups = remoteGroups.length > 0 ? remoteGroups : appState.joinedGroups || [];

  const clusteringResults = {
    totalUsers: 247,
    clustersFormed: 18,
    avgGroupSize: 13.7,
    totalSavings: 45600,
    efficiency: 94.2
  };

  const handleCreateGroup = () => {
    setCreateGroupModal(true);
  };

  const handleCreateGroupSubmit = () => {
    if (!newGroupForm.product) {
      toast.error('Please enter a product name', { duration: 2000 });
      return;
    }
    // Enforce radius constraints: must be between 1 and 3 km
    const radiusVal = Number(newGroupForm.radius || 0);
    if (isNaN(radiusVal) || radiusVal < 1 || radiusVal > 3) {
      toast.error('Delivery radius must be between 1 km and 3 km', { duration: 3000 });
      return;
    }

    // clamp radius just in case
    newGroupForm.radius = Math.max(1, Math.min(3, radiusVal));

    actions.createGroup(newGroupForm);
    setCreateGroupModal(false);
    setNewGroupForm({
      product: '',
      description: '',
      maxMembers: 10,
      location: user.location,
      category: 'groceries',
      radius: 2
    });
    
    setTimeout(() => {
      onNavigate('chat');
    }, 2000);
  };

  const handleJoinGroupClick = (group: any) => {
    setSelectedGroup(group);
    setJoinGroupModal(true);
    fetchGroupMembers(group, (members) => {
      setSelectedGroup(prev => prev ? { ...prev, membersList: members } : prev);
    });
  };

  const handleJoinGroupConfirm = () => {
    if (selectedGroup) {
      actions.joinGroup(selectedGroup);
      setJoinGroupModal(false);
      setSelectedGroup(null);
      
      setTimeout(() => {
        onNavigate('chat');
      }, 2000);
    }
  };

  // volunteer flow removed

  const handleViewMembersClick = (group: any) => {
    setViewMembersModal(true);
    fetchGroupMembers(group, (members) => setMembersToView(members));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">My Groups</h1>
          <p className="text-muted-foreground">
            Groups you have joined and are actively participating in
          </p>
        </div>
        <Button className="w-fit" onClick={handleCreateGroup}>
          <Target className="h-4 w-4 mr-2" />
          Create New Group
        </Button>
      </div>

      {/* My Created Groups */}
      {appState.createdGroups.length > 0 && (
        <Card className="border-2 border-blue-200 bg-gradient-to-r from-blue-50 to-cyan-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Star className="h-5 w-5 text-blue-600" />
              My Created Groups
              <Badge className="bg-blue-600 text-white">{appState.createdGroups.length}</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {appState.createdGroups.map((group: any, index: number) => (
              <Card key={index} className="hover:shadow-md transition-shadow border-blue-300 bg-white">
                <CardContent className="p-4">
                  <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <h3 className="font-medium">{group.product}</h3>
                        <Badge className="bg-gradient-to-r from-blue-500 to-purple-500 text-white">
                          <Star className="h-3 w-3 mr-1" />
                          Creator
                        </Badge>
                        <Badge variant="secondary">Forming</Badge>
                      </div>
                      
                      {group.description && (
                        <p className="text-sm text-muted-foreground">{group.description}</p>
                      )}
                      
                      <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Users className="h-3 w-3" />
                          1/{group.maxMembers} members
                        </div>
                        <div className="flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          {group.location}
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          Just now
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                      <div className="text-right">
                        <div className="text-sm text-muted-foreground mb-1">Waiting for members</div>
                        <div className="text-xs bg-blue-100 text-blue-700 px-3 py-1 rounded-full">
                          Share with friends!
                        </div>
                      </div>
                      
                      <div className="flex gap-2">
                        <Button 
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            navigator.clipboard.writeText(`Join my bulk buy group for ${group.product}! Location: ${group.location}`);
                            toast.success('Link copied! Share with your neighbors 📋', { duration: 3000 });
                          }}
                        >
                          <Users className="h-3 w-3 mr-1" />
                          Invite
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => onNavigate('chat')}
                        >
                          <Eye className="h-3 w-3 mr-1" />
                          Manage
                        </Button>
                      </div>
                    </div>
                  </div>

                  {/* Progress bar */}
                  <div className="mt-3">
                    <div className="flex justify-between text-xs text-muted-foreground mb-1">
                      <span>Group Progress</span>
                      <span>{Math.round((1 / group.maxMembers) * 100)}%</span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div 
                        className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${(1 / group.maxMembers) * 100}%` }}
                      />
                    </div>
                    <div className="mt-2 p-2 bg-blue-50 border border-blue-200 rounded-lg">
                      <p className="text-xs text-blue-800">
                        💡 <strong>Creator Tip:</strong> Share your group link with neighbors to reach the minimum group size faster!
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Available Groups in Your Radius */}
      {appState.availableGroups && appState.availableGroups.length > 0 && (
        <Card className="border-2 border-green-200 bg-gradient-to-r from-green-50 to-emerald-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="h-5 w-5 text-green-600" />
              Available Groups in Your Radius
              <Badge className="bg-green-600 text-white">{appState.availableGroups.length}</Badge>
            </CardTitle>
            <p className="text-sm text-muted-foreground mt-2">
              Groups forming near you that you can join
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            {appState.availableGroups.map((group: any, index: number) => {
              const isLimitExceeded = group.members >= group.maxMembers;
              
              return (
                <Card key={index} className="hover:shadow-md transition-shadow border-green-300 bg-white">
                  <CardContent className="p-4">
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                      <div className="space-y-3 flex-1">
                        <div className="flex items-center gap-3">
                          <h3 className="font-semibold text-lg">{group.product}</h3>
                          <Badge variant="outline" className="border-green-500 text-green-600">
                            ✓ Available
                          </Badge>
                        </div>
                        
                        {group.description && (
                          <p className="text-sm text-muted-foreground">{group.description}</p>
                        )}
                        
                        {/* Group Details */}
                        <div className="bg-green-50 p-3 rounded-lg border border-green-200">
                          <div className="text-sm font-semibold text-green-900 mb-2">📊 Group Details</div>
                          <div className="grid grid-cols-2 gap-3 text-sm">
                            <div>
                              <span className="text-gray-600">Current Members:</span>
                              <div className="font-bold text-lg text-green-600">{group.members}/{group.maxMembers}</div>
                            </div>
                            <div>
                              <span className="text-gray-600">Qty per Member:</span>
                              <div className="font-bold text-lg text-green-600">{group.quantityPerMember || 1} unit(s)</div>
                            </div>
                            <div>
                              <span className="text-gray-600">Location:</span>
                              <div className="font-medium text-sm">{group.location}</div>
                            </div>
                            <div>
                              <span className="text-gray-600">Price/Unit:</span>
                              <div className="font-bold text-green-600">₹{group.pricePerUnit || 1500}</div>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2">
                        <Button 
                          onClick={() => handleJoinGroupClick(group)}
                          disabled={isLimitExceeded}
                          variant={isLimitExceeded ? "outline" : "default"}
                          className={isLimitExceeded ? "opacity-50 cursor-not-allowed" : ""}
                        >
                          {isLimitExceeded ? "Group Full" : "Join Group"}
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleViewMembersClick(group)}
                        >
                          <Users className="h-4 w-4 mr-2" />
                          Members
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </CardContent>
        </Card>
      )}

      {/* My Joined Groups */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5 text-blue-600" />
            My Groups ({displayGroups.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {displayGroups.length > 0 ? (
            displayGroups.map((group) => {
              const isActive = group.status === 'forming' || group.status === 'ready';
              const isDealClosed = group.status === 'closed' || group.status === 'completed';
              const isLimitExceeded = group.members >= group.maxMembers;
              
              return (
                <Card key={group.id} className={`${isDealClosed ? 'opacity-75' : ''} hover:shadow-md transition-shadow`}>
                  <CardContent className="p-4">
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                      <div className="space-y-3 flex-1">
                        <div className="flex items-center gap-3">
                          <h3 className="font-semibold text-lg">{group.product}</h3>
                          <Badge variant={isActive ? 'default' : 'destructive'}>
                            {isActive ? '✓ Active' : isDealClosed ? '✕ Closed' : 'Pending'}
                          </Badge>
                        </div>
                        
                        {/* Member Information */}
                        <div className="bg-blue-50 p-3 rounded-lg border border-blue-200">
                          <div className="text-sm font-semibold text-blue-900 mb-2">📊 Group Details</div>
                          <div className="grid grid-cols-2 gap-3 text-sm">
                            <div>
                              <span className="text-gray-600">Current Members:</span>
                              <div className="font-bold text-lg text-blue-600">{group.members}/{group.maxMembers}</div>
                            </div>
                            <div>
                              <span className="text-gray-600">Qty per Member:</span>
                              <div className="font-bold text-lg text-green-600">{group.quantityPerMember || 1} unit(s)</div>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                        <div className="text-right">
                          <div className="font-bold text-lg">₹{group.pricePerUnit || 1500}</div>
                          <div className="text-sm text-muted-foreground line-through">₹{group.originalPrice || Math.round((group.pricePerUnit || 1500) * 1.2)}</div>
                          <div className="text-sm text-green-600">Save ₹{group.savings || 200}</div>
                        </div>
                      </div>
                    </div>

                    {/* Progress bar */}
                    <div className="mt-4 pt-4 border-t">
                      <div className="flex justify-between text-xs text-muted-foreground mb-1">
                        <span>Group Progress</span>
                        <span>{Math.round((group.members / group.maxMembers) * 100)}%</span>
                      </div>
                      <div className="w-full bg-muted rounded-full h-2">
                        <div 
                          className="bg-primary h-2 rounded-full transition-all duration-300"
                          style={{ width: `${(group.members / group.maxMembers) * 100}%` }}
                        />
                      </div>
                      <div className="flex justify-between items-center mt-3">
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => handleViewMembersClick(group)}
                          className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                        >
                          <Eye className="h-3 w-3 mr-1" />
                          View Members ({group.members})
                        </Button>
                        
                        {isDealClosed ? (
                          <div className="text-sm font-semibold text-red-600 px-3 py-1 bg-red-50 rounded-lg">
                            🔒 {group.status === 'closed' ? 'Deal Closed' : 'Completed'}
                          </div>
                        ) : isLimitExceeded ? (
                          <div className="text-sm font-semibold text-orange-600 px-3 py-1 bg-orange-50 rounded-lg">
                            ⚠️ Limit Exceeded
                          </div>
                        ) : (
                          <Badge className="bg-green-100 text-green-800">✓ Active Deal</Badge>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })
          ) : (
            <div className="text-center py-12">
              <Users className="h-12 w-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 text-lg font-medium">You haven't joined any groups yet</p>
              <p className="text-gray-400 text-sm mt-2">Create a group or wait to be invited to join one</p>
              <Button className="mt-6" onClick={handleCreateGroup}>
                <Plus className="h-4 w-4 mr-2" />
                Create Your First Group
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Create Group Modal */}
      <Dialog open={createGroupModal} onOpenChange={setCreateGroupModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Plus className="h-5 w-5 text-blue-600" />
              Create New Group
            </DialogTitle>
            <DialogDescription>
              Start a new bulk buying group and invite neighbors to join
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div>
              <Label htmlFor="product">Product Name *</Label>
              <Input
                id="product"
                value={newGroupForm.product}
                onChange={(e) => setNewGroupForm(prev => ({ ...prev, product: e.target.value }))}
                placeholder="e.g., Organic Rice 25kg"
                className="mt-1"
              />
            </div>
            
            <div>
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={newGroupForm.description}
                onChange={(e) => setNewGroupForm(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Tell people more about this product..."
                className="mt-1"
                rows={3}
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="category">Category</Label>
                <Select 
                  value={newGroupForm.category} 
                  onValueChange={(value) => setNewGroupForm(prev => ({ ...prev, category: value }))}
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="groceries">🛒 Groceries</SelectItem>
                    <SelectItem value="household">🏠 Household</SelectItem>
                    <SelectItem value="electronics">📱 Electronics</SelectItem>
                    <SelectItem value="personal-care">🧴 Personal Care</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label htmlFor="maxMembers">Max Members</Label>
                <Select 
                  value={newGroupForm.maxMembers.toString()} 
                  onValueChange={(value) => setNewGroupForm(prev => ({ ...prev, maxMembers: parseInt(value) }))}
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="5">5 members</SelectItem>
                    <SelectItem value="10">10 members</SelectItem>
                    <SelectItem value="15">15 members</SelectItem>
                    <SelectItem value="20">20 members</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <div>
              <Label htmlFor="location">Location</Label>
              <div className="flex gap-2 mt-1">
                <Input
                  id="location"
                  value={newGroupForm.location}
                  onChange={(e) => setNewGroupForm(prev => ({ ...prev, location: e.target.value }))}
                  placeholder="Your area..."
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={actions.getLocation}
                >
                  <MapPin className="h-4 w-4" />
                </Button>
              </div>
            </div>
            
            <div>
              <Label htmlFor="radius">Delivery Radius: {newGroupForm.radius} km</Label>
              <Slider
                id="radius"
                value={[newGroupForm.radius]}
                onValueChange={(value) => {
                  const newRadius = Math.max(1, Math.min(3, value[0]));
                  setNewGroupForm(prev => ({ ...prev, radius: newRadius }));
                }}
                min={1}
                max={3}
                step={0.5}
                className="mt-2"
              />
              <p className="text-xs text-muted-foreground mt-2">Minimum: 1 km • Maximum: 3 km</p>
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateGroupModal(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreateGroupSubmit}>
              <Target className="h-4 w-4 mr-2" />
              Create Group
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Join Group Modal */}
      <Dialog open={joinGroupModal} onOpenChange={setJoinGroupModal}>
        <DialogContent className="sm:max-w-md max-h-[90vh] flex flex-col">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Users className="h-5 w-5 text-green-600" />
              Group Details
            </DialogTitle>
            <DialogDescription>
              {selectedGroup && `View details for ${selectedGroup.product} group`}
            </DialogDescription>
          </DialogHeader>
          
          {selectedGroup && (
            <div className="py-4 space-y-4 overflow-y-auto flex-1">
              <Card className="border-green-200 bg-green-50">
                <CardContent className="p-4">
                  <div className="space-y-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-semibold text-lg">{selectedGroup.product || selectedGroup.name}</h3>
                        <p className="text-sm text-muted-foreground">
                          {selectedGroup.members || selectedGroup.member_count || 0}/{selectedGroup.maxMembers || selectedGroup.max_members || 0} members
                        </p>
                      </div>
                      <Badge variant={selectedGroup.status === 'ready' ? 'default' : selectedGroup.status === 'closed' ? 'destructive' : 'secondary'}>
                        {selectedGroup.status === 'ready' ? '✓ Ready' : selectedGroup.status === 'closed' ? '✕ Closed' : '⏳ Forming'}
                      </Badge>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div className="p-2 bg-white rounded-lg">
                        <span className="text-muted-foreground text-xs">Price per Unit</span>
                        <div className="font-bold text-green-600">₹{selectedGroup.pricePerUnit || 0}</div>
                      </div>
                      <div className="p-2 bg-white rounded-lg">
                        <span className="text-muted-foreground text-xs">Your Savings</span>
                        <div className="font-bold text-green-600">₹{selectedGroup.savings || 0}</div>
                      </div>
                      <div className="p-2 bg-white rounded-lg">
                        <span className="text-muted-foreground text-xs">Qty per Member</span>
                        <div className="font-bold text-blue-600">{selectedGroup.quantityPerMember || 1} unit(s)</div>
                      </div>
                      <div className="p-2 bg-white rounded-lg">
                        <span className="text-muted-foreground text-xs">Estimated Time</span>
                        <div className="font-bold">{selectedGroup.estimatedCompletion || 'Pending'}</div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              {/* Members List */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <Label className="flex items-center gap-2 font-semibold">
                    <Users className="h-4 w-4" />
                    Current Members ({selectedGroup.membersList?.length || selectedGroup.members || 0})
                  </Label>
                </div>
                <Card className="max-h-48 overflow-y-auto">
                  <CardContent className="p-3">
                    <div className="space-y-2">
                      {membersLoading ? (
                        <p className="text-sm text-muted-foreground text-center py-2">Loading members...</p>
                      ) : selectedGroup.membersList && selectedGroup.membersList.length > 0 ? (
                        selectedGroup.membersList.map((member: any, index: number) => (
                          <div key={member.id || index} className="flex items-center justify-between p-2 bg-muted/50 rounded-lg hover:bg-muted transition-colors">
                            <div className="flex items-center gap-2">
                              <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white text-xs font-medium">
                                {(member.name || member.email || 'M').charAt(0)}
                              </div>
                              <div>
                                <div className="text-sm font-medium">{member.name || member.email || 'BulkBuy Member'}</div>
                              
                              </div>
                            </div>
                            <div className="text-xs text-muted-foreground">{member.joinedAt || member.joined_at || 'Recently'}</div>
                          </div>
                        ))
                      ) : (
                        <p className="text-sm text-muted-foreground text-center py-2">No members yet</p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>
              
              {selectedGroup.status === 'closed' ? (
                <div className="p-4 bg-red-50 rounded-lg border border-red-200">
                  <p className="text-sm font-semibold text-red-800">
                    🔒 Deal Closed
                  </p>
                  <p className="text-sm text-red-700 mt-1">
                    This group's deal has ended. You can no longer join this group.
                  </p>
                </div>
              ) : selectedGroup.members >= selectedGroup.maxMembers ? (
                <div className="p-4 bg-orange-50 rounded-lg border border-orange-200">
                  <p className="text-sm font-semibold text-orange-800">
                    ⚠️ Limit Exceeded
                  </p>
                  <p className="text-sm text-orange-700 mt-1">
                    This group has reached the maximum number of members. Joining is not available.
                  </p>
                </div>
              ) : (
                <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                  <p className="text-sm text-blue-800">
                    ✓ Deal is active • You will purchase {selectedGroup.quantityPerMember || 1} unit(s) of {selectedGroup.product}
                  </p>
                </div>
              )}
            </div>
          )}
          
          <DialogFooter className="flex-shrink-0">
            <Button variant="outline" onClick={() => setJoinGroupModal(false)}>
              Close
            </Button>
            {selectedGroup && selectedGroup.status !== 'closed' && selectedGroup.members < selectedGroup.maxMembers && (
              <Button onClick={handleJoinGroupConfirm} className="bg-green-600 hover:bg-green-700">
                <CheckCircle className="h-4 w-4 mr-2" />
                Confirm Join
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View Members Modal */}
      <Dialog open={viewMembersModal} onOpenChange={setViewMembersModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Users className="h-5 w-5 text-green-600" />
              Group Members
            </DialogTitle>
            <DialogDescription>
              {membersToView && `View members of the group`}
            </DialogDescription>
          </DialogHeader>
          
          {membersToView && (
            <div className="py-4 space-y-4">
              <Card className="border-green-200 bg-green-50">
                <CardContent className="p-4">
                  <div className="space-y-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-medium">Group Members</h3>
                        <p className="text-sm text-muted-foreground">
                          {membersToView.length} members
                        </p>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-muted-foreground">Distance:</span>
                        <div className="font-medium">1.2 km</div>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Savings:</span>
                        <div className="font-medium text-green-600">₹320</div>
                      </div>
                    </div>
                    
                    <div className="text-sm">
                      <span className="text-muted-foreground">Estimated completion:</span>
                      <div className="font-medium">2 hours</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              {/* Members List */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <Label className="flex items-center gap-2">
                    <Eye className="h-4 w-4" />
                    Current Members ({membersToView?.length || 0})
                  </Label>
                </div>
                <Card className="max-h-48 overflow-y-auto">
                  <CardContent className="p-3">
                    <div className="space-y-2">
                      {membersLoading ? (
                        <p className="text-sm text-muted-foreground text-center py-2">Loading members...</p>
                      ) : membersToView && membersToView.length > 0 ? (
                        membersToView.map((member: any, index: number) => (
                          <div key={member.id || index} className="flex items-center justify-between p-2 bg-muted/50 rounded-lg hover:bg-muted transition-colors">
                            <div className="flex items-center gap-2">
                              <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white text-xs font-medium">
                                {(member.name || member.email || 'M').charAt(0)}
                              </div>
                              <div>
                                <div className="text-sm font-medium">{member.name || member.email || 'BulkBuy Member'}</div>
                                
                              </div>
                            </div>
                            <div className="text-xs text-muted-foreground">{member.joinedAt || member.joined_at || 'Recently'}</div>
                          </div>
                        ))
                      ) : (
                        <p className="text-sm text-muted-foreground text-center py-2">No members yet</p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>
              
              <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                <p className="text-sm text-blue-800">
                  💡 By joining this group, you agree to purchase the item when the group reaches the minimum size.
                </p>
              </div>
            </div>
          )}
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setViewMembersModal(false)}>
              Cancel
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Volunteer modal and related UI removed */}
    </div>
  );
}
