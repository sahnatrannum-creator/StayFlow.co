
import React, { useState, useEffect } from 'react';
import { User, Poll, AppState, Message } from './types';
import { MOCK_USERS, MOCK_POLLS, Icons } from './constants';
import PollCard from './components/PollCard';
import CreatePoll from './components/CreatePoll';
import FriendsList from './components/FriendsList';
import FriendProfile from './components/FriendProfile';
import ChatView from './components/ChatView';
import SettingsView from './components/SettingsView';

enum View {
  FEED = 'feed',
  CREATE = 'create',
  FRIENDS = 'friends',
  PROFILE = 'profile',
  LOGIN = 'login',
  FRIEND_PROFILE = 'friend_profile',
  CHAT = 'chat',
  SETTINGS = 'settings'
}

const STORAGE_KEY = 'flowstay_app_state_v1';

const getChatId = (id1: string, id2: string) => [id1, id2].sort().join('-');

const App: React.FC = () => {
  const [state, setState] = useState<AppState>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Failed to load state", e);
      }
    }
    return {
      currentUser: null,
      polls: MOCK_POLLS,
      users: MOCK_USERS,
      messages: {}
    };
  });

  const [activeView, setActiveView] = useState<View>(View.FEED);
  const [history, setHistory] = useState<View[]>([]);
  const [feedTab, setFeedTab] = useState<'explore' | 'friends'>('explore');
  const [selectedFriendId, setSelectedFriendId] = useState<string | null>(null);
  const [installPrompt, setInstallPrompt] = useState<any>(null);
  
  const [customName, setCustomName] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  useEffect(() => {
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      setInstallPrompt(e);
    });
  }, []);

  const handleInstallApp = async () => {
    if (!installPrompt) return;
    installPrompt.prompt();
    const { outcome } = await installPrompt.userChoice;
    if (outcome === 'accepted') {
      setInstallPrompt(null);
    }
  };

  const navigateTo = (view: View) => {
    setHistory(prev => [...prev, activeView]);
    setActiveView(view);
  };

  const goBack = () => {
    if (history.length > 0) {
      const prev = history[history.length - 1];
      setHistory(prevHist => prevHist.slice(0, -1));
      setActiveView(prev);
    } else {
      setActiveView(View.FEED);
    }
  };

  const handleLogin = (userId: string) => {
    const user = state.users.find(u => u.id === userId);
    if (user) {
      setState(prev => ({ ...prev, currentUser: user }));
      setActiveView(View.FEED);
      setHistory([]);
    }
  };

  const createGuestAccount = (name: string = "Guest") => {
    const guestId = `guest-${Date.now()}`;
    const newUser: User = {
      id: guestId,
      name: name || "Guest User",
      username: (name || "guest").toLowerCase().replace(/\s/g, '_') + Math.floor(Math.random() * 1000),
      avatar: `https://picsum.photos/seed/${guestId}/200`,
      friends: []
    };
    
    setState(prev => ({
      ...prev,
      currentUser: newUser,
      users: [...prev.users, newUser]
    }));
    setActiveView(View.FEED);
    setHistory([]);
  };

  const handleVote = (pollId: string, optionId: string) => {
    const currentUserId = state.currentUser?.id;
    
    if (!currentUserId) {
      alert("Please sign in or join as a guest to vote on polls!");
      navigateTo(View.LOGIN);
      return;
    }

    setState(prev => ({
      ...prev,
      polls: prev.polls.map(poll => {
        if (poll.id !== pollId) return poll;
        const previousOptionId = poll.userVotes?.[currentUserId];
        if (previousOptionId === optionId) return poll;

        const updatedOptions = poll.options.map(opt => {
          let count = opt.voteCount;
          if (opt.id === previousOptionId) count = Math.max(0, count - 1);
          if (opt.id === optionId) count += 1;
          return { ...opt, voteCount: count };
        });

        return {
          ...poll,
          userVotes: { ...poll.userVotes, [currentUserId]: optionId },
          voterIds: poll.voterIds.includes(currentUserId) ? poll.voterIds : [...poll.voterIds, currentUserId],
          options: updatedOptions
        };
      })
    }));
  };

  const handleCreatePoll = (data: { title: string, description: string, images: { url: string, desc: string }[], aiCritique: string }) => {
    if (!state.currentUser) return;

    const newPoll: Poll = {
      id: `p${Date.now()}`,
      creatorId: state.currentUser.id,
      title: data.title,
      description: data.description,
      createdAt: Date.now(),
      voterIds: [],
      userVotes: {},
      aiCritique: data.aiCritique,
      options: data.images.map((img, i) => ({
        id: `o${Date.now()}-${i}`,
        imageUrl: img.url,
        description: img.desc,
        voteCount: 0
      }))
    };

    setState(prev => ({
      ...prev,
      polls: [newPoll, ...prev.polls]
    }));
    setActiveView(View.FEED);
    setHistory([]);
  };

  const handleAddFriend = (friendId: string) => {
    if (!state.currentUser) {
      alert("Please sign in or join as a guest to follow users!");
      navigateTo(View.LOGIN);
      return;
    }
    setState(prev => {
      const updatedUser = { ...prev.currentUser!, friends: [...(prev.currentUser!.friends || []), friendId] };
      return {
        ...prev,
        currentUser: updatedUser,
        users: prev.users.map(u => u.id === updatedUser.id ? updatedUser : u)
      };
    });
  };

  const handleRemoveFriend = (friendId: string) => {
    if (!state.currentUser) return;
    setState(prev => {
      const updatedUser = { ...prev.currentUser!, friends: (prev.currentUser!.friends || []).filter(id => id !== friendId) };
      return {
        ...prev,
        currentUser: updatedUser,
        users: prev.users.map(u => u.id === updatedUser.id ? updatedUser : u)
      };
    });
  };

  const handleUpdateAccount = (updatedData: { name: string, username: string }) => {
    if (!state.currentUser) return;
    setState(prev => {
      const updatedUser = { ...prev.currentUser!, ...updatedData };
      return {
        ...prev,
        currentUser: updatedUser,
        users: prev.users.map(u => u.id === updatedUser.id ? updatedUser : u)
      };
    });
  };

  const handleSendMessage = (text: string) => {
    if (!state.currentUser || !selectedFriendId) {
      alert("Please sign in to message users!");
      navigateTo(View.LOGIN);
      return;
    }

    const chatId = getChatId(state.currentUser.id, selectedFriendId);
    const newMessage: Message = {
      id: `m-${Date.now()}`,
      senderId: state.currentUser.id,
      text,
      timestamp: Date.now()
    };

    setState(prev => ({
      ...prev,
      messages: {
        ...prev.messages,
        [chatId]: [...(prev.messages[chatId] || []), newMessage]
      }
    }));
  };

  const handleLogout = () => {
    setState(prev => ({ ...prev, currentUser: null }));
    setActiveView(View.FEED);
    setHistory([]);
  };

  const filteredPolls = feedTab === 'explore' 
    ? state.polls 
    : state.polls.filter(p => state.currentUser?.friends?.includes(p.creatorId) || p.creatorId === state.currentUser?.id);

  const renderContent = () => {
    switch (activeView) {
      case View.LOGIN:
        return (
          <div className="flex flex-col items-center justify-center min-h-screen px-6 py-12 text-center bg-white overflow-y-auto">
            <button onClick={() => navigateTo(View.FEED)} className="absolute top-6 left-6 p-3 bg-gray-50 rounded-2xl text-gray-400">
               <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
            <div className="relative mb-8 mt-12 flex items-center justify-center h-32 w-32">
               <div className="relative transform rotate-[-5deg]">
                 <span className="text-7xl font-black text-black absolute top-0 left-0 -translate-x-4 -translate-y-4 italic fs-logo-shadow">F</span>
                 <span className="text-7xl font-black text-cyan-400 absolute top-0 left-0 -translate-x-[1.1rem] -translate-y-[1.1rem] italic brand-glow opacity-80">F</span>
                 
                 <span className="text-8xl font-black text-black absolute top-2 left-2 translate-x-1 translate-y-1 fs-logo-shadow">S</span>
                 <span className="text-8xl font-black text-white absolute top-2 left-2">S</span>
                 <span className="text-8xl font-black text-cyan-400 absolute top-2 left-2 -translate-x-[0.15rem] -translate-y-[0.15rem] brand-glow opacity-60">S</span>
               </div>
            </div>
            <h1 className="text-5xl font-black text-gray-900 mb-2 tracking-tighter brand-glow">FLOWSTAY</h1>
            <p className="text-gray-400 mb-10 max-w-xs font-medium text-sm">Join the stream of choices and connections.</p>
            
            <div className="w-full max-w-sm space-y-4 mb-10">
               {isCreating ? (
                 <div className="bg-gray-50 p-6 rounded-[2rem] border-2 border-cyan-500 shadow-xl shadow-cyan-100 animate-in fade-in zoom-in duration-300">
                    <h3 className="text-sm font-black text-cyan-600 uppercase tracking-widest mb-4">Create Your Profile</h3>
                    <input 
                      type="text" 
                      placeholder="Enter Your Name"
                      value={customName}
                      onChange={(e) => setCustomName(e.target.value)}
                      className="w-full bg-white border border-gray-200 px-5 py-4 rounded-2xl mb-4 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 font-bold"
                    />
                    <div className="flex gap-2">
                       <button 
                        onClick={() => createGuestAccount(customName)}
                        className="flex-1 bg-cyan-500 text-white py-4 rounded-xl font-black text-[10px] uppercase tracking-widest shadow-lg active:scale-95 transition-all"
                       >
                         Start Flowing
                       </button>
                       <button 
                        onClick={() => setIsCreating(false)}
                        className="px-4 py-4 rounded-xl font-black text-[10px] uppercase tracking-widest text-gray-400 bg-white border border-gray-100"
                       >
                         Cancel
                       </button>
                    </div>
                 </div>
               ) : (
                 <div className="grid grid-cols-2 gap-3">
                    <button 
                      onClick={() => createGuestAccount()}
                      className="flex flex-col items-center justify-center p-6 bg-cyan-500 text-white rounded-[2rem] shadow-xl shadow-cyan-100 hover:scale-105 active:scale-95 transition-all group"
                    >
                      <div className="bg-white/20 p-3 rounded-2xl mb-3 group-hover:rotate-12 transition-transform">
                        <Icons.User />
                      </div>
                      <span className="font-black text-[10px] uppercase tracking-widest">Guest Entry</span>
                    </button>
                    <button 
                      onClick={() => setIsCreating(true)}
                      className="flex flex-col items-center justify-center p-6 bg-white border-2 border-gray-100 text-gray-900 rounded-[2rem] hover:border-cyan-500 hover:text-cyan-600 transition-all group"
                    >
                      <div className="bg-gray-50 p-3 rounded-2xl mb-3 group-hover:rotate-12 transition-transform">
                        <Icons.Plus />
                      </div>
                      <span className="font-black text-[10px] uppercase tracking-widest">New Profile</span>
                    </button>
                 </div>
               )}

              <div className="pt-6 border-t border-gray-100">
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.3em] mb-4">Or use a mock account</p>
                <div className="flex justify-center gap-3 overflow-x-auto pb-2 scrollbar-hide">
                  {state.users.slice(0, 3).map(user => (
                    <button
                      key={user.id}
                      onClick={() => handleLogin(user.id)}
                      className="flex-shrink-0 flex flex-col items-center group"
                    >
                      <img src={user.avatar} className="w-12 h-12 rounded-2xl border-2 border-white shadow-sm group-hover:scale-110 group-hover:border-cyan-500 transition-all mb-1" />
                      <span className="text-[8px] font-black text-gray-400 uppercase tracking-tighter truncate w-12 text-center">{user.name.split(' ')[0]}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="w-full max-w-sm p-6 bg-gray-50 rounded-[2rem] border border-gray-100 text-left mb-8">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-2 h-2 bg-cyan-500 rounded-full"></div>
                <span className="text-[10px] font-black text-cyan-600 uppercase tracking-widest">Notice & Terms</span>
              </div>
              <p className="text-[11px] text-gray-500 font-medium leading-relaxed">
                Welcome to FlowStay. If you find your photo here and wish to have it removed, please submit a complaint in settings. We resolve all valid requests within 3 days.
              </p>
            </div>
          </div>
        );

      case View.FEED:
        return (
          <div className="px-5 py-8 max-w-2xl mx-auto pb-24">
            <header className="flex flex-col mb-8">
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-black rounded-xl flex items-center justify-center text-white font-black italic shadow-lg shadow-cyan-100 border border-cyan-400/20">FS</div>
                  <h1 className="text-3xl font-black text-gray-900 tracking-tight">FlowStay</h1>
                </div>
                <div 
                  onClick={() => !state.currentUser ? navigateTo(View.LOGIN) : navigateTo(View.PROFILE)}
                  className="flex items-center gap-3 cursor-pointer"
                >
                  {state.currentUser ? (
                    <img src={state.currentUser.avatar} className="w-10 h-10 rounded-2xl border-2 border-white shadow-sm" />
                  ) : (
                    <button className="text-[10px] font-black text-cyan-600 bg-cyan-50 px-4 py-2 rounded-xl uppercase tracking-widest">Sign In</button>
                  )}
                </div>
              </div>
              
              {!state.currentUser && (
                <div className="mb-8 p-6 bg-cyan-600 rounded-[2rem] text-white shadow-xl shadow-cyan-100 flex items-center justify-between">
                  <div>
                    <h3 className="font-black text-lg leading-tight">Visitor Mode</h3>
                    <p className="text-[10px] opacity-80 uppercase tracking-widest font-black">Login to vote and follow friends</p>
                  </div>
                  <button onClick={() => navigateTo(View.LOGIN)} className="bg-white text-cyan-600 px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg">Join Flow</button>
                </div>
              )}

              <div className="flex gap-4 border-b border-gray-100">
                <button 
                  onClick={() => setFeedTab('explore')}
                  className={`pb-3 text-sm font-black uppercase tracking-widest transition-all relative ${feedTab === 'explore' ? 'text-cyan-600' : 'text-gray-400'}`}
                >
                  Explore
                  {feedTab === 'explore' && <div className="absolute bottom-0 left-0 w-full h-1 bg-cyan-500 rounded-full"></div>}
                </button>
                <button 
                  onClick={() => {
                    if (!state.currentUser) {
                      alert("Please sign in to see updates from people you follow!");
                      navigateTo(View.LOGIN);
                    } else {
                      setFeedTab('friends');
                    }
                  }}
                  className={`pb-3 text-sm font-black uppercase tracking-widest transition-all relative ${feedTab === 'friends' ? 'text-cyan-600' : 'text-gray-400'}`}
                >
                  Following
                  {feedTab === 'friends' && <div className="absolute bottom-0 left-0 w-full h-1 bg-cyan-500 rounded-full"></div>}
                </button>
              </div>
            </header>

            <div className="space-y-4">
              {filteredPolls.length === 0 ? (
                <div className="text-center py-20 bg-white rounded-[2.5rem] border border-dashed border-gray-200">
                  <p className="text-gray-400 font-bold uppercase tracking-widest">No flows found here.</p>
                </div>
              ) : (
                filteredPolls.map(poll => (
                  <PollCard
                    key={poll.id}
                    poll={poll}
                    creator={state.users.find(u => u.id === poll.creatorId)}
                    onVote={handleVote}
                    currentUserId={state.currentUser?.id || null}
                    onViewProfile={(uid) => { setSelectedFriendId(uid); navigateTo(View.FRIEND_PROFILE); }}
                    isFriend={state.currentUser?.friends?.includes(poll.creatorId)}
                  />
                ))
              )}
            </div>
          </div>
        );

      case View.CREATE:
        if (!state.currentUser) return <div className="p-12 text-center h-[80vh] flex flex-col justify-center"><h2 className="text-2xl font-black mb-4">Post a VS</h2><p className="text-gray-400 mb-8">Login to create your own visual polls.</p><button onClick={() => navigateTo(View.LOGIN)} className="bg-cyan-500 text-white px-8 py-4 rounded-2xl font-black uppercase tracking-widest">Sign In to Create</button></div>;
        return <CreatePoll onCreated={handleCreatePoll} onCancel={() => { setActiveView(View.FEED); setHistory([]); }} />;

      case View.FRIENDS:
        if (!state.currentUser) return <div className="p-12 text-center h-[80vh] flex flex-col justify-center"><h2 className="text-2xl font-black mb-4">Social Hub</h2><p className="text-gray-400 mb-8">Login to discover and follow other creators.</p><button onClick={() => navigateTo(View.LOGIN)} className="bg-cyan-500 text-white px-8 py-4 rounded-2xl font-black uppercase tracking-widest">Sign In to Connect</button></div>;
        return <FriendsList 
          users={state.users} 
          currentUser={state.currentUser} 
          onAddFriend={handleAddFriend} 
          onRemoveFriend={handleRemoveFriend} 
          onViewProfile={(uid) => { setSelectedFriendId(uid); navigateTo(View.FRIEND_PROFILE); }}
          onOpenChat={(uid) => { setSelectedFriendId(uid); navigateTo(View.CHAT); }}
        />;

      case View.PROFILE:
        if (!state.currentUser) {
           return (
             <div className="flex flex-col items-center justify-center min-h-[80vh] px-8 text-center">
                <div className="w-20 h-20 bg-gray-100 rounded-[2rem] flex items-center justify-center text-gray-300 mb-6"><Icons.User /></div>
                <h2 className="text-2xl font-black text-gray-900 mb-2">Not Logged In</h2>
                <p className="text-gray-400 mb-8 font-medium">Create a profile to see your statistics and manage your flows.</p>
                <button onClick={() => navigateTo(View.LOGIN)} className="w-full bg-cyan-500 text-white py-4 rounded-2xl font-black uppercase tracking-widest shadow-lg shadow-cyan-100">Get Started</button>
             </div>
           );
        }
        return (
          <div className="p-6 pb-24 relative">
             <div className="absolute top-8 right-6">
                <button 
                  onClick={() => navigateTo(View.SETTINGS)}
                  className="p-4 bg-white rounded-[1.5rem] border border-gray-100 shadow-sm text-gray-400 hover:text-cyan-500 transition-colors"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                </button>
             </div>

             <div className="flex flex-col items-center text-center mt-8">
                <div className="relative mb-6">
                  <img src={state.currentUser?.avatar} className="w-40 h-40 rounded-[3.5rem] border-8 border-white shadow-2xl object-cover" />
                </div>
                <h2 className="text-4xl font-black text-gray-900 tracking-tight">{state.currentUser?.name}</h2>
                <p className="text-cyan-500 font-black text-sm uppercase tracking-[0.2em] mb-10">@{state.currentUser?.username}</p>
                
                <div className="grid grid-cols-2 gap-6 w-full mb-12">
                  <div className="bg-white p-8 rounded-[2.5rem] border border-gray-50 shadow-sm">
                    <span className="text-4xl font-black text-cyan-500 block mb-1">{state.currentUser?.friends?.length || 0}</span>
                    <span className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Following</span>
                  </div>
                  <div className="bg-white p-8 rounded-[2.5rem] border border-gray-50 shadow-sm">
                    <span className="text-4xl font-black text-cyan-500 block mb-1">
                      {state.polls.filter(p => p.creatorId === state.currentUser?.id).length}
                    </span>
                    <span className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Flows</span>
                  </div>
                </div>

                <div className="w-full text-left">
                  <h3 className="text-xl font-black text-gray-900 mb-6 px-2">Flow Gallery</h3>
                  <div className="grid grid-cols-2 gap-4">
                    {state.polls.filter(p => p.creatorId === state.currentUser?.id).map(poll => (
                       <div key={poll.id} className="relative aspect-square rounded-[2rem] overflow-hidden group shadow-sm hover:shadow-xl transition-all cursor-pointer">
                          <img src={poll.options[0].imageUrl} className="w-full h-full object-cover" />
                       </div>
                    ))}
                  </div>
                </div>
             </div>
          </div>
        );

      case View.FRIEND_PROFILE:
        const friend = state.users.find(u => u.id === selectedFriendId);
        if (!friend) return null;
        return (
          <FriendProfile 
            user={friend}
            polls={state.polls.filter(p => p.creatorId === friend.id)}
            isFriend={state.currentUser?.friends?.includes(friend.id) || false}
            onMessage={() => {
              if (!state.currentUser) {
                alert("Please sign in to message users!");
                navigateTo(View.LOGIN);
              } else {
                navigateTo(View.CHAT);
              }
            }}
            onFollow={() => handleAddFriend(friend.id)}
            onUnfollow={() => handleRemoveFriend(friend.id)}
            onBack={goBack}
          />
        );

      case View.CHAT:
        const chatFriend = state.users.find(u => u.id === selectedFriendId);
        if (!chatFriend || !state.currentUser) return null;
        const chatId = getChatId(state.currentUser.id, chatFriend.id);
        return (
          <ChatView 
            currentUser={state.currentUser}
            friend={chatFriend}
            messages={state.messages[chatId] || []}
            onSendMessage={handleSendMessage}
            onBack={goBack}
          />
        );

      case View.SETTINGS:
        if (!state.currentUser) return null;
        return (
          <SettingsView 
            user={state.currentUser}
            onBack={goBack}
            onLogout={handleLogout}
            onUpdateAccount={handleUpdateAccount}
            canInstall={!!installPrompt}
            onInstallApp={handleInstallApp}
          />
        );
      
      default:
        return null;
    }
  };

  const isNavView = activeView === View.FEED || activeView === View.CREATE || activeView === View.FRIENDS || activeView === View.PROFILE;
  const showNav = isNavView && activeView !== View.LOGIN;

  return (
    <div className="min-h-screen bg-[#F9FAFB] max-w-screen-md mx-auto relative shadow-2xl overflow-x-hidden border-x border-gray-100">
      <main className="min-h-screen">
        {renderContent()}
      </main>

      {showNav && (
        <nav className="fixed bottom-6 left-1/2 -translate-x-1/2 w-[90%] max-w-screen-md bg-white/70 backdrop-blur-2xl border border-white/50 flex justify-around items-center h-20 px-4 z-50 rounded-[2.5rem] shadow-2xl shadow-cyan-100">
          <NavButton icon={<Icons.Home />} active={activeView === View.FEED} onClick={() => { setActiveView(View.FEED); setHistory([]); }} label="Explore" />
          <NavButton icon={<Icons.Plus />} active={activeView === View.CREATE} onClick={() => { setActiveView(View.CREATE); setHistory([]); }} label="Create" isPrimary />
          <NavButton icon={<Icons.Users />} active={activeView === View.FRIENDS} onClick={() => { setActiveView(View.FRIENDS); setHistory([]); }} label="Flow" />
          <NavButton icon={<Icons.User />} active={activeView === View.PROFILE} onClick={() => { setActiveView(View.PROFILE); setHistory([]); }} label="Me" />
        </nav>
      )}
    </div>
  );
};

interface NavButtonProps {
  icon: React.ReactNode;
  active: boolean;
  onClick: () => void;
  label: string;
  isPrimary?: boolean;
}

const NavButton: React.FC<NavButtonProps> = ({ icon, active, onClick, label, isPrimary }) => (
  <button
    onClick={onClick}
    className={`flex flex-col items-center justify-center transition-all relative group ${
      isPrimary 
        ? 'bg-cyan-500 text-white w-16 h-16 -mt-12 rounded-[2rem] shadow-2xl shadow-cyan-300 active:scale-90 border-4 border-white transform transition-transform hover:-translate-y-1' 
        : active ? 'text-cyan-600 scale-110' : 'text-gray-400 hover:text-gray-600'
    }`}
  >
    <div className="transition-transform group-hover:scale-110">{icon}</div>
    {!isPrimary && <span className={`text-[9px] font-black mt-1 uppercase tracking-widest transition-opacity duration-300 ${active ? 'opacity-100' : 'opacity-40'}`}>{label}</span>}
  </button>
);

export default App;
