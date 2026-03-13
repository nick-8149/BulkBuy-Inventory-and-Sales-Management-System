import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { Separator } from './ui/separator';
import { 
  Users, 
  MapPin,
  Target,
  Clock,
  Package,
  TrendingUp,
  Award,
  ShoppingBag,
  Receipt,
  Download,
  CreditCard
} from 'lucide-react';

interface AdminDashboardProps {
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

// Countdown Timer Component
function CountdownTimer({ targetHours }: { targetHours: number }) {
  const [timeLeft, setTimeLeft] = useState({
    hours: targetHours,
    minutes: 0,
    seconds: 0,
    isExpired: false
  });

  useEffect(() => {
    // Calculate initial remaining time
    const initialSeconds = targetHours * 60 * 60;
    let remainingSeconds = initialSeconds;

    const updateTimer = () => {
      if (remainingSeconds <= 0) {
        setTimeLeft({ hours: 0, minutes: 0, seconds: 0, isExpired: true });
        return;
      }

      remainingSeconds -= 1;
      const hours = Math.floor(remainingSeconds / 3600);
      const minutes = Math.floor((remainingSeconds % 3600) / 60);
      const seconds = remainingSeconds % 60;

      setTimeLeft({ hours, minutes, seconds, isExpired: false });
    };

    const timer = setInterval(updateTimer, 1000);

    return () => clearInterval(timer);
  }, [targetHours]);

  if (timeLeft.isExpired) {
    return (
      <div className="flex items-center gap-2">
        <Clock className="h-4 w-4 text-red-600" />
        <Badge variant="destructive">Time Over - Delivered</Badge>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <Clock className="h-4 w-4 text-orange-600" />
      <div className="flex gap-1 font-mono text-sm">
        <span className="bg-orange-100 text-orange-900 px-2 py-1 rounded">{String(timeLeft.hours).padStart(2, '0')}</span>
        <span className="text-orange-600">:</span>
        <span className="bg-orange-100 text-orange-900 px-2 py-1 rounded">{String(timeLeft.minutes).padStart(2, '0')}</span>
        <span className="text-orange-600">:</span>
        <span className="bg-orange-100 text-orange-900 px-2 py-1 rounded">{String(timeLeft.seconds).padStart(2, '0')}</span>
      </div>
    </div>
  );
}

export function AdminDashboard({ onNavigate, user, appState, actions }: AdminDashboardProps) {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4">
        <div>
          <h1 className="text-2xl font-bold">My Dashboard</h1>
          <p className="text-muted-foreground">
            View and manage all your groups and deliveries
          </p>
        </div>
      </div>

      {/* User Summary Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-blue-600">
              {appState.joinedGroups.length + appState.createdGroups.length}
            </div>
            <div className="text-sm text-muted-foreground">Total Groups</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-green-600">
              ₹{appState.joinedGroups.reduce((sum: number, g: any) => sum + (g.savings || 0), 0)}
            </div>
            <div className="text-sm text-muted-foreground">Total Savings</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-purple-600">{appState.createdGroups.length}</div>
            <div className="text-sm text-muted-foreground">Groups Created</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-orange-600">{appState.joinedGroups.length}</div>
            <div className="text-sm text-muted-foreground">Groups Joined</div>
          </CardContent>
        </Card>
      </div>

      {/* User Information Card */}
      <Card className="border-blue-200 bg-gradient-to-r from-blue-50 to-indigo-50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Award className="h-5 w-5 text-blue-600" />
            User Information
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between p-3 bg-white rounded-lg border">
                <span className="text-sm text-muted-foreground">Name:</span>
                <span className="font-medium">{user.name}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-white rounded-lg border">
                <span className="text-sm text-muted-foreground">Location:</span>
                <span className="font-medium flex items-center gap-1">
                  <MapPin className="h-3 w-3" />
                  {user.location}
                </span>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between p-3 bg-white rounded-lg border">
                <span className="text-sm text-muted-foreground">Total Savings:</span>
                <span className="font-medium text-green-600">₹{user.totalSavings}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-white rounded-lg border">
                <span className="text-sm text-muted-foreground">Status:</span>
                <Badge className="bg-blue-600">
                  {user.isCollector ? 'Volunteer Collector' : 'Active Member'}
                </Badge>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Joined Groups */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5 text-green-600" />
              Groups I Joined ({appState.joinedGroups.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 max-h-[600px] overflow-y-auto">
            {appState.joinedGroups.length > 0 ? (
              appState.joinedGroups.map((group: any, index: number) => (
                <div key={index} className="border rounded-lg p-4 hover:shadow-md transition-shadow space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-medium">{group.product}</h3>
                    <Badge variant={group.status === 'ready' ? 'default' : 'secondary'}>
                      {group.status === 'ready' ? 'Ready' : 'Forming'}
                    </Badge>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-2 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Users className="h-3 w-3" />
                      {group.members}/{group.maxMembers} members
                    </div>
                    <div className="flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      {group.distance} km away
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Your Savings:</span>
                    <span className="text-green-600 font-medium">₹{group.savings}</span>
                  </div>
                  
                  <div>
                    <div className="flex justify-between text-xs text-muted-foreground mb-1">
                      <span>Progress</span>
                      <span>{Math.round((group.members / group.maxMembers) * 100)}%</span>
                    </div>
                    <Progress value={(group.members / group.maxMembers) * 100} className="h-2" />
                  </div>

                  {/* Delivery Countdown Timer */}
                  <div className="pt-3 border-t">
                    <div className="text-xs text-muted-foreground mb-2">Time until delivery:</div>
                    <CountdownTimer targetHours={index === 0 ? 2 : index === 1 ? 6 : 12} />
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center p-8 text-muted-foreground">
                <Users className="h-12 w-12 mx-auto mb-2 opacity-50" />
                <p>You haven't joined any groups yet</p>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="mt-4"
                  onClick={() => onNavigate('groups')}
                >
                  Browse Groups
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Created Groups */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5 text-blue-600" />
              Groups I Created ({appState.createdGroups.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 max-h-[600px] overflow-y-auto">
            {appState.createdGroups.length > 0 ? (
              appState.createdGroups.map((group: any, index: number) => (
                <div key={index} className="border rounded-lg p-4 hover:shadow-md transition-shadow bg-blue-50 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-medium">{group.product}</h3>
                    <Badge className="bg-blue-600">Creator</Badge>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-2 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Users className="h-3 w-3" />
                      {group.members}/{group.maxMembers} members
                    </div>
                    <div className="flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      {group.location}
                    </div>
                  </div>
                  
                  {group.description && (
                    <p className="text-sm text-muted-foreground">{group.description}</p>
                  )}
                  
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Price per unit:</span>
                    <span className="font-medium">₹{group.pricePerUnit || 1500}</span>
                  </div>
                  
                  <div>
                    <div className="flex justify-between text-xs text-muted-foreground mb-1">
                      <span>Group Progress</span>
                      <span>{Math.round((group.members / group.maxMembers) * 100)}%</span>
                    </div>
                    <Progress value={(group.members / group.maxMembers) * 100} className="h-2" />
                  </div>

                  {/* Delivery Countdown Timer */}
                  <div className="pt-3 border-t">
                    <div className="text-xs text-muted-foreground mb-2">Time until delivery:</div>
                    <CountdownTimer targetHours={index === 0 ? 4 : index === 1 ? 8 : 24} />
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center p-8 text-muted-foreground">
                <Target className="h-12 w-12 mx-auto mb-2 opacity-50" />
                <p>You haven't created any groups yet</p>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="mt-4"
                  onClick={() => onNavigate('groups')}
                >
                  Create a Group
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* All Deliveries Overview */}
      {(appState.joinedGroups.length > 0 || appState.createdGroups.length > 0) && (
        <Card className="border-green-200 bg-gradient-to-r from-green-50 to-emerald-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package className="h-5 w-5 text-green-600" />
              Upcoming Deliveries
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {appState.joinedGroups.map((group: any, index: number) => (
                <div key={`joined-${index}`} className="flex items-center justify-between p-3 bg-white rounded-lg border">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full flex items-center justify-center text-white">
                      <Package className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="font-medium">{group.product}</div>
                      <div className="text-xs text-muted-foreground">{group.distance} km • Joined Group</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <CountdownTimer targetHours={index === 0 ? 2 : index === 1 ? 6 : 12} />
                    <div className="text-xs text-muted-foreground mt-1">Estimated delivery</div>
                  </div>
                </div>
              ))}
              {appState.createdGroups.map((group: any, index: number) => (
                <div key={`created-${index}`} className="flex items-center justify-between p-3 bg-white rounded-lg border">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full flex items-center justify-center text-white">
                      <Target className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="font-medium">{group.product}</div>
                      <div className="text-xs text-muted-foreground">{group.location} • Created by You</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <CountdownTimer targetHours={index === 0 ? 4 : index === 1 ? 8 : 24} />
                    <div className="text-xs text-muted-foreground mt-1">Estimated delivery</div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Billing Section */}
      {(appState.joinedGroups.length > 0 || appState.createdGroups.length > 0) && (
        <Card className="border-purple-200 bg-gradient-to-r from-purple-50 to-pink-50">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Receipt className="h-5 w-5 text-purple-600" />
                Billing & Payment Summary
              </div>
              <Button variant="outline" size="sm">
                <Download className="h-4 w-4 mr-2" />
                Download Bill
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Bill Header */}
            <div className="bg-white rounded-lg p-6 border-2 border-purple-200">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h2 className="text-xl font-bold">BULK BUY</h2>
                  <p className="text-sm text-muted-foreground">Invoice #{new Date().getTime().toString().slice(-8)}</p>
                  <p className="text-sm text-muted-foreground">Date: {new Date().toLocaleDateString()}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium">Billed To:</p>
                  <p className="font-medium">{user.name}</p>
                  <p className="text-sm text-muted-foreground">{user.location}</p>
                </div>
              </div>

              <Separator className="my-4" />

              {/* Order Items */}
              <div className="space-y-3">
                <div className="grid grid-cols-12 gap-2 text-sm font-medium text-muted-foreground border-b pb-2">
                  <div className="col-span-5">Product</div>
                  <div className="col-span-2 text-center">Qty</div>
                  <div className="col-span-2 text-right">MRP</div>
                  <div className="col-span-1 text-right">Disc.</div>
                  <div className="col-span-2 text-right">Amount</div>
                </div>

                {appState.joinedGroups.map((group: any, index: number) => {
                  const mrp = 2000;
                  const discountPercent = Math.round((group.savings / mrp) * 100);
                  const finalPrice = mrp - group.savings;
                  
                  return (
                    <div key={`bill-${index}`} className="grid grid-cols-12 gap-2 text-sm py-2 border-b">
                      <div className="col-span-5">
                        <p className="font-medium">{group.product}</p>
                        <p className="text-xs text-muted-foreground">Group ID: {group.id || `GRP-${index + 1}`}</p>
                      </div>
                      <div className="col-span-2 text-center">1</div>
                      <div className="col-span-2 text-right text-muted-foreground line-through">₹{mrp}</div>
                      <div className="col-span-1 text-right text-green-600">{discountPercent}%</div>
                      <div className="col-span-2 text-right font-medium">₹{finalPrice}</div>
                    </div>
                  );
                })}

                {appState.createdGroups.map((group: any, index: number) => {
                  const mrp = group.pricePerUnit || 1500;
                  const savings = Math.round(mrp * 0.15); // 15% discount for created groups
                  const discountPercent = 15;
                  const finalPrice = mrp - savings;
                  
                  return (
                    <div key={`bill-created-${index}`} className="grid grid-cols-12 gap-2 text-sm py-2 border-b">
                      <div className="col-span-5">
                        <p className="font-medium">{group.product}</p>
                        <p className="text-xs text-muted-foreground">Group ID: {group.id || `CRT-${index + 1}`}</p>
                        <Badge variant="secondary" className="text-xs mt-1">Creator</Badge>
                      </div>
                      <div className="col-span-2 text-center">1</div>
                      <div className="col-span-2 text-right text-muted-foreground line-through">₹{mrp}</div>
                      <div className="col-span-1 text-right text-green-600">{discountPercent}%</div>
                      <div className="col-span-2 text-right font-medium">₹{finalPrice}</div>
                    </div>
                  );
                })}
              </div>

              <Separator className="my-4" />

              {/* Bill Summary */}
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal:</span>
                  <span>₹{appState.joinedGroups.reduce((sum: number, g: any) => sum + (2000 - g.savings), 0) + 
                           appState.createdGroups.reduce((sum: number, g: any) => sum + ((g.pricePerUnit || 1500) - Math.round((g.pricePerUnit || 1500) * 0.15)), 0)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Delivery Charges:</span>
                  <span className="text-green-600">FREE</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">GST (5%):</span>
                  <span>₹{Math.round((appState.joinedGroups.reduce((sum: number, g: any) => sum + (2000 - g.savings), 0) + 
                           appState.createdGroups.reduce((sum: number, g: any) => sum + ((g.pricePerUnit || 1500) - Math.round((g.pricePerUnit || 1500) * 0.15)), 0)) * 0.05)}</span>
                </div>
                
                <Separator className="my-2" />
                
                <div className="flex justify-between items-center pt-2">
                  <span className="font-bold">Total Amount:</span>
                  <span className="text-xl font-bold">₹{Math.round((appState.joinedGroups.reduce((sum: number, g: any) => sum + (2000 - g.savings), 0) + 
                           appState.createdGroups.reduce((sum: number, g: any) => sum + ((g.pricePerUnit || 1500) - Math.round((g.pricePerUnit || 1500) * 0.15)), 0)) * 1.05)}</span>
                </div>
                
                <div className="bg-green-50 border border-green-200 rounded-lg p-3 mt-3">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="text-sm font-medium text-green-900">Total Savings</p>
                      <p className="text-xs text-green-700">You saved through bulk buying!</p>
                    </div>
                    <div className="text-2xl font-bold text-green-600">
                      ₹{appState.joinedGroups.reduce((sum: number, g: any) => sum + (g.savings || 0), 0) + 
                         appState.createdGroups.reduce((sum: number, g: any) => sum + Math.round((g.pricePerUnit || 1500) * 0.15), 0)}
                    </div>
                  </div>
                </div>
              </div>

              {/* Payment Method */}
              <div className="mt-6 pt-4 border-t">
                <p className="text-sm font-medium mb-3">Payment Method:</p>
                <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
                  <CreditCard className="h-5 w-5 text-blue-600" />
                  <div>
                    <p className="font-medium">Pay on Delivery (COD)</p>
                    <p className="text-xs text-muted-foreground">Cash or UPI accepted</p>
                  </div>
                </div>
              </div>

              <div className="mt-4 p-3 bg-muted rounded-lg text-xs text-muted-foreground text-center">
                Thank you for using Bulk Buy! For any queries, contact support@bulkbuy.com
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}