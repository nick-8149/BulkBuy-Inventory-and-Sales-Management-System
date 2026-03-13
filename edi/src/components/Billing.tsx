import React from 'react';
import { backendApi } from '../lib/api';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';
import { 
  CreditCard,
  ShoppingBag,
  TrendingDown,
  CheckCircle,
  Clock,
  Package
} from 'lucide-react';

interface BillingProps {
  user: {
    name: string;
    location: string;
    totalSavings: number;
  };
  appState: {
    joinedGroups: any[];
    createdGroups: any[];
  };
}

export function Billing({ user, appState }: BillingProps) {
  // Debug: Log the appState to see what's being received
  React.useEffect(() => {
    console.log('Billing - appState:', appState);
    console.log('Billing - joinedGroups:', appState.joinedGroups);
    console.log('Billing - createdGroups:', appState.createdGroups);
  }, [appState]);

  // Calculate totals
  const calculateTotals = () => {
    let subtotal = 0;
    let totalSavings = 0;
    
    // Calculate from joined groups
    appState.joinedGroups.forEach((group: any) => {
      const mrp = group.originalPrice || 2000;
      const savings = group.savings || 300;
      const baseFinal = group.pricePerUnit || (mrp - savings);
      const volunteerDiscount = String(group.myRole || '').toLowerCase() === 'collector' ? (group.volunteerBonus || 50) : 0;
      const finalPrice = Math.max(0, baseFinal - volunteerDiscount);
      subtotal += finalPrice;
      totalSavings += (savings + volunteerDiscount);
    });
    
    // Calculate from created groups
    appState.createdGroups.forEach((group: any) => {
      const mrp = group.originalPrice || group.pricePerUnit || 1500;
      const savings = group.savings || Math.round(mrp * 0.15);
      const finalPrice = group.pricePerUnit || (mrp - savings);
      subtotal += finalPrice;
      totalSavings += savings;
    });
    
    const gst = Math.round(subtotal * 0.05);
    const total = Math.round(subtotal + gst);
    
    return { subtotal, totalSavings, gst, total };
  };

  const totals = calculateTotals();
  const totalItems = appState.joinedGroups.length + appState.createdGroups.length;

  // Show notification when bill is viewed
  React.useEffect(() => {
    if (totalItems > 0) {
      import('sonner').then(({ toast }) => {
        toast.success(`💰 Your current bill: ₹${totals.total} (You saved ₹${totals.totalSavings}!)`, {
          duration: 5000,
        });
      });
    }
  }, [totalItems]);

  if (totalItems === 0) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">My Bills</h1>
          <p className="text-muted-foreground">
            View your billing information
          </p>
        </div>

        <Card className="border-2 border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            
            <h3 className="font-medium mb-2">No Bills Yet</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Join or create groups to start shopping and generate bills.<br/>
              <span className="text-xs text-orange-600 font-medium mt-2 inline-block">
                💡 Tip: Make sure you're logged in, then join a group from the "Groups" tab!
              </span>
            </p>
            <div className="text-xs bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4 max-w-md">
              <p className="font-medium text-blue-900 mb-2">📝 How to generate a bill:</p>
              <ol className="text-left text-blue-800 space-y-1">
                <li>1. Click "Sign In / Sign Up" button at the top</li>
                <li>2. Create an account or login</li>
                <li>3. Go to "Groups" tab and join a group</li>
                <li>4. Come back to "Billing" tab to see your bill!</li>
              </ol>
            </div>
            <Button>Browse Groups</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">My Bills</h1>
          <p className="text-muted-foreground">
            View your billing information
          </p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-blue-600">{totalItems}</div>
            <div className="text-sm text-muted-foreground">Total Orders</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-green-600">₹{totals.totalSavings}</div>
            <div className="text-sm text-muted-foreground">Total Saved</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-orange-600">₹{totals.total}</div>
            <div className="text-sm text-muted-foreground">Total Due</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-purple-600">
              {Math.round((totals.totalSavings / (totals.total + totals.totalSavings)) * 100)}%
            </div>
            <div className="text-sm text-muted-foreground">Avg Discount</div>
          </CardContent>
        </Card>
      </div>

      {/* Main Bill */}
      <Card className="border-2 border-purple-200 shadow-lg">
        <CardHeader className="bg-gradient-to-r from-purple-50 to-pink-50">
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              Current Bill Summary
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6 space-y-6">
          {/* Bill Header */}
          <div className="flex justify-between items-start pb-4 border-b-2">
            <div>
              <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                BULK BUY
              </h2>
              <p className="text-sm text-muted-foreground mt-1">
                Invoice #{new Date().getTime().toString().slice(-8)}
              </p>
              <p className="text-sm text-muted-foreground">
                Date: {new Date().toLocaleDateString('en-IN', { 
                  day: '2-digit', 
                  month: 'short', 
                  year: 'numeric' 
                })}
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm font-medium text-muted-foreground">Billed To:</p>
              <p className="font-bold text-lg">{user.name}</p>
              
              <Badge className="mt-2 bg-green-600">Member</Badge>
            </div>
          </div>

          {/* Items Table */}
          <div>
            <h3 className="font-bold mb-4 flex items-center gap-2">
              <Package className="h-5 w-5" />
              Order Items
            </h3>
            
            {/* Table Header */}
            <div className="grid grid-cols-12 gap-2 text-sm font-bold text-muted-foreground border-b-2 pb-3 mb-3">
              <div className="col-span-5">Product Details</div>
              <div className="col-span-2 text-center">Quantity</div>
              <div className="col-span-2 text-right">MRP</div>
              <div className="col-span-1 text-right">Disc.</div>
              <div className="col-span-2 text-right">Final Price</div>
            </div>

            {/* Joined Groups Items */}
            {appState.joinedGroups.map((group: any, index: number) => {
              const mrp = group.originalPrice || 2000;
              const savings = group.savings || 300;
              const volunteerDiscount = String(group.myRole || '').toLowerCase() === 'collector' ? (group.volunteerBonus || 50) : 0;
              const baseFinal = group.pricePerUnit || (mrp - savings);
              const finalPrice = Math.max(0, baseFinal - volunteerDiscount);
              const discountPercent = Math.round(((savings + volunteerDiscount) / mrp) * 100);
              
              return (
                <div key={`joined-${index}`} className="grid grid-cols-12 gap-2 text-sm py-3 border-b hover:bg-muted/50 transition-colors">
                  <div className="col-span-5">
                    <p className="font-medium">{group.product}</p>
                    <div className="flex gap-2 mt-1">
                      <Badge variant="outline" className="text-xs">
                        Group ID: {group.id || `GRP-${index + 1}`}
                      </Badge>
                      <Badge variant="secondary" className="text-xs bg-green-100 text-green-800">
                        Joined
                      </Badge>
                      {String(group.myRole || '').toLowerCase() === 'collector' && (
                        <Badge variant="secondary" className="text-xs bg-purple-100 text-purple-800">
                          Volunteer Bonus: ₹{volunteerDiscount}
                        </Badge>
                      )}
                    </div>
                  </div>
                  <div className="col-span-2 text-center font-medium">1</div>
                  <div className="col-span-2 text-right text-muted-foreground">
                    <span className="line-through">₹{mrp}</span>
                  </div>
                  <div className="col-span-1 text-right">
                    <Badge variant="secondary" className="bg-green-100 text-green-800">
                      {discountPercent}%
                    </Badge>
                  </div>
                  <div className="col-span-2 text-right font-bold">₹{finalPrice}</div>
                </div>
              );
            })}

            {/* Created Groups Items */}
            {appState.createdGroups.map((group: any, index: number) => {
              const mrp = group.originalPrice || group.pricePerUnit || 1500;
              const savings = group.savings || Math.round(mrp * 0.15);
              const discountPercent = 15;
              const finalPrice = group.pricePerUnit || (mrp - savings);
              
              return (
                <div key={`created-${index}`} className="grid grid-cols-12 gap-2 text-sm py-3 border-b hover:bg-muted/50 transition-colors">
                  <div className="col-span-5">
                    <p className="font-medium">{group.product}</p>
                    <div className="flex gap-2 mt-1">
                      <Badge variant="outline" className="text-xs">
                        Group ID: {group.id || `CRT-${index + 1}`}
                      </Badge>
                      <Badge variant="secondary" className="text-xs bg-blue-100 text-blue-800">
                        Created by You
                      </Badge>
                    </div>
                  </div>
                  <div className="col-span-2 text-center font-medium">1</div>
                  <div className="col-span-2 text-right text-muted-foreground">
                    <span className="line-through">₹{mrp}</span>
                  </div>
                  <div className="col-span-1 text-right">
                    <Badge variant="secondary" className="bg-green-100 text-green-800">
                      {discountPercent}%
                    </Badge>
                  </div>
                  <div className="col-span-2 text-right font-bold">₹{finalPrice}</div>
                </div>
              );
            })}
          </div>

          <Separator className="my-4" />

          {/* Bill Summary */}
          <div className="space-y-3 bg-muted/30 rounded-lg p-4">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Subtotal:</span>
              <span className="font-medium">₹{totals.subtotal}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Delivery Charges:</span>
              <span className="font-medium text-green-600">FREE</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">GST (5%):</span>
              <span className="font-medium">₹{totals.gst}</span>
            </div>
            
            <Separator />
            
            <div className="flex justify-between items-center pt-2">
              <span className="font-bold text-lg">Total Amount to Pay:</span>
              <span className="text-2xl font-bold text-purple-600">₹{totals.total}</span>
            </div>
          </div>

          {/* Savings Highlight */}
          <div className="bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center">
                  <TrendingDown className="h-6 w-6 text-white" />
                </div>
                <div>
                  <p className="font-bold text-green-900">Total Savings</p>
                  <p className="text-sm text-green-700">You saved through bulk buying!</p>
                </div>
              </div>
              <div className="text-3xl font-bold text-green-600">
                ₹{totals.totalSavings}
              </div>
            </div>
          </div>

          {/* Payment Method */}
          <div className="pt-4 border-t-2">
            <p className="font-bold mb-3 flex items-center gap-2">
              <CreditCard className="h-5 w-5" />
              Payment Method
            </p>
            <div className="grid md:grid-cols-2 gap-3">
              <div className="flex items-center gap-3 p-4 bg-blue-50 rounded-lg border-2 border-blue-200">
                <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center">
                  <CreditCard className="h-5 w-5 text-white" />
                </div>
                <div>
                  <p className="font-medium">Cash on Delivery (COD)</p>
                  <p className="text-xs text-muted-foreground">Pay when you receive</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-4 bg-purple-50 rounded-lg border-2 border-purple-200">
                <div className="w-10 h-10 bg-purple-500 rounded-full flex items-center justify-center">
                  <CheckCircle className="h-5 w-5 text-white" />
                </div>
                <div>
                  <p className="font-medium">UPI Payment</p>
                  <p className="text-xs text-muted-foreground">Quick & secure</p>
                </div>
              </div>
            </div>
          </div>

          {/* Footer Note */}
          <div className="mt-6 p-4 bg-muted rounded-lg text-center">
            <p className="text-xs text-muted-foreground">
              📧 For any billing queries, contact: <span className="font-medium">billing@bulkbuy.com</span>
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Thank you for shopping with Bulk Buy! Save more together. 🎉
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Payment Instructions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-orange-600" />
            Payment Instructions
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-start gap-3">
            <div className="w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-bold text-sm">
              1
            </div>
            <div>
              <p className="font-medium">Delivery Confirmation</p>
              <p className="text-sm text-muted-foreground">
                You'll receive a notification when your order is out for delivery
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-6 h-6 bg-green-100 text-green-600 rounded-full flex items-center justify-center font-bold text-sm">
              2
            </div>
            <div>
              <p className="font-medium">Payment on Delivery</p>
              <p className="text-sm text-muted-foreground">
                Pay the exact amount (₹{totals.total}) to the collector when you receive your order
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-6 h-6 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center font-bold text-sm">
              3
            </div>
            <div>
              <p className="font-medium">Verify & Confirm</p>
              <p className="text-sm text-muted-foreground">
                Check your items and confirm delivery in the app to complete the transaction
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
