import React, { useState, useEffect, useRef } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "./components/ui/card";
import { Button } from "./components/ui/button";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "./components/ui/tabs";
import { Badge } from "./components/ui/badge";
import { Separator } from "./components/ui/separator";
import { toast } from "sonner";
import {
  Users,
  MapPin,
  ShoppingCart,
  MessageCircle,
  Award,
  Star,
  BarChart3,
  Search,
  Filter,
  TrendingUp,
  Target,
  Clock,
  Shield,
  Zap,
  FileText,
  Receipt,
} from "lucide-react";

import { LandingPage } from "./components/LandingPage";
import { GroupFormation } from "./components/GroupFormation";
import { ProductCatalog } from "./components/ProductCatalog";
import { GroupChat } from "./components/GroupChat.tsx";
import { UserDashboard } from "./components/UserDashboard";
import { Billing } from "./components/Billing";
import { ResearchPaper } from "./components/ResearchPaper";
import { AdminDashboard } from "./components/AdminDashboard";
import { Toaster } from "./components/ui/sonner";
import { io, Socket } from "socket.io-client";
import { backendApi, API_BASE_URL } from "./lib/api";
import { NearbyGroupsPanel } from "./components/NearbyGroupsPanel";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "./components/ui/popover";
import { ScrollArea } from "./components/ui/scroll-area";
import { AuthModal, AuthMode } from "./components/AuthModal";

type BulkUser = {
  id?: number;
  name: string;
  email?: string;
  location: string;
  totalSavings: number;
  groupsJoined: number;
  isCollector: boolean;
};

type BackendGroup = {
  id: number;
  product: string;
  name?: string;
  description?: string;
  location?: string;
  category?: string;
  max_members?: number;
  maxMembers?: number;
  status?: string;
  members?: number;
  member_count?: number;
  pricePerUnit?: number;
  savings?: number;
};

type ChatMessage = {
  id: number | string;
  group_id?: number;
  groupId?: number;
  user_id?: number;
  sender_name: string;
  content: string;
  created_at?: string;
  avatar?: string;
  isMe?: boolean;
};

const normalizeGroup = (group: BackendGroup) => {
  if (!group) return null;
  return {
    ...group,
    id: group.id,
    product: group.product || group.name || "BulkBuy Group",
    name: group.name || group.product,
    maxMembers: group.maxMembers ?? group.max_members ?? 10,
    members: group.members ?? group.member_count ?? 1,
    pricePerUnit: group.pricePerUnit ?? 1500,
    savings: group.savings ?? 200,
    myRole: (group as any).role || undefined,
    volunteerBonus: (group as any).volunteer_bonus || undefined,
  };
};

const toChatMessage = (message: ChatMessage, currentUser?: BulkUser): ChatMessage => ({
  ...message,
  groupId: message.groupId ?? message.group_id,
  created_at: message.created_at || new Date().toISOString(),
  isMe: currentUser?.email ? message.user_id === currentUser.id : false,
});

