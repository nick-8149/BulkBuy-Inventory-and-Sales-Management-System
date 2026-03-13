import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Switch } from './ui/switch';
import { Label } from './ui/label';
import { Progress } from './ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from './ui/dialog';
import { toast } from 'sonner';
import { 
  Award, 
  MapPin, 
  Users, 
  Clock, 
  CheckCircle, 
  Star,
  Truck,
  Gift,
  Target,
  TrendingUp,
  Route,
  MessageSquare,
  Eye,
  Package
} from 'lucide-react';

interface CollectorFlowProps {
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
  };
  actions: {
    volunteerToCollect: (group: any) => void;
    getLocation: () => void;
  };
}

export function CollectorFlow({ onNavigate, user, appState, actions }: CollectorFlowProps) {
  const [isCollectorMode, setIsCollectorMode] = useState(user.isCollector);
  const [selectedGroup, setSelectedGroup] = useState(null);

  const handleVolunteerClick = (group: any) => {
    actions.volunteerToCollect(group);
    setTimeout(() => {
      onNavigate('delivery');
    }, 2000);
  };

  const handleJoinWaitlist = (group: any) => {
    toast.success(`Added to waitlist for ${group.product}! 📋`, { duration: 3000 });
    toast.info('We\'ll notify you when this group is ready for collection', { duration: 4000 });
  };

  const handleGetLocation = () => {
    actions.getLocation();
  };

  const handleContactMembers = (group: any) => {
    toast.info(`Opening contact details for ${group.product} group members`, { duration: 2000 });
  };

  const handleViewChat = (group: any) => {
    toast.info(`Opening group chat for ${group.product}`, { duration: 2000 });
    setTimeout(() => {
      onNavigate('chat');
    }, 1000);
  };

  const availableGroups = [
    {
      id: 1,
      product: 'Organic Rice 25kg',
      members: 12,
      totalValue: 20160,
      location: 'Koramangala Cluster',
      distance: 0.8,
      collectorDiscount: 8,
      estimatedTime: '2 hours',
      status: 'ready',
      priority: 'high',
      centroidDistance: 0.3,
      mstCenter: true
    },
    {
      id: 2,
      product: 'Premium Cooking Oil Bundle',
      members: 8,
      totalValue: 6560,
      location: 'Indiranagar Cluster',
      distance: 1.5,
      collectorDiscount: 6,
      estimatedTime: '3 hours',
      status: 'forming',
      priority: 'medium',
      centroidDistance: 0.5,
      mstCenter: false
    },
    {
      id: 3,
      product: 'Household Essentials Pack',
      members: 15,
      totalValue: 9600,
      location: 'Whitefield Cluster',
      distance: 2.1,
      collectorDiscount: 10,
      estimatedTime: '1.5 hours',
      status: 'ready',
      priority: 'high',
      centroidDistance: 0.2,
      mstCenter: true
    }
  ];

  const myCollections = [
    {
      id: 1,
      product: 'Pulses Combo Pack',
      completedAt: '2024-01-15',
      members: 10,
      discount: 150,
      rating: 4.9,
      feedback: 'Excellent coordination and timely delivery'
    },
    {
      id: 2,
      product: 'Organic Vegetables',
      completedAt: '2024-01-12',
      members: 7,
      discount: 89,
      rating: 4.7,
      feedback: 'Great communication throughout the process'
    },
    {
      id: 3,
      product: 'Cleaning Supplies',
      completedAt: '2024-01-08',
      members: 12,
      discount: 200,
      rating: 5.0,
      feedback: 'Perfect timing and organization'
    }
  ];

  const collectorStats = {
    totalCollections: 23,
    totalSavings: 4560,
    averageRating: 4.8,
    successRate: 98.5,
    level: 'Gold Collector',
    nextLevelProgress: 75
  };

  const algorithmResults = {
    closestToCentroid: availableGroups[0],
    mstCenter: availableGroups[2],
    highestValue: availableGroups[0],
    recommended: availableGroups[0]
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Collector Dashboard</h1>
          <p className="text-muted-foreground">
            Become a volunteer collector and earn extra discounts while helping your community
          </p>
        </div>
        
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <Label htmlFor="collector-mode">Collector Mode</Label>
            <Switch
              id="collector-mode"
              checked={isCollectorMode}
              onCheckedChange={setIsCollectorMode}
            />
          </div>
          {isCollectorMode && (
            <Badge variant="default" className="flex items-center gap-1">
              <Award className="h-3 w-3" />
              {collectorStats.level}
            </Badge>
          )}
        </div>
      </div>

      {/* Collector Stats */}
      {isCollectorMode && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Award className="h-5 w-5" />
              Collector Performance
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <div className="text-center p-3 bg-muted rounded-lg">
                <div className="text-2xl font-bold">{collectorStats.totalCollections}</div>
                <div className="text-sm text-muted-foreground">Total Collections</div>
              </div>
              <div className="text-center p-3 bg-muted rounded-lg">
                <div className="text-2xl font-bold">₹{collectorStats.totalSavings}</div>
                <div className="text-sm text-muted-foreground">Total Earned</div>
              </div>
              <div className="text-center p-3 bg-muted rounded-lg">
                <div className="text-2xl font-bold">{collectorStats.averageRating}</div>
                <div className="text-sm text-muted-foreground">Avg Rating</div>
              </div>
              <div className="text-center p-3 bg-muted rounded-lg">
                <div className="text-2xl font-bold">{collectorStats.successRate}%</div>
                <div className="text-sm text-muted-foreground">Success Rate</div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Progress to Platinum Collector</span>
                <span>{collectorStats.nextLevelProgress}%</span>
              </div>
              <Progress value={collectorStats.nextLevelProgress} className="h-2" />
              <p className="text-xs text-muted-foreground">
                Complete 7 more collections to reach Platinum level and unlock 15% bonus discounts
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Collector Benefits */}
      <Card className="bg-gradient-to-r from-amber-50 to-orange-50 border-amber-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-amber-700">
            <Award className="h-5 w-5" />
            Why Become a Collector? 🌟
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h3 className="font-semibold text-amber-800 mb-4">🎁 Amazing Benefits</h3>
              <div className="space-y-3">
                <div className="flex items-center gap-4 p-4 bg-white rounded-xl shadow-sm">
                  <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full flex items-center justify-center">
                    <Target className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <div className="font-medium">Extra Discounts</div>
                    <div className="text-sm text-muted-foreground">Get 5-10% additional savings</div>
                  </div>
                </div>
                <div className="flex items-center gap-4 p-4 bg-white rounded-xl shadow-sm">
                  <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full flex items-center justify-center">
                    <Users className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <div className="font-medium">Help Your Community</div>
                    <div className="text-sm text-muted-foreground">Make shopping easier for neighbors</div>
                  </div>
                </div>
                <div className="flex items-center gap-4 p-4 bg-white rounded-xl shadow-sm">
                  <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
                    <Star className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <div className="font-medium">Build Reputation</div>
                    <div className="text-sm text-muted-foreground">Earn ratings and unlock perks</div>
                  </div>
                </div>
                <div className="flex items-center gap-4 p-4 bg-white rounded-xl shadow-sm">
                  <div className="w-12 h-12 bg-gradient-to-r from-orange-500 to-red-500 rounded-full flex items-center justify-center">
                    <Truck className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <div className="font-medium">Convenient Delivery</div>
                    <div className="text-sm text-muted-foreground">Single pickup point for everyone</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="bg-white p-6 rounded-xl shadow-sm border border-amber-200">
                <h3 className="font-semibold text-amber-800 mb-4">🏆 Best Group Match</h3>
                <div className="space-y-3">
                  <div className="p-4 bg-gradient-to-r from-amber-100 to-orange-100 rounded-lg">
                    <div className="font-bold text-lg text-amber-800">
                      {algorithmResults.recommended.product}
                    </div>
                    <div className="text-sm text-amber-700">
                      Perfect location • Great savings • High demand
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="text-center p-3 bg-amber-50 rounded-lg">
                      <div className="font-bold text-amber-600">8%</div>
                      <div className="text-xs text-amber-700">Extra Discount</div>
                    </div>
                    <div className="text-center p-3 bg-amber-50 rounded-lg">
                      <div className="font-bold text-amber-600">0.8km</div>
                      <div className="text-xs text-amber-700">From You</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="available" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="available">Available Groups</TabsTrigger>
          <TabsTrigger value="history">Collection History</TabsTrigger>
        </TabsList>

        <TabsContent value="available" className="space-y-4">
          {availableGroups.map((group) => (
            <Card key={group.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <h3 className="font-medium">{group.product}</h3>
                      <Badge variant={group.status === 'ready' ? 'default' : 'secondary'}>
                        {group.status === 'ready' ? 'Ready to Collect' : 'Still Forming'}
                      </Badge>
                      {group.priority === 'high' && (
                        <Badge variant="destructive">High Priority</Badge>
                      )}
                      {group.mstCenter && (
                        <Badge variant="outline" className="text-green-600 border-green-600">
                          MST Center
                        </Badge>
                      )}
                    </div>
                    
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
                      <div className="flex items-center gap-1 text-muted-foreground">
                        <Users className="h-3 w-3" />
                        {group.members} members
                      </div>
                      <div className="flex items-center gap-1 text-muted-foreground">
                        <MapPin className="h-3 w-3" />
                        {group.distance} km away
                      </div>
                      <div className="flex items-center gap-1 text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        {group.estimatedTime}
                      </div>
                      <div className="flex items-center gap-1 text-green-600">
                        <Gift className="h-3 w-3" />
                        {group.collectorDiscount}% extra discount
                      </div>
                    </div>

                    <div className="text-sm">
                      <span className="text-muted-foreground">Total Order Value: </span>
                      <span className="font-medium">₹{group.totalValue.toLocaleString()}</span>
                      <span className="text-muted-foreground"> • Location: </span>
                      <span className="font-medium">{group.location}</span>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3">
                    {group.status === 'ready' ? (
                      <Button 
                        className="flex-1"
                        onClick={() => handleVolunteerClick(group)}
                      >
                        <Award className="h-4 w-4 mr-2" />
                        Volunteer to Collect
                      </Button>
                    ) : (
                      <Button 
                        variant="outline" 
                        className="flex-1"
                        onClick={() => handleJoinWaitlist(group)}
                      >
                        <Clock className="h-4 w-4 mr-2" />
                        Join Waitlist
                      </Button>
                    )}
                    <Button 
                      variant="outline" 
                      size="icon"
                      onClick={handleGetLocation}
                      title="Get directions"
                    >
                      <MapPin className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                {group.status === 'ready' && (
                  <div className="mt-4 pt-4 border-t">
                    <div className="flex items-center justify-between text-sm mb-2">
                      <span className="text-muted-foreground">Collection Progress</span>
                      <span className="font-medium">Ready for pickup</span>
                    </div>
                    <Progress value={100} className="h-2" />
                    <div className="flex justify-between mt-2 text-xs text-muted-foreground">
                      <span>All orders confirmed</span>
                      <span>Vendor ready</span>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="history" className="space-y-4">
          {myCollections.map((collection) => (
            <Card key={collection.id}>
              <CardContent className="p-4">
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <h3 className="font-medium">{collection.product}</h3>
                      <Badge variant="outline" className="text-green-600 border-green-600">
                        <CheckCircle className="h-3 w-3 mr-1" />
                        Completed
                      </Badge>
                    </div>
                    
                    <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Users className="h-3 w-3" />
                        {collection.members} members
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {collection.completedAt}
                      </div>
                      <div className="flex items-center gap-1 text-green-600">
                        <Gift className="h-3 w-3" />
                        ₹{collection.discount} earned
                      </div>
                      <div className="flex items-center gap-1">
                        <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                        {collection.rating}
                      </div>
                    </div>

                    <p className="text-sm italic text-muted-foreground">
                      "{collection.feedback}"
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => handleContactMembers(collection)}
                    >
                      <MessageSquare className="h-4 w-4 mr-2" />
                      Contact Members
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => handleViewChat(collection)}
                    >
                      <MessageSquare className="h-4 w-4 mr-2" />
                      View Chat
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>
      </Tabs>
    </div>
  );
}
