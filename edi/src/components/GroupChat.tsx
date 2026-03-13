import React, { useEffect, useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { ScrollArea } from './ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { 
  MessageCircle, 
  Send, 
  Users, 
  Search,
  MoreVertical,
  Info,
  BellOff,
  CheckCircle,
  Clock,
  Star
} from 'lucide-react';
interface GroupChatProps {
  onNavigate: (tab: string) => void;
  user: {
    id?: number;
    name: string;
    email?: string;
    location?: string;
  };
  appState: any;
  availableGroups?: any[];
  chatMessages: Record<number, any[]>;
  onSendMessage: (groupId: number, content: string) => Promise<void> | void;
  onLoadMessages: (groupId: number) => Promise<void> | void;
  socketConnected: boolean;
}

export function GroupChat({
  onNavigate,
  user,
  appState,
  availableGroups,
  chatMessages,
  onSendMessage,
  onLoadMessages,
  socketConnected,
}: GroupChatProps) {
  const [selectedGroup, setSelectedGroup] = useState<number | null>(null);
  const [newMessage, setNewMessage] = useState('');

  const fallbackGroups = [
    {
      id: 1,
      name: 'Organic Rice Group',
      product: 'Organic Rice 25kg',
      members: 12,
      lastMessage: 'Pickup confirmed for 2 PM today!',
      lastMessageTime: '2m ago',
      unread: 3,
      status: 'ready',
      avatar: '/groups/rice-group.jpg'
    },
    {
      id: 2,
      name: 'Cooking Oil Savers',
      product: 'Premium Cooking Oil 5L',
      members: 8,
      lastMessage: 'Anyone knows the exact pickup location?',
      lastMessageTime: '15m ago',
      unread: 1,
      status: 'forming',
      avatar: '/groups/oil-group.jpg'
    },
    {
      id: 3,
      name: 'Household Essentials',
      product: 'Cleaning Supplies Bundle',
      members: 15,
      lastMessage: 'Thanks everyone! Great savings achieved 🎉',
      lastMessageTime: '1h ago',
      unread: 0,
      status: 'completed',
      avatar: '/groups/household-group.jpg'
    }
  ];

  const fallbackMessages = [
    {
      id: 1,
      sender: 'Priya Sharma',
      message: 'Hey everyone! I can be the collector for this group. I live very close to the pickup location.',
      timestamp: '10:30 AM',
      isMe: false,
      avatar: 'PS',
      role: 'collector'
    },
    {
      id: 2,
      sender: 'You',
      message: 'That would be great! What discount do collectors get?',
      timestamp: '10:32 AM',
      isMe: true,
      avatar: 'ME',
      role: 'member'
    },
    {
      id: 3,
      sender: 'Rajesh Kumar',
      message: 'Collectors typically get an additional 8-10% discount on top of the group discount.',
      timestamp: '10:35 AM',
      isMe: false,
      avatar: 'RK',
      role: 'member'
    },
    {
      id: 4,
      sender: 'Priya Sharma',
      message: 'Exactly! Plus it helps everyone save on delivery costs. Win-win situation 😊',
      timestamp: '10:37 AM',
      isMe: false,
      avatar: 'PS',
      role: 'collector'
    },
    {
      id: 5,
      sender: 'System',
      message: 'Group status updated: Ready for pickup. Vendor confirmed order.',
      timestamp: '11:00 AM',
      isMe: false,
      avatar: 'SYS',
      role: 'system'
    },
    {
      id: 6,
      sender: 'Anita Reddy',
      message: 'Perfect timing! When can we expect the pickup?',
      timestamp: '11:05 AM',
      isMe: false,
      avatar: 'AR',
      role: 'member'
    },
    {
      id: 7,
      sender: 'Priya Sharma',
      message: 'I can do the pickup today around 2 PM. Will update everyone once I have the items.',
      timestamp: '11:10 AM',
      isMe: false,
      avatar: 'PS',
      role: 'collector'
    },
    {
      id: 8,
      sender: 'System',
      message: 'Pickup scheduled: Today 2:00 PM. Collector: Priya Sharma. Tracking will be available.',
      timestamp: '11:15 AM',
      isMe: false,
      avatar: 'SYS',
      role: 'system'
    }
  ];

  const derivedGroups = useMemo(() => {
    // Groups the current user is directly involved in
    const myJoined = Array.isArray(appState?.joinedGroups) ? appState.joinedGroups : [];
    const myCreated = Array.isArray(appState?.createdGroups) ? appState.createdGroups : [];
    const mineById: Record<number, any> = {};

    [...myJoined, ...myCreated].forEach((g: any) => {
      if (!g || !g.id) return;
      mineById[g.id] = {
        ...g,
        name: g.name || g.product,
        members: g.members ?? 1,
        status: g.status || 'forming'
      };
    });

    // Groups coming from backend discovery
    const remote = (availableGroups && availableGroups.length > 0
      ? availableGroups
      : Array.isArray(appState?.availableGroups)
        ? appState.availableGroups
        : []
    ).map((g: any) => ({
      ...g,
      name: g.name || g.product,
      members: g.members ?? g.member_count ?? 1,
      status: g.status || 'forming'
    }));

    const mergedById: Record<number, any> = { ...mineById };
    remote.forEach((g: any) => {
      if (!g || !g.id) return;
      mergedById[g.id] = { ...(mergedById[g.id] || {}), ...g };
    });

    const merged = Object.values(mergedById);

    if (merged.length > 0) {
      return merged;
    }

    // Fallback static demo groups if nothing from backend/app state
    return fallbackGroups;
  }, [availableGroups, appState?.availableGroups, appState?.joinedGroups, appState?.createdGroups]);

  useEffect(() => {
    if (!selectedGroup && derivedGroups.length > 0) {
      setSelectedGroup(derivedGroups[0].id);
    } else if (selectedGroup && !derivedGroups.some((group: any) => group.id === selectedGroup)) {
      setSelectedGroup(derivedGroups[0]?.id || null);
    }
  }, [derivedGroups, selectedGroup]);

  useEffect(() => {
    if (!selectedGroup || !onLoadMessages) return;
    if (chatMessages[selectedGroup]?.length) return;
    onLoadMessages(selectedGroup);
  }, [selectedGroup, onLoadMessages, chatMessages]);

  const selectedGroupData = derivedGroups.find((g: any) => g.id === selectedGroup) || derivedGroups[0];
  const currentMessages = selectedGroup && chatMessages[selectedGroup]?.length
    ? chatMessages[selectedGroup]
    : (selectedGroup === fallbackGroups[0]?.id ? fallbackMessages : []);

  const formatTimestamp = (value?: string) => {
    if (!value) return '';
    try {
      const date = new Date(value);
      return `${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    } catch {
      return value;
    }
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !selectedGroup) {
      return;
    }
    await onSendMessage(selectedGroup, newMessage.trim());
    setNewMessage('');
  };

  const getMessageBg = (role: string, isMe: boolean) => {
    if (isMe) return 'bg-primary text-primary-foreground ml-auto';
    if (role === 'system') return 'bg-muted text-muted-foreground mx-auto text-center';
    return 'bg-muted';
  };

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'collector':
        return <Badge variant="secondary" className="text-xs bg-blue-100 text-blue-800">Collector</Badge>;
      case 'system':
        return null;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Group Chat</h1>
          <p className="text-muted-foreground">
            Communicate with your group members and coordinate pickups
          </p>
          <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
            <span className={`h-2 w-2 rounded-full ${socketConnected ? 'bg-green-500' : 'bg-red-500'}`} />
            <span>{socketConnected ? 'Live updates enabled' : 'Reconnecting to chat...'}</span>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Group List */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Active Groups</span>
              <Button variant="ghost" size="sm">
                <Search className="h-4 w-4" />
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <ScrollArea className="h-96">
              <div className="space-y-1 p-4">
                {derivedGroups.map((group: any) => (
                  <div
                    key={group.id}
                    className={`p-3 rounded-lg cursor-pointer transition-colors ${
                      selectedGroup === group.id ? 'bg-primary/10 border border-primary/20' : 'hover:bg-muted'
                    }`}
                    onClick={() => setSelectedGroup(group.id)}
                  >
                    <div className="flex items-center gap-3">
                      <Avatar className="h-10 w-10">
                        <AvatarImage src={group.avatar} alt={group.name} />
                        <AvatarFallback className="text-xs">
                          {group.name.substring(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <h3 className="font-medium text-sm truncate">{group.name}</h3>
                          {group.unread > 0 && (
                            <Badge variant="destructive" className="h-5 w-5 p-0 text-xs flex items-center justify-center">
                              {group.unread}
                            </Badge>
                          )}
                        </div>
                        
                        <div className="flex items-center gap-2 mb-1">
                          <Users className="h-3 w-3 text-muted-foreground" />
                          <span className="text-xs text-muted-foreground">{group.members} members</span>
                          <Badge 
                            variant={group.status === 'ready' ? 'default' : 
                                   group.status === 'completed' ? 'secondary' : 'outline'}
                            className="text-xs"
                          >
                            {group.status}
                          </Badge>
                        </div>
                        
                        <p className="text-xs text-muted-foreground truncate">{group.lastMessage}</p>
                        <span className="text-xs text-muted-foreground">{group.lastMessageTime}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>

        {/* Chat Area */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Avatar className="h-10 w-10">
                  <AvatarImage src={selectedGroupData?.avatar} alt={selectedGroupData?.name} />
                  <AvatarFallback className="text-xs">
                    {selectedGroupData?.name.substring(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="font-medium">{selectedGroupData?.name}</h3>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Users className="h-3 w-3" />
                    {selectedGroupData?.members} members
                    <Badge variant="outline" className="text-xs">
                      {selectedGroupData?.status}
                    </Badge>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="sm">
                  <Info className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="sm">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardHeader>

          <CardContent className="p-0">
            {/* Messages */}
            <ScrollArea className="h-96 px-4">
              <div className="space-y-4 py-4">
                {currentMessages.length > 0 ? currentMessages.map((message: any) => {
                  const senderName = message.sender ?? message.sender_name ?? 'System';
                  const role = message.role || (senderName === 'System' ? 'system' : 'member');
                  const isMe =
                    message.isMe ??
                    (user?.id && message.user_id ? message.user_id === user.id : senderName === user.name);
                  const content = message.message ?? message.content;
                  const rawTimestamp = message.timestamp ?? message.created_at;
                  const timestamp = rawTimestamp ? formatTimestamp(rawTimestamp) : '';
                  const avatarLabel = message.avatar || (senderName || 'BB').substring(0, 2).toUpperCase();
                  return (
                    <div
                      key={message.id || `${senderName}-${timestamp}`}
                      className={`flex ${isMe ? 'justify-end' : role === 'system' ? 'justify-center' : 'justify-start'}`}
                    >
                      <div className={`max-w-xs lg:max-w-md ${role === 'system' ? 'w-full' : ''}`}>
                        {!isMe && role !== 'system' && (
                          <div className="flex items-center gap-2 mb-1">
                            <Avatar className="h-6 w-6">
                              <AvatarFallback className="text-xs">{avatarLabel}</AvatarFallback>
                            </Avatar>
                            <span className="text-xs font-medium">{senderName}</span>
                            {getRoleBadge(role)}
                          </div>
                        )}

                        <div className={`p-3 rounded-lg ${getMessageBg(role, Boolean(isMe))}`}>
                          <p className="text-sm">{content}</p>
                          <div className="flex items-center justify-between mt-1">
                            <span className="text-xs opacity-70">{timestamp}</span>
                            {isMe && (
                              <CheckCircle className="h-3 w-3 opacity-70" />
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                }) : (
                  <div className="text-center text-sm text-muted-foreground py-12">
                    No messages yet. Start the conversation!
                  </div>
                )}
              </div>
            </ScrollArea>

            {/* Message Input */}
            <div className="border-t p-4">
              <div className="flex items-center gap-2">
                <div className="flex-1">
                  <Input
                    placeholder={selectedGroup ? "Type your message..." : "Select a group to start chatting"}
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                    disabled={!selectedGroup}
                  />
                </div>
                <Button onClick={handleSendMessage} disabled={!newMessage.trim() || !selectedGroup}>
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Group Info & Features */}
      <Card>
        <CardHeader>
          <CardTitle>Group Features</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <h3 className="font-medium">Communication Features</h3>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm">Real-time messaging</span>
                  <CheckCircle className="h-4 w-4 text-green-500" />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">WebSocket connectivity</span>
                  <CheckCircle className="h-4 w-4 text-green-500" />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Message persistence</span>
                  <CheckCircle className="h-4 w-4 text-green-500" />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">File sharing</span>
                  <Clock className="h-4 w-4 text-yellow-500" />
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="font-medium">Group Stats</h3>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm">Messages today</span>
                  <Badge variant="secondary">47</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Active members</span>
                  <Badge variant="secondary">{selectedGroupData?.members}/12</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Response rate</span>
                  <Badge variant="secondary">94%</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Avg response time</span>
                  <Badge variant="secondary">3.2min</Badge>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}