export default function App() {
  const [activeTab, setActiveTab] = useState("home");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState<AuthMode>("login"); // 'login' or 'signup'
  const [user, setUser] = useState<BulkUser>({
    name: "Guest User",
    email: "",
    location: "Pune, Maharashtra",
    totalSavings: 0,
    groupsJoined: 0,
    isCollector: false,
  });
  const [loadingState, setLoadingState] = useState(false);
  const [socketConnected, setSocketConnected] = useState(false);
  const socketRef = useRef<Socket | null>(null);
  const [chatMessages, setChatMessages] = useState<Record<number, ChatMessage[]>>({});

  // Shared state for app functionality
  const [appState, setAppState] = useState({
    wishlist: [],
    joinedGroups: [],
    createdGroups: [],
    waitlists: [],
    deliveries: [],
    messages: [],
    reports: [],
    availableGroups: [],
  });

  // Update functions for shared state
  const updateAppState = (key: string, value: any) => {
    setAppState((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const ensureUserSynced = async (payload: Partial<BulkUser>) => {
    if (!payload.email) {
      return null;
    }
    try {
      const synced = await backendApi.syncUser({
        email: payload.email,
        name: payload.name,
        location: payload.location,
      });
      setUser((prev) => ({
        ...prev,
        name: synced.name || prev.name,
        email: synced.email || prev.email,
        location: synced.location || prev.location,
        id: synced.id,
      }));
      return synced;
    } catch (error) {
      console.error("Failed to sync user:", error);
      return null;
    }
  };

  const hydrateUserState = async (email?: string | null) => {
    if (!email) return;
    try {
      setLoadingState(true);
      const remoteState = await backendApi.fetchUserState(email);
      if (remoteState?.user) {
        setUser((prev) => ({
          ...prev,
          id: remoteState.user.id,
          name: remoteState.user.name || prev.name,
          email: remoteState.user.email || prev.email,
          location: remoteState.user.location || prev.location,
        }));
      }

      const remoteJoined = (remoteState?.joinedGroups || []).map((group: BackendGroup) => normalizeGroup(group)) as any[];
      const mergedJoined = remoteJoined.map((rg) => {
        const local = (appState.joinedGroups as any[]).find((g) => g.id === rg.id) || {};
        return { ...rg, myRole: rg.myRole ?? local.myRole, volunteerBonus: rg.volunteerBonus ?? local.volunteerBonus };
      });
      updateAppState("joinedGroups", mergedJoined);
      updateAppState("createdGroups", (remoteState?.createdGroups || []).map((group: BackendGroup) => normalizeGroup(group)));
      updateAppState("wishlist", remoteState?.wishlist || []);
    } catch (error) {
      console.error("Failed to load user state:", error);
    } finally {
      setLoadingState(false);
    }
  };

  const refreshAvailableGroups = async () => {
    try {
      const groups = await backendApi.fetchGroups();
      let normalized = (groups || []).map((group: BackendGroup) => normalizeGroup(group)).filter(Boolean) as any[];

      const hasPune = normalized.some((g) => String(g.location || '').toLowerCase().includes('pune'));
      if (!hasPune) {
        const seeds = [
          { product: 'Organic Rice 25kg', name: 'Pune Rice Group', location: 'Shivajinagar, Pune', category: 'groceries', max_members: 12, latitude: 18.5308, longitude: 73.8470 },
          { product: 'Premium Cooking Oil 5L', name: 'Pune Oil Savers', location: 'Deccan Gymkhana, Pune', category: 'groceries', max_members: 10, latitude: 18.5160, longitude: 73.8415 },
          { product: 'Vegetables Combo Box', name: 'Pune Veggies Collective', location: 'Model Colony, Pune', category: 'vegetables', max_members: 15, latitude: 18.5386, longitude: 73.8419 },
          { product: 'Detergent & Cleaning Pack', name: 'Pune Essentials', location: 'JM Road, Pune', category: 'household', max_members: 12, latitude: 18.5205, longitude: 73.8530 },
          { product: 'Whole Wheat Atta 20kg', name: 'Pune Atta Group', location: 'FC Road, Pune', category: 'groceries', max_members: 10, latitude: 18.5204, longitude: 73.8430 },
          { product: 'Premium Tea 1kg', name: 'Tea Lovers Pune', location: 'Koregaon Park, Pune', category: 'beverages', max_members: 10, latitude: 18.5362, longitude: 73.8933 },
          { product: 'Sugar 10kg', name: 'Sweet Savers Pune', location: 'Kothrud, Pune', category: 'groceries', max_members: 12, latitude: 18.5074, longitude: 73.8077 },
          { product: 'Cooking Masala Pack', name: 'Masala Collective', location: 'Erandwane, Pune', category: 'groceries', max_members: 12, latitude: 18.5090, longitude: 73.8420 },
          { product: 'Milk 10L', name: 'Dairy Group Pune', location: 'Karve Nagar, Pune', category: 'dairy', max_members: 10, latitude: 18.4946, longitude: 73.8073 },
          { product: 'Dal 20kg', name: 'Protein Savers', location: 'Warje, Pune', category: 'groceries', max_members: 15, latitude: 18.4865, longitude: 73.7769 },
          { product: 'Bread Pack', name: 'Bakery Bulk Pune', location: 'Baner, Pune', category: 'bakery', max_members: 10, latitude: 18.5590, longitude: 73.7821 },
          { product: 'Ghee 2kg', name: 'Ghee Group Pune', location: 'Aundh, Pune', category: 'dairy', max_members: 10, latitude: 18.5636, longitude: 73.8067 },
          { product: 'Detergent Powder', name: 'Clean Homes Pune', location: 'Pashan, Pune', category: 'household', max_members: 12, latitude: 18.5467, longitude: 73.7898 },
          { product: 'Shampoo Family Pack', name: 'Care Collective Pune', location: 'Sus Road, Pune', category: 'personal care', max_members: 10, latitude: 18.5860, longitude: 73.7630 },
          { product: 'Edible Oil 10L', name: 'Oil Collective Pune', location: 'Viman Nagar, Pune', category: 'groceries', max_members: 12, latitude: 18.5679, longitude: 73.9143 },
          { product: 'Vegetable Basket', name: 'Fresh Veg Pune', location: 'Mundhwa, Pune', category: 'vegetables', max_members: 12, latitude: 18.5286, longitude: 73.9150 },
          { product: 'Atta 25kg', name: 'Whole Wheat Pune', location: 'Kalyani Nagar, Pune', category: 'groceries', max_members: 12, latitude: 18.5497, longitude: 73.9015 },
          { product: 'Rice 50kg', name: 'Mega Rice Pune', location: 'Magarpatta City, Pune', category: 'groceries', max_members: 15, latitude: 18.5140, longitude: 73.9345 },
          { product: 'Cleaning Kit', name: 'Home Clean Pune', location: 'Hadapsar, Pune', category: 'household', max_members: 12, latitude: 18.4966, longitude: 73.9416 },
          { product: 'Spices Box', name: 'Spice Market Pune', location: 'Camp, Pune', category: 'groceries', max_members: 12, latitude: 18.5145, longitude: 73.8790 },
        ];
        try {
          await Promise.all(seeds.map((payload) => backendApi.createGroup({ ...payload })));
          const reloaded = await backendApi.fetchGroups();
          normalized = (reloaded || []).map((group: BackendGroup) => normalizeGroup(group)).filter(Boolean) as any[];
          // Seed members for the first 15 groups
          const sampleUsers = [
            { name: 'Ankit Joshi', email: 'ankit.pune@example.com', location: 'Shivajinagar, Pune' },
            { name: 'Neha Kulkarni', email: 'neha.pune@example.com', location: 'Viman Nagar, Pune' },
            { name: 'Rohit Deshmukh', email: 'rohit.pune@example.com', location: 'Hadapsar, Pune' },
            { name: 'Sneha Patil', email: 'sneha.pune@example.com', location: 'Koregaon Park, Pune' },
            { name: 'Vikas Jadhav', email: 'vikas.pune@example.com', location: 'Kothrud, Pune' },
          ];
          for (const g of normalized.slice(0, 15)) {
            for (const u of sampleUsers) {
              try {
                const userRow = await backendApi.syncUser(u);
                await backendApi.joinGroup(g.id, { userId: userRow.id, role: 'member' });
              } catch {}
            }
          }
        } catch (seedErr) {
          console.error('Seeding Pune groups failed:', seedErr);
        }
      }

      updateAppState("availableGroups", normalized);
      return normalized;
    } catch (error) {
      console.error("Unable to load groups:", error);
      return [];
    }
  };

  const attachSocketHandlers = () => {
    if (socketRef.current) {
      return;
    }
    const socket = io(API_BASE_URL, {
      transports: ["websocket", "polling"],
      withCredentials: false,
    });
    socketRef.current = socket;

    socket.on("connect", () => setSocketConnected(true));
    socket.on("disconnect", () => setSocketConnected(false));
    socket.on("new_message", (message: ChatMessage) => {
      setChatMessages((prev) => {
        const groupId = (message.groupId ?? message.group_id) as number;
        const existing = prev[groupId] || [];
        return {
          ...prev,
          [groupId]: [...existing, toChatMessage(message, user)],
        };
      });
    });
    socket.on("user_joined", (payload: any) => {
      toast.success(`${payload.userName || 'Member'} joined group ${payload.groupId}`);
    });
    socket.on("group_members", (members: any[]) => {
      // Optionally store or display; currently used via fetch in GroupChat
    });
    socket.on("group_full", ({ groupId }) => {
      toast.error("Group is full");
    });
  };

  const joinSocketRooms = (groups: { id?: number }[]) => {
    const socket = socketRef.current;
    if (!socket) return;
    groups.forEach((group) => {
      if (group?.id) {
        socket.emit("join_group", { groupId: group.id, userId: user.id, userName: user.name });
      }
    });
  };

  const addToWishlist = async (product: any) => {
    if (!isAuthenticated || !user.email) {
      requireAuth(() => addToWishlist(product));
      return;
    }
    try {
      await backendApi.saveWishlistItem({
        user,
        product,
      });
      const newWishlist = [
        ...appState.wishlist,
        { ...product, addedAt: new Date() },
      ];
      updateAppState("wishlist", newWishlist);
      toast.success(`${product.name} added to wishlist! ðŸ’–`, {
        duration: 3000,
      });
    } catch (error) {
      console.error("Wishlist error:", error);
      toast.error("Unable to save to wishlist");
    }
  };

  const joinGroup = async (group: any, role: 'member' | 'collector' = 'member') => {
    if (!isAuthenticated || !user.email) {
      requireAuth(() => joinGroup(group));
      return;
    }
    if (!group?.id) {
      toast.error("Unable to identify the selected group");
      return;
    }
    try {
      let userId = user.id;
      if ((!userId || Number(userId) <= 0) && user.email) {
        const synced = await ensureUserSynced({ email: user.email, name: user.name, location: user.location });
        userId = (synced as any)?.id || userId;
        if (!userId) {
          const remoteState = await backendApi.fetchUserState(user.email);
          userId = (remoteState as any)?.user?.id || userId;
          if (userId) {
            setUser((prev) => ({ ...prev, id: userId }));
          }
        }
      }
      // Ensure group exists in backend
      let backendGroup = null as any;
      try {
        backendGroup = await backendApi.fetchGroupById(group.id);
      } catch (e) {
        // If not found, create it
        const created = await backendApi.createGroup({
          name: group.name || group.product || 'BulkBuy Group',
          product: group.product || group.name || 'BulkBuy Group',
          description: group.description || '',
          location: group.location || user.location || '',
          category: group.category || '',
          max_members: group.maxMembers || group.max_members || 10,
          created_by: user.id,
        });
        backendGroup = created;
        group.id = created?.id || group.id;
      }

      await backendApi.joinGroup(group.id, {
        userId: userId || user.id,
        role,
        user: { name: user.name, email: user.email, location: user.location }
      });
      const normalized = normalizeGroup(group) || group;
      const newJoinedGroups = [
        ...appState.joinedGroups.filter((g: any) => g.id !== normalized.id),
        { ...normalized, joinedAt: new Date(), myRole: role, volunteerBonus: role === 'collector' ? 50 : 0 },
      ];
      updateAppState("joinedGroups", newJoinedGroups);
      setUser((prev) => ({
        ...prev,
        groupsJoined: prev.groupsJoined + 1,
        totalSavings: prev.totalSavings + (normalized.savings || 0) + (role === 'collector' ? 50 : 0),
      }));
      toast.success(
        role === 'collector'
          ? `Joined as Volunteer — extra discount applied for ${normalized.product}!`
          : `Successfully joined ${normalized.product} group!`,
        { duration: 3000 },
      );
      hydrateUserState(user.email);
      await refreshAvailableGroups();
      joinSocketRooms([normalized]);

      setTimeout(() => {
        toast.success(
          "âœ… Order Confirmed! Thank you, you will receive your order soon ðŸ“¦",
          { duration: 4000 },
        );
      }, 1500);

      setTimeout(() => {
        toast.info(
          "ðŸ’° Your bill has been updated! Check the Billing tab to view your total",
          { duration: 5000 },
        );
      }, 3000);
    } catch (error: any) {
      console.error("Join group error:", error);
      const msg = String(error?.message || '').toLowerCase();
      if (msg.includes('group is full')) {
        toast.error("Group is full");
      } else {
        toast.error(error?.message || "Unable to join group right now");
      }
    }
  };

  const createGroup = async (groupData: any) => {
    if (!isAuthenticated || !user.email) {
      requireAuth(() => createGroup(groupData));
      return;
    }
    try {
      const payload = {
        ...groupData,
        maxMembers: groupData.maxMembers || groupData.max_members || 10,
        max_members: groupData.maxMembers || groupData.max_members || 10,
        created_by: user.id,
        user: {
          name: user.name,
          email: user.email,
          location: user.location,
        },
      };
      const created = await backendApi.createGroup(payload);
      const normalized = normalizeGroup(created) || {
        ...groupData,
        id: created?.id || Date.now(),
      };
      normalized.members = 0;
      normalized.createdBy = user.name;
      normalized.createdAt = new Date();

      const newCreatedGroups = [
        ...appState.createdGroups.filter((g: any) => g.id !== normalized.id),
        normalized,
      ];
      updateAppState("createdGroups", newCreatedGroups);
      refreshAvailableGroups();
      joinSocketRooms([normalized]);
      toast.success(
        `New group created for ${groupData.product}! ðŸš€`,
        { duration: 3000 },
      );

      setTimeout(() => {
        toast.info(
          "ðŸ’° Your bill has been updated! Check the Billing tab to view your total",
          { duration: 5000 },
        );
      }, 2000);
    } catch (error) {
      console.error("Create group error:", error);
      toast.error("Unable to create group right now");
    }
  };

  const joinWaitlist = (product: any) => {
    if (!isAuthenticated) {
      requireAuth(() => joinWaitlist(product));
      return;
    }
    const newWaitlists = [
      ...appState.waitlists,
      { ...product, joinedAt: new Date() },
    ];
    updateAppState("waitlists", newWaitlists);
    toast.success(`Added to waitlist for ${product.name}! ðŸ“‹`, {
      duration: 3000,
    });
  };

  const loadMessagesForGroup = async (groupId: number) => {
    if (!groupId) return;
    try {
      const history = await backendApi.fetchGroupMessages(groupId);
      setChatMessages((prev) => ({
        ...prev,
        [groupId]: (history || []).map((message: ChatMessage) =>
          toChatMessage(message, user),
        ),
      }));
    } catch (error) {
      console.error("Unable to load messages", error);
    }
  };

  const sendChatMessage = async (groupId: number, content: string) => {
    if (!content?.trim()) return;
    if (!isAuthenticated || !user.email) {
      requireAuth(() => sendChatMessage(groupId, content));
      return;
    }
    try {
      const saved = await backendApi.sendGroupMessage(groupId, {
        user: {
          name: user.name,
          email: user.email,
          location: user.location,
        },
        content,
      });
      if (saved) {
        setChatMessages((prev) => {
          const current = prev[groupId] || [];
          return {
            ...prev,
            [groupId]: [...current, toChatMessage(saved, user)],
          };
        });
      }
    } catch (error) {
      console.error("Send message error:", error);
      toast.error("Unable to send message");
    }
  };

  const loadGroupMembers = async (groupId: number) => {
    if (!groupId) return [];
    try {
      const members = await backendApi.fetchGroupMembers(groupId);
      return members || [];
    } catch (error) {
      console.error("Members fetch error:", error);
      return [];
    }
  };

  // volunteerToCollect removed — collector feature deprecated

  const exportReport = (type: string) => {
    const reportData = {
      user: user,
      wishlist: appState.wishlist,
      groups: appState.joinedGroups,
      savings: user.totalSavings,
      timestamp: new Date(),
    };

    toast.loading("Generating report...", { duration: 2000 });
    setTimeout(() => {
      toast.success(
        `${type.toUpperCase()} report exported successfully! ðŸ“Š`,
        { duration: 3000 },
      );
      // Simulate file download
      const blob = new Blob(
        [JSON.stringify(reportData, null, 2)],
        { type: "application/json" },
      );
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `bulkbuy-report-${Date.now()}.${type}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 2000);
  };

  const updateUserLocation = (label: string) => {
    setUser((prev) => ({
      ...prev,
      location: label,
    }));
  };

  const lookupLocationFallback = async () => {
    try {
      const location = await backendApi.lookupLocation();
      if (location?.label) {
        updateUserLocation(location.label);
        toast.success(`âœ… Location detected: ${location.label}`, {
          duration: 4000,
        });
        return;
      }
    } catch (error) {
      console.error("Location lookup failed:", error);
    }
    toast.info("Using default area: Koramangala, Bangalore", { duration: 3000 });
  };

  const getLocation = () => {
    toast.loading("ðŸ“ Getting your current location...", {
      duration: 2000,
    });

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          try {
            const location = await backendApi.lookupLocation({
              latitude,
              longitude,
            });
            const label =
              location?.label || `${latitude.toFixed(4)}Â°N, ${longitude.toFixed(4)}Â°E`;
            updateUserLocation(label);
            toast.success(`âœ… Location detected: ${label}`, {
              duration: 4000,
            });
            toast.info("ðŸ” You can now create groups with your current location!", {
              duration: 3000,
            });
          } catch (error) {
            console.error("Reverse geocoding failed:", error);
            updateUserLocation(`${latitude.toFixed(4)}Â°N, ${longitude.toFixed(4)}Â°E`);
          }
        },
        async (error) => {
          console.error("Geolocation error:", error);
          let errorMessage = "Unable to get location. ";

          if (error.code === 1) {
            errorMessage += "Please allow location access in your browser settings.";
          } else if (error.code === 2) {
            errorMessage += "Location information unavailable.";
          } else if (error.code === 3) {
            errorMessage += "Location request timed out.";
          }

          toast.error(errorMessage, { duration: 5000 });
          await lookupLocationFallback();
        },
        { timeout: 8000 },
      );
    } else {
      toast.error(
        "âŒ Geolocation not supported by your browser.",
        { duration: 3000 },
      );
      lookupLocationFallback();
    }
  };

  // Auth functions
  const handleLogin = async (email: string, password: string) => {
    try {
      const baseUser = {
        name: "BulkBuy Member",
        email: email,
        location: "Koramangala, Bangalore",
      };
      await ensureUserSynced(baseUser);
      await hydrateUserState(baseUser.email);
      toast.success("Welcome back! 🎉", { duration: 3000 });
      setIsAuthenticated(true);
      setUser((prev) => ({
        ...prev,
        ...baseUser,
        totalSavings: prev.totalSavings || 12450,
        groupsJoined: prev.groupsJoined || 8,
      }));
      setShowAuthModal(false);
    } catch (error) {
      console.error("Login error:", error);
      throw new Error("Login failed. Please try again.");
    }
  };

  const handleSignup = async (
    name: string,
    email: string,
    password: string,
    location: string
  ) => {
    try {
      const baseUser = {
        name: name,
        email: email,
        location: location || "Koramangala, Bangalore",
      };
      await ensureUserSynced(baseUser);
      await hydrateUserState(baseUser.email);
      toast.success(
        "Account created successfully! Welcome to BulkBuy! 🚀",
        { duration: 3000 }
      );
      setIsAuthenticated(true);
      setUser({
        ...user,
        ...baseUser,
        totalSavings: 0,
        groupsJoined: 0,
        isCollector: false,
      });
      setShowAuthModal(false);
    } catch (error) {
      console.error("Signup error:", error);
      throw new Error("Unable to create account. Please try again.");
    }
  };

  const handleLogout = () => {
    toast.info("Logged out successfully", { duration: 2000 });
    setIsAuthenticated(false);
    setUser({
      name: "Guest User",
      email: "",
      location: "Koramangala, Bangalore",
      totalSavings: 0,
      groupsJoined: 0,
      isCollector: false,
    });
    setActiveTab("home");
    setChatMessages({});
    updateAppState("joinedGroups", []);
    updateAppState("createdGroups", []);
    updateAppState("wishlist", []);
  };

  const requireAuth = (action: () => void) => {
    if (!isAuthenticated) {
      toast.info("Please login to continue", {
        duration: 2000,
      });
      setShowAuthModal(true);
      setAuthMode("login");
      return;
    }
    action();
  };

  useEffect(() => {
    attachSocketHandlers();
    refreshAvailableGroups();
    // Show welcome toast when app loads
    if (!isAuthenticated) {
      toast.info(
        "Welcome to BulkBuy! Please sign up to start saving ðŸ›’",
        {
          duration: 4000,
        },
      );
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated && user.email) {
      hydrateUserState(user.email);
    }
  }, [isAuthenticated, user.email]);

  useEffect(() => {
    joinSocketRooms([...appState.joinedGroups, ...appState.createdGroups]);
  }, [appState.joinedGroups, appState.createdGroups]);

  const handleTabChange = (newTab: string) => {
    setActiveTab(newTab);
    toast.info(`Switched to ${newTab} section`, {
      duration: 2000,
    });
  };

  const navigationItems = [
    { id: "home", label: "Home", icon: Users },
    { id: "groups", label: "Groups", icon: Target },
    { id: "products", label: "Products", icon: ShoppingCart },
    { id: "billing", label: "Billing", icon: Receipt },
    { id: "admin", label: "Admin", icon: Award },
    { id: "chat", label: "Chat", icon: MessageCircle },
    { id: "dashboard", label: "Dashboard", icon: BarChart3 },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Header */}
      <header className="border-b border-border bg-white/80 backdrop-blur-sm shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center shadow-lg">
                  <Users className="h-5 w-5 text-white" />
                </div>
                <h1 className="font-bold text-xl bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  BulkBuy
                </h1>
              </div>
              <Badge className="hidden sm:inline-flex bg-gradient-to-r from-amber-400 to-orange-500 text-white border-0 shadow-md">
                <Zap className="h-3 w-3 mr-1" />
                Smart Shopping
              </Badge>
            </div>

            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                {isAuthenticated ? (
                  <>
                    <div className="hidden sm:flex items-center space-x-2 text-sm">
                      <span className="text-gray-600">
                        Welcome,
                      </span>
                      <span className="font-medium text-blue-600">
                        {user.name}
                      </span>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleLogout}
                      className="text-red-600 border-red-300 hover:bg-red-50"
                    >
                      Logout
                    </Button>
                  </>
                ) : (
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setAuthMode("login");
                        setShowAuthModal(true);
                      }}
                    >
                      Login
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => {
                        setAuthMode("signup");
                        setShowAuthModal(true);
                      }}
                      className="bg-gradient-to-r from-blue-500 to-purple-500"
                    >
                      Sign Up
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="border-b border-border bg-white/90 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Tabs
            value={activeTab}
            onValueChange={handleTabChange}
            className="w-full"
          >
            <TabsList className="grid w-full grid-cols-4 lg:grid-cols-9 h-auto p-2 bg-gray-50 rounded-xl">
              {navigationItems.map((item) => {
                const Icon = item.icon;
                return (
                  <TabsTrigger
                    key={item.id}
                    value={item.id}
                    className="flex flex-col items-center gap-1 py-3 px-3 rounded-lg data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-purple-500 data-[state=active]:text-white data-[state=active]:shadow-lg transition-all duration-200 hover:bg-white"
                  >
                    <Icon className="h-4 w-4" />
                    <span className="text-xs hidden sm:inline font-medium">
                      {item.label}
                    </span>
                  </TabsTrigger>
                );
              })}
            </TabsList>

            {/* Content */}
            <div className="py-6">
              <TabsContent value="home" className="mt-0">
                <LandingPage
                  onNavigate={setActiveTab}
                  user={user}
                  appState={appState}
                  actions={{
                    addToWishlist,
                    joinGroup,
                    createGroup,
                    getLocation,
                  }}
                />
              </TabsContent>

              <TabsContent value="groups" className="mt-0">
                <div className="space-y-6">
                  <NearbyGroupsPanel
                    user={user}
                    availableGroups={appState.availableGroups}
                    onJoinGroup={(g, role) => joinGroup(g, role)}
                  />
                <GroupFormation
                  onNavigate={setActiveTab}
                  user={user}
                  appState={appState}
                  actions={{
                    joinGroup,
                    createGroup,
                getLocation,
                loadGroupMembers,
                  }}
                />
                </div>
              </TabsContent>

              <TabsContent value="products" className="mt-0">
                <ProductCatalog
                  onNavigate={setActiveTab}
                  user={user}
                  appState={appState}
                  actions={{
                    addToWishlist,
                    joinGroup,
                    createGroup,
                    joinWaitlist,
                  }}
                />
              </TabsContent>

              <TabsContent value="billing" className="mt-0">
                <Billing
                  user={user}
                  appState={appState}
                />
              </TabsContent>

              {/* Collector and Delivery tabs removed per product/feature changes */}

              <TabsContent value="chat" className="mt-0">
                <GroupChat
                  onNavigate={setActiveTab}
                  user={user}
                  appState={appState}
                availableGroups={appState.availableGroups}
                chatMessages={chatMessages}
                onSendMessage={sendChatMessage}
                onLoadMessages={loadMessagesForGroup}
                socketConnected={socketConnected}
                />
              </TabsContent>

              <TabsContent value="admin" className="mt-0">
                <AdminDashboard
                  onNavigate={setActiveTab}
                  user={user}
                  appState={appState}
                  actions={{
                    exportReport,
                  }}
                />
              </TabsContent>

              <TabsContent value="dashboard" className="mt-0">
                <UserDashboard
                  onNavigate={setActiveTab}
                  user={user}
                  appState={appState}
                  actions={{
                    exportReport,
                  }}
                />
              </TabsContent>
            </div>
          </Tabs>
        </div>
      </nav>
      <Toaster position="top-right" richColors />

      {/* Authentication Modal */}
      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        mode={authMode}
        onModeChange={setAuthMode}
        onLogin={handleLogin}
        onSignup={handleSignup}
      />
    </div>
  );
}
