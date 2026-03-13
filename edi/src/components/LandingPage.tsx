import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { toast } from 'sonner';
import { 
  Users, 
  MapPin, 
  ShoppingCart, 
  TrendingUp, 
  Award, 
  Shield,
  Zap,
  Target,
  Globe,
  Heart,
  ArrowRight,
  CheckCircle,
  Sparkles
} from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface LandingPageProps {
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
    addToWishlist: (product: any) => void;
    joinGroup: (group: any) => void;
    createGroup: (groupData: any) => void;
    getLocation: () => void;
  };
}

export function LandingPage({ onNavigate, user, appState, actions }: LandingPageProps) {
  const features = [
    {
      icon: Target,
      title: 'Smart Group Formation',
      description: 'Join nearby users automatically to form buying groups and unlock amazing discounts',
      badge: 'Smart',
      color: 'bg-gradient-to-br from-blue-500 to-cyan-500'
    },
    {
      icon: Award,
      title: 'Collector Rewards',
      description: 'Become a collector and earn extra discounts while helping your community save',
      badge: 'Rewards',
      color: 'bg-gradient-to-br from-amber-500 to-orange-500'
    },
    {
      icon: TrendingUp,
      title: 'Dynamic Pricing',
      description: 'Watch prices drop as more people join your group - bigger groups, bigger savings!',
      badge: 'Savings',
      color: 'bg-gradient-to-br from-green-500 to-emerald-500'
    },
    {
      icon: Heart,
      title: 'Personalized Deals',
      description: 'Get product recommendations tailored to your preferences and buying history',
      badge: 'Personal',
      color: 'bg-gradient-to-br from-pink-500 to-rose-500'
    },
    {
      icon: Shield,
      title: 'Safe & Secure',
      description: 'Advanced security measures protect your transactions and personal information',
      badge: 'Security',
      color: 'bg-gradient-to-br from-indigo-500 to-purple-500'
    },
    {
      icon: Globe,
      title: 'Efficient Delivery',
      description: 'Smart route planning ensures fast delivery and reduced environmental impact',
      badge: 'Eco-Friendly',
      color: 'bg-gradient-to-br from-teal-500 to-green-500'
    }
  ];

  const stats = [
    { label: 'Active Groups', value: '2,847', change: '+12%', color: 'text-blue-600' },
    { label: 'Total Savings', value: '₹45.2L', change: '+28%', color: 'text-green-600' },
    { label: 'Users Served', value: '18,543', change: '+15%', color: 'text-purple-600' },
    { label: 'Avg. Discount', value: '23%', change: '+3%', color: 'text-orange-600' }
  ];

  const handleJoinGroup = () => {
    toast.success('🎉 Redirecting to groups near you!', { duration: 3000 });
    setTimeout(() => onNavigate('groups'), 1000);
  };

  const handleBrowseDeals = () => {
    toast.info('📱 Opening product catalog...', { duration: 2000 });
    setTimeout(() => onNavigate('products'), 800);
  };

  const handleGetStarted = () => {
    toast.success('✨ Let\'s get you started with amazing deals!', { duration: 3000 });
    setTimeout(() => onNavigate('groups'), 1000);
  };

  const handleLearnMore = () => {
    toast.info('📚 BulkBuy connects you with neighbors to form bulk buying groups!', { duration: 4000 });
    toast.info('🔍 The more people in your group, the bigger the discount!', { duration: 4000 });
    toast.info('🚚 Volunteers collect orders and earn extra rewards', { duration: 4000 });
  };

  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-purple-600 via-blue-600 to-teal-600 p-8 lg:p-16">
        <div className="absolute inset-0 bg-black/20"></div>
        <div className="absolute inset-0">
          <div className="absolute top-10 left-10 w-20 h-20 bg-white/10 rounded-full blur-xl"></div>
          <div className="absolute bottom-10 right-10 w-32 h-32 bg-yellow-300/20 rounded-full blur-xl"></div>
          <div className="absolute top-1/2 left-1/2 w-40 h-40 bg-pink-300/10 rounded-full blur-xl"></div>
        </div>
        
        <div className="relative text-center space-y-8 text-white">
          <div className="space-y-6">
            <div className="flex justify-center">
              <Badge className="px-6 py-3 bg-white/20 text-white border-white/30 text-base font-medium">
                <Sparkles className="h-5 w-5 mr-2" />
                Smart Bulk Buying Platform
              </Badge>
            </div>
            
            <h1 className="text-4xl md:text-7xl font-bold tracking-tight leading-tight">
              Buy Together, <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-orange-300">
                Save Together
              </span>
            </h1>
            
            <p className="text-xl md:text-2xl text-white/90 max-w-4xl mx-auto leading-relaxed">
              Join your neighbors to unlock massive bulk discounts. The more people in your group, 
              the bigger your savings! 🛒✨
            </p>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-6 justify-center">
            <Button 
              size="lg" 
              className="px-10 py-4 bg-white text-purple-600 hover:bg-white/90 font-bold text-lg rounded-full shadow-lg"
              onClick={handleJoinGroup}
            >
              <Users className="h-6 w-6 mr-3" />
              Join a Group Now
              <ArrowRight className="h-5 w-5 ml-2" />
            </Button>
            <Button 
              variant="outline" 
              size="lg" 
              className="px-10 py-4 border-2 border-white text-purple-300 hover:bg-white/10 hover:text-purple-200 font-bold text-lg rounded-full"
              onClick={handleBrowseDeals}
            >
              <ShoppingCart className="h-6 w-6 mr-3" />
              Browse Deals
            </Button>
          </div>
        </div>
      </div>

      {/* Hero Image Section */}
      <div className="relative rounded-3xl overflow-hidden shadow-2xl">
        <ImageWithFallback
          src="https://images.unsplash.com/photo-1693505628207-dbeb3d882c92?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxidWxrJTIwYnV5aW5nJTIwZ3JvY2VyaWVzJTIwc2hvcHBpbmd8ZW58MXx8fHwxNzU4ODg0MjM2fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
          alt="People shopping together for bulk deals"
          className="w-full h-96 md:h-[500px] object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
        <div className="absolute bottom-8 left-8 text-white">
          <h3 className="text-2xl font-bold mb-2">Real People, Real Savings</h3>
          <p className="text-lg opacity-90">Join thousands who are already saving with BulkBuy</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <Card key={index} className="hover:shadow-lg transition-all duration-300 hover:scale-105">
            <CardContent className="p-6 text-center bg-gradient-to-br from-white to-gray-50">
              <div className={`text-3xl font-bold ${stat.color} mb-2`}>{stat.value}</div>
              <div className="text-sm text-muted-foreground font-medium">{stat.label}</div>
              <Badge className="mt-3 bg-green-100 text-green-800 border-green-200">
                {stat.change}
              </Badge>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Features Grid */}
      <div>
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Why Choose BulkBuy?</h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Discover the features that make bulk buying simple, safe, and super rewarding
          </p>
        </div>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <Card key={index} className="hover:shadow-xl transition-all duration-300 hover:scale-105 border-0 overflow-hidden">
                <div className={`h-2 ${feature.color}`}></div>
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between mb-4">
                    <div className={`p-3 rounded-xl ${feature.color} text-white`}>
                      <Icon className="h-8 w-8" />
                    </div>
                    <Badge className="bg-gray-100 text-gray-800 font-medium">{feature.badge}</Badge>
                  </div>
                  <CardTitle className="text-xl">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground leading-relaxed">{feature.description}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {/* How It Works */}
      <Card className="bg-gradient-to-br from-blue-50 to-purple-50 border-0">
        <CardHeader className="text-center pb-8">
          <CardTitle className="text-3xl md:text-4xl font-bold mb-4">How It Works</CardTitle>
          <p className="text-xl text-muted-foreground">Simple steps to start saving today</p>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-4 gap-8">
            {[
              {
                icon: MapPin,
                title: 'Find Groups',
                description: 'Discover nearby buying groups for products you love',
                color: 'bg-blue-500'
              },
              {
                icon: ShoppingCart,
                title: 'Place Orders',
                description: 'Join groups and watch prices drop as more people join',
                color: 'bg-green-500'
              },
              {
                icon: Award,
                title: 'Collect Rewards',
                description: 'Volunteers collect orders and earn extra discounts',
                color: 'bg-orange-500'
              },
              {
                icon: TrendingUp,
                title: 'Save Money',
                description: 'Enjoy amazing bulk discounts delivered to your door',
                color: 'bg-purple-500'
              }
            ].map((step, index) => (
              <div key={index} className="text-center space-y-4">
                <div className={`w-16 h-16 ${step.color} rounded-2xl flex items-center justify-center mx-auto shadow-lg`}>
                  <step.icon className="h-8 w-8 text-white" />
                </div>
                <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center mx-auto font-bold text-gray-600">
                  {index + 1}
                </div>
                <h3 className="font-bold text-lg">{step.title}</h3>
                <p className="text-muted-foreground leading-relaxed">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Call to Action */}
      <Card className="bg-gradient-to-r from-green-500 to-teal-500 text-white border-0">
        <CardContent className="p-12 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Ready to Start Saving?</h2>
          <p className="text-xl mb-8 opacity-90">
            Join thousands of smart shoppers who are already saving with BulkBuy
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              size="lg" 
              className="px-8 py-4 bg-white text-green-600 hover:bg-white/90 font-bold text-lg"
              onClick={handleGetStarted}
            >
              <Users className="h-5 w-5 mr-2" />
              Get Started Today
            </Button>
            <Button 
              variant="outline" 
              size="lg" 
              className="px-8 py-4 border-2 border-white text-purple-300 hover:bg-white/10 hover:text-purple-200 font-bold text-lg"
              onClick={handleLearnMore}
            >
              Learn More
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
