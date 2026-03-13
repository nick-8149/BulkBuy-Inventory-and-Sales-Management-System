import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { toast } from 'sonner';
import { 
  Truck, 
  MapPin, 
  Clock, 
  Route, 
  CheckCircle, 
  Package,
  Navigation,
  BarChart3,
  Zap,
  Target,
  Users,
  TrendingDown,
  Award
} from 'lucide-react';

export function DeliveryTracking() {
  const [selectedRoute, setSelectedRoute] = useState('optimized');

  const handleTrackLive = (delivery: any) => {
    toast.loading(`Getting live location for ${delivery.product}...`, { duration: 1000 });
    
    setTimeout(() => {
      toast.success(
        `📍 Live Location: ${delivery.currentLocation}\n🚚 Collector: ${delivery.collector}\n⏰ ETA: ${delivery.estimatedArrival}`,
        { duration: 5000 }
      );
    }, 1000);
  };

  const activeDeliveries = [
    {
      id: 1,
      groupId: 'GRP-001',
      product: 'Organic Rice 25kg',
      collector: 'Priya Sharma',
      status: 'in_transit',
      progress: 75,
      estimatedArrival: '2:30 PM',
      stops: 12,
      completedStops: 9,
      currentLocation: 'Koramangala 5th Block',
      totalDistance: 8.5,
      coveredDistance: 6.4
    },
    {
      id: 2,
      groupId: 'GRP-002',
      product: 'Cooking Oil Bundle',
      collector: 'Rajesh Kumar',
      status: 'at_vendor',
      progress: 25,
      estimatedArrival: '4:00 PM',
      stops: 8,
      completedStops: 0,
      currentLocation: 'Wholesale Market',
      totalDistance: 12.3,
      coveredDistance: 0
    },
    {
      id: 3,
      groupId: 'GRP-003',
      product: 'Household Essentials',
      collector: 'Anita Reddy',
      status: 'delivered',
      progress: 100,
      estimatedArrival: 'Completed',
      stops: 15,
      completedStops: 15,
      currentLocation: 'All locations covered',
      totalDistance: 10.2,
      coveredDistance: 10.2
    }
  ];

  const routeOptimization = {
    baseline: {
      totalDistance: 45.8,
      totalTime: 180,
      fuelCost: 1200,
      stops: 35
    },
    optimized: {
      totalDistance: 28.3,
      totalTime: 110,
      fuelCost: 750,
      stops: 35
    },
    savings: {
      distance: 38.2,
      time: 38.9,
      cost: 37.5
    }
  };

  const vrpMetrics = {
    algorithmsUsed: ['Google OR-Tools VRP', 'Team Orienteering Problem', 'Clarke-Wright Savings'],
    optimizationFactor: 94.2,
    deliveryEfficiency: 89.7,
    customerSatisfaction: 4.8,
    avgStopsReduction: 62.3
  };

  const deliveryStats = [
    { label: 'Active Routes', value: '23', change: '+5' },
    { label: 'Avg Delivery Time', value: '2.1h', change: '-0.3h' },
    { label: 'Route Efficiency', value: '94%', change: '+8%' },
    { label: 'Cost Savings', value: '₹15.2K', change: '+₹3.1K' }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'delivered': return 'bg-green-500';
      case 'in_transit': return 'bg-blue-500';
      case 'at_vendor': return 'bg-yellow-500';
      default: return 'bg-gray-500';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'delivered': return 'Delivered';
      case 'in_transit': return 'In Transit';
      case 'at_vendor': return 'At Vendor';
      default: return 'Unknown';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Delivery Optimization</h1>
          <p className="text-muted-foreground">
            AI-powered route optimization using Google OR-Tools for maximum efficiency
          </p>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {deliveryStats.map((stat, index) => (
          <Card key={index}>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold">{stat.value}</div>
              <div className="text-sm text-muted-foreground">{stat.label}</div>
              <Badge variant="secondary" className="mt-2 text-xs">
                {stat.change}
              </Badge>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Route Optimization Comparison */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5" />
            VRP Algorithm Performance
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="space-y-4">
              <h3 className="font-medium">Baseline Route</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Total Distance</span>
                  <span className="font-medium">{routeOptimization.baseline.totalDistance} km</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Total Time</span>
                  <span className="font-medium">{routeOptimization.baseline.totalTime} min</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Fuel Cost</span>
                  <span className="font-medium">₹{routeOptimization.baseline.fuelCost}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Stops</span>
                  <span className="font-medium">{routeOptimization.baseline.stops}</span>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="font-medium">Optimized Route</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Total Distance</span>
                  <span className="font-medium text-green-600">{routeOptimization.optimized.totalDistance} km</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Total Time</span>
                  <span className="font-medium text-green-600">{routeOptimization.optimized.totalTime} min</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Fuel Cost</span>
                  <span className="font-medium text-green-600">₹{routeOptimization.optimized.fuelCost}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Stops</span>
                  <span className="font-medium">{routeOptimization.optimized.stops}</span>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="font-medium flex items-center gap-2">
                <TrendingDown className="h-4 w-4 text-green-500" />
                Savings Achieved
              </h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Distance Saved</span>
                  <Badge variant="secondary" className="bg-green-100 text-green-800">
                    {routeOptimization.savings.distance}%
                  </Badge>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Time Saved</span>
                  <Badge variant="secondary" className="bg-green-100 text-green-800">
                    {routeOptimization.savings.time}%
                  </Badge>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Cost Saved</span>
                  <Badge variant="secondary" className="bg-green-100 text-green-800">
                    {routeOptimization.savings.cost}%
                  </Badge>
                </div>
                <div className="p-3 bg-green-50 rounded-lg border border-green-200">
                  <div className="text-sm font-medium text-green-900">Total Savings</div>
                  <div className="text-lg font-bold text-green-900">₹450/day</div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-6 border-t">
            <h3 className="font-medium mb-3">Algorithm Details</h3>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <div className="text-sm font-medium">Algorithms Used:</div>
                {vrpMetrics.algorithmsUsed.map((algorithm, index) => (
                  <Badge key={index} variant="outline" className="mr-2 mb-1">
                    {algorithm}
                  </Badge>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <div className="text-muted-foreground">Optimization Factor</div>
                  <div className="font-medium">{vrpMetrics.optimizationFactor}%</div>
                </div>
                <div>
                  <div className="text-muted-foreground">Delivery Efficiency</div>
                  <div className="font-medium">{vrpMetrics.deliveryEfficiency}%</div>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Live Tracking */}
      <Tabs defaultValue="active" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="active">Active Deliveries</TabsTrigger>
          <TabsTrigger value="map">Route Visualization</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="active" className="space-y-4">
          {activeDeliveries.map((delivery) => (
            <Card key={delivery.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <h3 className="font-medium">{delivery.product}</h3>
                      <Badge variant="outline" className={`${getStatusColor(delivery.status)} text-white border-0`}>
                        {getStatusText(delivery.status)}
                      </Badge>
                      <Badge variant="secondary">
                        {delivery.groupId}
                      </Badge>
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
                      <div className="flex items-center gap-1 text-muted-foreground">
                        <Users className="h-3 w-3" />
                        Collector: {delivery.collector}
                      </div>
                      <div className="flex items-center gap-1 text-muted-foreground">
                        <MapPin className="h-3 w-3" />
                        {delivery.currentLocation}
                      </div>
                      <div className="flex items-center gap-1 text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        ETA: {delivery.estimatedArrival}
                      </div>
                      <div className="flex items-center gap-1 text-muted-foreground">
                        <Package className="h-3 w-3" />
                        {delivery.completedStops}/{delivery.stops} stops
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Delivery Progress</span>
                        <span className="font-medium">{delivery.progress}%</span>
                      </div>
                      <Progress value={delivery.progress} className="h-2" />
                      <div className="flex justify-between text-xs text-muted-foreground">
                        <span>{delivery.coveredDistance}km covered</span>
                        <span>{delivery.totalDistance}km total</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2">
                    <Button variant="outline" size="sm" onClick={() => handleTrackLive(delivery)}>
                      <Navigation className="h-4 w-4 mr-2" />
                      Track Live
                    </Button>
                    <Button variant="outline" size="sm">
                      <MapPin className="h-4 w-4 mr-2" />
                      View Route
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="map" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Route Visualization</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-96 bg-muted rounded-lg flex items-center justify-center relative overflow-hidden">
                {/* Simulated route map */}
                <div className="absolute inset-0 bg-gradient-to-br from-blue-50 to-green-50">
                  {/* Route lines */}
                  <div className="absolute top-4 left-4 w-48 h-2 bg-blue-400 rounded-full opacity-60 transform rotate-45" />
                  <div className="absolute top-12 right-8 w-32 h-2 bg-green-400 rounded-full opacity-60 transform rotate-12" />
                  <div className="absolute bottom-8 left-12 w-40 h-2 bg-purple-400 rounded-full opacity-60 transform -rotate-12" />
                  
                  {/* Delivery points */}
                  <div className="absolute top-8 left-8 w-4 h-4 bg-blue-600 rounded-full animate-pulse" />
                  <div className="absolute top-16 left-16 w-3 h-3 bg-blue-500 rounded-full" />
                  <div className="absolute top-20 left-24 w-3 h-3 bg-blue-500 rounded-full" />
                  
                  <div className="absolute top-20 right-16 w-4 h-4 bg-green-600 rounded-full animate-pulse" />
                  <div className="absolute top-28 right-12 w-3 h-3 bg-green-500 rounded-full" />
                  
                  <div className="absolute bottom-12 left-20 w-4 h-4 bg-purple-600 rounded-full animate-pulse" />
                  <div className="absolute bottom-16 left-28 w-3 h-3 bg-purple-500 rounded-full" />
                </div>
                
                <div className="bg-background/90 backdrop-blur-sm rounded-lg p-6 text-center max-w-md">
                  <Route className="h-12 w-12 mx-auto mb-3 text-primary" />
                  <h3 className="font-medium mb-2">Real-time Route Optimization</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Live tracking of {activeDeliveries.filter(d => d.status !== 'delivered').length} active delivery routes 
                    with dynamic re-optimization based on traffic and new orders.
                  </p>
                  <div className="grid grid-cols-2 gap-4 text-xs">
                    <div className="text-center">
                      <div className="font-bold text-blue-600">3</div>
                      <div className="text-muted-foreground">Active Routes</div>
                    </div>
                    <div className="text-center">
                      <div className="font-bold text-green-600">38%</div>
                      <div className="text-muted-foreground">Distance Saved</div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          <div className="grid md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Performance Metrics</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Customer Satisfaction</span>
                    <div className="flex items-center gap-2">
                      <Progress value={vrpMetrics.customerSatisfaction * 20} className="w-20 h-2" />
                      <span className="font-medium">{vrpMetrics.customerSatisfaction}/5</span>
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Route Efficiency</span>
                    <div className="flex items-center gap-2">
                      <Progress value={vrpMetrics.deliveryEfficiency} className="w-20 h-2" />
                      <span className="font-medium">{vrpMetrics.deliveryEfficiency}%</span>
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Optimization Factor</span>
                    <div className="flex items-center gap-2">
                      <Progress value={vrpMetrics.optimizationFactor} className="w-20 h-2" />
                      <span className="font-medium">{vrpMetrics.optimizationFactor}%</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Weekly Trends</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="text-center p-4 bg-muted rounded-lg">
                    <div className="text-2xl font-bold text-green-600">+38%</div>
                    <div className="text-sm text-muted-foreground">Route Efficiency Improvement</div>
                  </div>
                  <div className="text-center p-4 bg-muted rounded-lg">
                    <div className="text-2xl font-bold text-blue-600">-₹15.2K</div>
                    <div className="text-sm text-muted-foreground">Weekly Cost Reduction</div>
                  </div>
                  <div className="text-center p-4 bg-muted rounded-lg">
                    <div className="text-2xl font-bold text-purple-600">94.2%</div>
                    <div className="text-sm text-muted-foreground">On-time Delivery Rate</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
