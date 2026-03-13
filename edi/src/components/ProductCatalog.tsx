import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { toast } from 'sonner';
import { 
  Search, 
  Filter, 
  ShoppingCart, 
  TrendingUp, 
  Users, 
  Star,
  Heart,
  Zap,
  Target,
  Clock,
  Award
} from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface ProductCatalogProps {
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
    joinWaitlist: (product: any) => void;
  };
}

export function ProductCatalog({ onNavigate, user, appState, actions }: ProductCatalogProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [category, setCategory] = useState('all');
  const [sortBy, setSortBy] = useState('popularity');
  const [loading, setLoading] = useState(false);
  const [createProductId, setCreateProductId] = useState<string>('');

  const categories = [
    { id: 'all', name: 'All Categories' },
    { id: 'groceries', name: 'Groceries' },
    { id: 'household', name: 'Household' },
    { id: 'electronics', name: 'Electronics' },
    { id: 'personal-care', name: 'Personal Care' }
  ];

  const products = [
    {
      id: 1,
      name: 'Organic Basmati Rice',
      description: 'Premium quality 25kg pack - Perfect for families! 🍚',
      category: 'groceries',
      basePrice: 2000,
      currentPrice: 1680,
      minGroupSize: 5,
      currentGroups: 3,
      activeMembers: 47,
      maxDiscount: 25,
      currentDiscount: 16,
      image: 'https://images.unsplash.com/photo-1563249873-e8c9a149889a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxvcmdhbmljJTIwcmljZSUyMGJhZ3N8ZW58MXx8fHwxNzU4ODg0MjM5fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
      rating: 4.8,
      reviews: 234,
      trending: true,
      inStock: true,
      badge: '💥 Hot Deal',
      badgeColor: 'bg-red-100 text-red-800'
    },
    {
      id: 2,
      name: 'Premium Cooking Oil',
      description: 'Cold-pressed sunflower oil 5L - Heart healthy choice! ❤️',
      category: 'groceries',
      basePrice: 1000,
      currentPrice: 820,
      minGroupSize: 8,
      currentGroups: 2,
      activeMembers: 23,
      maxDiscount: 20,
      currentDiscount: 18,
      image: 'https://images.unsplash.com/photo-1662058595162-10e024b1a907?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjb29raW5nJTIwb2lsJTIwYm90dGxlc3xlbnwxfHx8fDE3NTg4ODQyNDN8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
      rating: 4.6,
      reviews: 156,
      trending: false,
      inStock: true,
      badge: '🌟 Popular',
      badgeColor: 'bg-blue-100 text-blue-800'
    },
    {
      id: 3,
      name: 'Household Cleaning Bundle',
      description: 'Eco-friendly cleaning supplies - Safe for family! 🧽',
      category: 'household',
      basePrice: 800,
      currentPrice: 640,
      minGroupSize: 6,
      currentGroups: 4,
      activeMembers: 32,
      maxDiscount: 30,
      currentDiscount: 20,
      image: 'https://images.unsplash.com/photo-1626379481874-3dc5678fa8ca?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxob3VzZWhvbGQlMjBjbGVhbmluZyUyMHByb2R1Y3RzfGVufDF8fHx8MTc1ODg4NDI0N3ww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
      rating: 4.5,
      reviews: 89,
      trending: true,
      inStock: true,
      badge: '🌱 Eco-Friendly',
      badgeColor: 'bg-green-100 text-green-800'
    },
    {
      id: 4,
      name: 'Fresh Vegetable Box',
      description: 'Mixed seasonal vegetables 5kg - Farm fresh daily! 🥬',
      category: 'groceries',
      basePrice: 600,
      currentPrice: 480,
      minGroupSize: 4,
      currentGroups: 6,
      activeMembers: 38,
      maxDiscount: 25,
      currentDiscount: 20,
      image: 'https://images.unsplash.com/photo-1602769515559-e15133a7e992?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmcmVzaCUyMHZlZ2V0YWJsZXMlMjBidW5kbGV8ZW58MXx8fHwxNzU4ODg0MjUzfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
      rating: 4.7,
      reviews: 312,
      trending: true,
      inStock: true,
      badge: '🥕 Fresh Today',
      badgeColor: 'bg-orange-100 text-orange-800'
    },
    {
      id: 5,
      name: 'Premium Pulses Combo',
      description: 'Assorted lentils and beans 3kg pack - Protein rich! 🫘',
      category: 'groceries',
      basePrice: 900,
      currentPrice: 720,
      minGroupSize: 5,
      currentGroups: 3,
      activeMembers: 28,
      maxDiscount: 22,
      currentDiscount: 20,
      image: 'https://images.unsplash.com/photo-1577003833619-76baa60ced96?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwdWxzZXMlMjBsZW50aWxzfGVufDF8fHx8MTc1ODg4NDI1N3ww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
      rating: 4.4,
      reviews: 203,
      trending: false,
      inStock: true,
      badge: '💪 Protein',
      badgeColor: 'bg-red-100 text-red-800'
    },
    {
      id: 6,
      name: 'Personal Care Bundle',
      description: 'Shampoo, soap, toothpaste combo - Family pack! 🧴',
      category: 'personal-care',
      basePrice: 1200,
      currentPrice: 960,
      minGroupSize: 6,
      currentGroups: 2,
      activeMembers: 18,
      maxDiscount: 25,
      currentDiscount: 20,
      image: 'https://images.unsplash.com/photo-1617897903246-719242758050?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwZXJzb25hbCUyMGNhcmUlMjBwcm9kdWN0c3xlbnwxfHx8fDE3NTg4ODQyNjF8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
      rating: 4.3,
      reviews: 127,
      trending: false,
      inStock: false,
      badge: '🧴 Family Pack',
      badgeColor: 'bg-purple-100 text-purple-800'
    },
    {
      id: 7,
      name: 'Smart Home Device Bundle',
      description: 'WiFi bulbs and smart plugs - Tech your home! 💡',
      category: 'electronics',
      basePrice: 3500,
      currentPrice: 2800,
      minGroupSize: 8,
      currentGroups: 1,
      activeMembers: 12,
      maxDiscount: 30,
      currentDiscount: 20,
      image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzbWFydCUyMGhvbWUlMjBkZXZpY2VzfGVufDF8fHx8MTc1ODg4NDI2NXww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
      rating: 4.5,
      reviews: 89,
      trending: true,
      inStock: true,
      badge: '🤖 Smart Tech',
      badgeColor: 'bg-indigo-100 text-indigo-800'
    },
    {
      id: 8,
      name: 'Organic Honey Set',
      description: 'Raw honey collection 2kg - Nature\'s sweetness! 🍯',
      category: 'groceries',
      basePrice: 1800,
      currentPrice: 1440,
      minGroupSize: 4,
      currentGroups: 5,
      activeMembers: 35,
      maxDiscount: 25,
      currentDiscount: 20,
      image: 'https://images.unsplash.com/photo-1558642452-9d2a7deb7f62?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxvcmdhbmljJTIwaG9uZXl8ZW58MXx8fHwxNzU4ODg0MjY5fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
      rating: 4.8,
      reviews: 234,
      trending: false,
      inStock: true,
      badge: '🍯 Organic',
      badgeColor: 'bg-yellow-100 text-yellow-800'
    },
    {
      id: 9,
      name: 'Kitchen Appliance Set',
      description: 'Mixer, blender, and kettle combo - Kitchen essentials! 👩‍🍳',
      category: 'electronics',
      basePrice: 5500,
      currentPrice: 4400,
      minGroupSize: 10,
      currentGroups: 1,
      activeMembers: 8,
      maxDiscount: 35,
      currentDiscount: 20,
      image: 'https://images.unsplash.com/photo-1586671267731-da2cf3ceeb80?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxraXRjaGVuJTIwYXBwbGlhbmNlc3xlbnwxfHx8fDE3NTg4ODQyNzN8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
      rating: 4.6,
      reviews: 156,
      trending: true,
      inStock: false,
      badge: '👩‍🍳 Kitchen Pro',
      badgeColor: 'bg-pink-100 text-pink-800'
    }
  ];

  const calculateDynamicPrice = (basePrice: number, groupSize: number) => {
    const k = 0.15; // Price drop coefficient
    return Math.round(basePrice - (k * basePrice * Math.log(groupSize + 1)));
  };

  // Only show products that are currently in stock
  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         product.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = category === 'all' || product.category === category;
    const available = product.inStock !== false; // default to true if missing
    return matchesSearch && matchesCategory && available;
  });

  const handleAddToWishlist = (product: any) => {
    actions.addToWishlist(product);
  };

  const handleJoinGroup = (product: any) => {
    const mockGroup = {
      id: Math.random(),
      product: product.name,
      members: product.activeMembers,
      maxMembers: product.minGroupSize * 3,
      pricePerUnit: product.currentPrice,
      savings: product.basePrice - product.currentPrice,
      status: product.activeMembers >= product.minGroupSize ? 'ready' : 'forming'
    };
    
    actions.joinGroup(mockGroup);
  };

  const handleCreateGroupForSelected = () => {
    if (!createProductId) return;
    const product = products.find((p) => p.id === Number(createProductId));
    if (!product) return;

    const mockGroupData = {
      product: product.name,
      description: product.description,
      maxMembers: product.minGroupSize * 2,
      category: product.category,
      location: user.location
    };

    // Create group without adding any members
    actions.createGroup(mockGroupData);
  };

  const handleJoinWaitlist = (product: any) => {
    actions.joinWaitlist(product);
  };

  // Load more behavior removed — product list now shows available products automatically

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Product Catalog</h1>
          <p className="text-muted-foreground">
            Dynamic pricing with bulk discounts - prices drop as groups grow
          </p>
        </div>
      </div>

      {/* Create Group Block (single, page-level) */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div>
              <h2 className="font-medium">Create Group</h2>
              <p className="text-sm text-muted-foreground">Create a new group for any available product. This will not add members automatically.</p>
            </div>
            <div className="flex items-center gap-3">
              <Select value={createProductId || undefined} onValueChange={(val) => setCreateProductId(val)}>
                <SelectTrigger className="w-64">
                  <SelectValue placeholder="Select product" />
                </SelectTrigger>
                <SelectContent>
                  {filteredProducts.map((p) => (
                    <SelectItem key={p.id} value={String(p.id)}>{p.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button onClick={handleCreateGroupForSelected} disabled={!createProductId}>
                <Target className="h-4 w-4 mr-2" />
                Create Group
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Search and Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search products..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            
            <div className="flex gap-4">
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger className="w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((cat) => (
                    <SelectItem key={cat.id} value={cat.id}>
                      {cat.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="popularity">Most Popular</SelectItem>
                  <SelectItem value="price-low">Price: Low to High</SelectItem>
                  <SelectItem value="price-high">Price: High to Low</SelectItem>
                  <SelectItem value="discount">Highest Discount</SelectItem>
                  <SelectItem value="rating">Highest Rated</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Savings Info */}
      <Card className="bg-gradient-to-r from-green-50 to-emerald-50 border-green-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-green-700">
            <TrendingUp className="h-5 w-5" />
            How Your Savings Work
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h3 className="font-semibold text-green-800 mb-3">💰 Smart Pricing</h3>
              <p className="text-green-700 mb-4">
                The more people join your group, the lower the price gets! Our smart system 
                automatically negotiates better deals as your group grows.
              </p>
              <div className="flex items-center gap-2 text-sm text-green-600">
                <Zap className="h-4 w-4" />
                Prices update in real-time as groups fill up
              </div>
            </div>
            <div className="space-y-4">
              <div className="bg-white rounded-lg p-4 border border-green-200">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Average Discount:</span>
                  <Badge className="bg-green-100 text-green-800 font-bold">23% OFF</Badge>
                </div>
              </div>
              <div className="bg-white rounded-lg p-4 border border-green-200">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Biggest Group Savings:</span>
                  <Badge className="bg-green-100 text-green-800 font-bold">₹15,640</Badge>
                </div>
              </div>
              <div className="bg-white rounded-lg p-4 border border-green-200">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Active Deals:</span>
                  <Badge className="bg-green-100 text-green-800 font-bold">47 Live</Badge>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Product Grid */}
      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredProducts.map((product) => (
          <Card key={product.id} className="hover:shadow-lg transition-shadow">
            <CardHeader className="p-4 pb-2">
              <div className="aspect-video bg-muted rounded-xl mb-3 flex items-center justify-center relative overflow-hidden shadow-md">
                <ImageWithFallback
                  src={product.image}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
                {product.trending && (
                  <Badge className="absolute top-3 left-3 bg-gradient-to-r from-orange-500 to-red-500 text-white border-0 shadow-lg">
                    <TrendingUp className="h-3 w-3 mr-1" />
                    Trending
                  </Badge>
                )}
                <Badge className={`absolute top-3 right-3 ${product.badgeColor} border-0 shadow-md font-medium`}>
                  {product.badge}
                </Badge>
                <Button
                  variant="ghost"
                  size="sm"
                  className="absolute bottom-3 right-3 h-10 w-10 p-0 bg-white/90 backdrop-blur-sm rounded-full shadow-lg hover:bg-red-50 hover:text-red-500 transition-colors"
                  onClick={() => handleAddToWishlist(product)}
                >
                  <Heart className={`h-5 w-5 ${appState.wishlist.some(item => item.id === product.id) ? 'fill-red-500 text-red-500' : ''}`} />
                </Button>
              </div>
              
              <div className="space-y-2">
                <div className="flex items-start justify-between">
                  <h3 className="font-medium leading-tight">{product.name}</h3>
                  <div className="flex items-center gap-1 text-sm">
                    <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                    {product.rating}
                  </div>
                </div>
                <p className="text-sm text-muted-foreground">{product.description}</p>
              </div>
            </CardHeader>

            <CardContent className="p-4 pt-0 space-y-4">
              {/* Pricing */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xl font-bold">₹{product.currentPrice}</span>
                      <span className="text-sm text-muted-foreground line-through">
                        ₹{product.basePrice}
                      </span>
                    </div>
                    <div className="text-sm text-green-600">
                      {product.currentDiscount}% off • Save ₹{product.basePrice - product.currentPrice}
                    </div>
                  </div>
                  <Badge variant="outline">
                    Up to {product.maxDiscount}% off
                  </Badge>
                </div>

                {/* Price progression simulation */}
                <div className="space-y-1">
                  <div className="text-xs text-muted-foreground">Price drops with group size:</div>
                  <div className="flex gap-2 text-xs">
                    {[5, 10, 15, 20].map((size) => {
                      const price = calculateDynamicPrice(product.basePrice, size);
                      const discount = Math.round(((product.basePrice - price) / product.basePrice) * 100);
                      return (
                        <div key={size} className="text-center">
                          <div className="font-mono">₹{price}</div>
                          <div className="text-muted-foreground">{size}+ users</div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Group-related stats removed — product-only view per requirements */}

              {/* Actions removed from individual product cards per requirements */}

              {/* ML Recommendations */}
              {product.id <= 2 && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                  <div className="flex items-center gap-2 mb-1">
                    <Zap className="h-4 w-4 text-blue-600" />
                    <span className="text-sm font-medium text-blue-900">AI Recommendation</span>
                  </div>
                  <p className="text-xs text-blue-800">
                    {product.id === 1 
                      ? "94% of users who bought rice also purchased cooking oil"
                      : "High correlation with your previous bulk purchases"
                    }
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Load-more behavior removed: all in-stock products display automatically */}
    </div>
  );
}
