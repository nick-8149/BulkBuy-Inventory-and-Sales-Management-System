import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from './ui/dropdown-menu';
import { toast } from 'sonner';
import { 
  User, 
  Heart, 
  ShoppingCart, 
  TrendingUp, 
  Star, 
  Award,
  Download,
  Calendar,
  DollarSign,
  Shield,
  FileSpreadsheet,
  FileText,
  File
} from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface UserDashboardProps {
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
    exportReport: (type: string) => void;
  };
}

export function UserDashboard({ onNavigate, user, appState, actions }: UserDashboardProps) {
  const userStats = {
    totalSavings: 12450,
    ordersCompleted: 23,
    groupsJoined: 18,
    averageDiscount: 22,
    favoriteProducts: 12,
    currentLevel: 'Gold Member',
    nextLevelProgress: 68,
    fraudScore: 0.02 // Low fraud risk
  };

  const recentOrders = [
    {
      id: 1,
      product: 'Organic Rice 25kg',
      groupSize: 12,
      originalPrice: 2000,
      paidPrice: 1680,
      savings: 320,
      status: 'delivered',
      date: '2024-01-15',
      rating: 5
    },
    {
      id: 2,
      product: 'Premium Cooking Oil',
      groupSize: 8,
      originalPrice: 1000,
      paidPrice: 820,
      savings: 180,
      status: 'in_transit',
      date: '2024-01-18',
      rating: null
    },
    {
      id: 3,
      product: 'Household Essentials',
      groupSize: 15,
      originalPrice: 800,
      paidPrice: 640,
      savings: 160,
      status: 'forming',
      date: '2024-01-20',
      rating: null
    }
  ];

  const favorites = [
    {
      id: 1,
      name: 'Organic Basmati Rice',
      currentPrice: 1680,
      originalPrice: 2000,
      discount: 16,
      availability: 'in_stock',
      image: '/products/rice.jpg'
    },
    {
      id: 2,
      name: 'Premium Cooking Oil',
      currentPrice: 820,
      originalPrice: 1000,
      discount: 18,
      availability: 'in_stock',
      image: '/products/oil.jpg'
    },
    {
      id: 3,
      name: 'Household Detergent',
      currentPrice: 640,
      originalPrice: 800,
      discount: 20,
      availability: 'limited',
      image: '/products/detergent.jpg'
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'delivered': return 'text-green-600';
      case 'in_transit': return 'text-blue-600';
      case 'forming': return 'text-yellow-600';
      default: return 'text-gray-600';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">My Dashboard</h1>
          <p className="text-muted-foreground">
            Track your savings and orders
          </p>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-green-600">₹{userStats.totalSavings.toLocaleString()}</div>
            <div className="text-sm text-muted-foreground">Total Savings</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold">{userStats.ordersCompleted}</div>
            <div className="text-sm text-muted-foreground">Orders Completed</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold">{userStats.averageDiscount}%</div>
            <div className="text-sm text-muted-foreground">Avg Discount</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold">{userStats.groupsJoined}</div>
            <div className="text-sm text-muted-foreground">Groups Joined</div>
          </CardContent>
        </Card>
      </div>

      {/* User Level Progress */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Award className="h-5 w-5" />
            Member Level
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between mb-2">
            <Badge variant="default" className="bg-yellow-500">
              {userStats.currentLevel}
            </Badge>
            <span className="text-sm text-muted-foreground">
              Progress to Platinum: {userStats.nextLevelProgress}%
            </span>
          </div>
          <Progress value={userStats.nextLevelProgress} className="h-2 mb-3" />
          <p className="text-sm text-muted-foreground">
            Complete 5 more orders to unlock Platinum benefits: 25% bonus discounts and priority group access
          </p>
        </CardContent>
      </Card>

      <Tabs defaultValue="orders" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="orders">Recent Orders</TabsTrigger>
          <TabsTrigger value="favorites">Favorites</TabsTrigger>
        </TabsList>

        <TabsContent value="orders" className="space-y-4">
          {recentOrders.map((order) => (
            <Card key={order.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <h3 className="font-medium">{order.product}</h3>
                      <Badge variant="outline" className={getStatusColor(order.status)}>
                        {order.status.replace('_', ' ').toUpperCase()}
                      </Badge>
                    </div>
                    
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
                      <div>
                        <span className="text-muted-foreground">Group Size: </span>
                        <span className="font-medium">{order.groupSize} members</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Original: </span>
                        <span className="line-through">₹{order.originalPrice}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Paid: </span>
                        <span className="font-medium">₹{order.paidPrice}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Saved: </span>
                        <span className="font-medium text-green-600">₹{order.savings}</span>
                      </div>
                    </div>

                    <div className="text-sm text-muted-foreground">
                      Order Date: {order.date}
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2">
                    {order.status === 'delivered' && !order.rating && (
                      <Button variant="outline" size="sm">
                        <Star className="h-4 w-4 mr-2" />
                        Rate Order
                      </Button>
                    )}
                    {order.rating && (
                      <div className="flex items-center gap-1">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`h-3 w-3 ${
                              i < order.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'
                            }`}
                          />
                        ))}
                      </div>
                    )}
                    <Button variant="outline" size="sm">
                      <Eye className="h-4 w-4 mr-2" />
                      View Details
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="favorites" className="space-y-4">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {favorites.map((item) => (
              <Card key={item.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="aspect-video bg-muted rounded-lg mb-3 flex items-center justify-center">
                    <ImageWithFallback
                      src={`https://images.unsplash.com/photo-1586985289688-ca3cf47d3e6e?w=300&h=200&fit=crop`}
                      alt={item.name}
                      className="w-full h-full object-cover rounded-lg"
                    />
                  </div>
                  
                  <h3 className="font-medium mb-2">{item.name}</h3>
                  
                  <div className="space-y-2 mb-3">
                    <div className="flex items-center justify-between">
                      <span className="text-lg font-bold">₹{item.currentPrice}</span>
                      <span className="text-sm text-muted-foreground line-through">₹{item.originalPrice}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <Badge variant="secondary">{item.discount}% off</Badge>
                      <Badge variant={item.availability === 'in_stock' ? 'default' : 'destructive'}>
                        {item.availability === 'in_stock' ? 'In Stock' : 'Limited'}
                      </Badge>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button size="sm" className="flex-1">
                      <ShoppingCart className="h-4 w-4 mr-2" />
                      Join Group
                    </Button>
                    <Button variant="outline" size="sm">
                      <Heart className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {/* Fraud Detection Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Account Security
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Fraud Risk Score</p>
              <p className="text-xs text-muted-foreground">AI-powered anomaly detection</p>
            </div>
            <div className="text-right">
              <div className="text-lg font-bold text-green-600">{userStats.fraudScore}%</div>
              <Badge variant="secondary" className="bg-green-100 text-green-800">
                Low Risk
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
