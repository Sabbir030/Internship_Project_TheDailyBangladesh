import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { User, Category, NewsPost, Comment, PostStatus, Notification, Message, ActivityLog, SiteSettings } from './types';
import { fetchBootstrap, syncSnapshot, type BootstrapPayload } from './api';

let idCounter = Date.now();
export const generateId = () => String(idCounter++);

const seedUsers: User[] = [
  { id: 'u1', username: 'admin', password: 'admin123', role: 'admin', name: 'রহিম উদ্দিন', email: 'admin@thedailybangladesh.com', phone: '+৮৮০১৭১১১২৩৪৫৬', blood_group: 'O+', birthday: '1980-05-15', image: '', bio: 'প্রধান সম্পাদক ও প্রতিষ্ঠাতা', status: 'active', joined_at: '2020-01-01T00:00:00Z' },
  { id: 'u2', username: 'editor', password: 'editor123', role: 'editor', name: 'করিম সাহেব', email: 'editor@thedailybangladesh.com', phone: '+৮৮০১৮১১২৩৪৫৬৭', blood_group: 'A+', birthday: '1985-08-22', image: '', bio: 'বিভাগীয় সম্পাদক', status: 'active', joined_at: '2021-03-15T00:00:00Z' },
  { id: 'u3', username: 'reporter', password: 'reporter123', role: 'reporter', name: 'সুমন আহমেদ', email: 'reporter@thedailybangladesh.com', phone: '+৮৮০১৯১২৩৪৫৬৭৮', blood_group: 'B+', birthday: '1990-03-10', image: '', bio: 'মাঠ পর্যায়ের প্রতিবেদক', status: 'active', joined_at: '2022-06-20T00:00:00Z' },
];

const seedCategories: Category[] = [
  { id: 'c1', category_name: 'জাতীয়', description: 'দেশের গুরুত্বপূর্ণ সংবাদ', color: '#dc2626' },
  { id: 'c2', category_name: 'আন্তর্জাতিক', description: 'বিশ্ব সংবাদ', color: '#2563eb' },
  { id: 'c3', category_name: 'খেলাধুলা', description: 'ক্রীড়া সংবাদ', color: '#16a34a' },
  { id: 'c4', category_name: 'বিনোদন', description: 'বিনোদন জগতের খবর', color: '#9333ea' },
  { id: 'c5', category_name: 'প্রযুক্তি', description: 'প্রযুক্তি ও বিজ্ঞান', color: '#0891b2' },
  { id: 'c6', category_name: 'অর্থনীতি', description: 'ব্যবসা ও অর্থনীতি', color: '#ca8a04' },
];

const seedPosts: NewsPost[] = [
  {
    id: 'p1', title: 'দেশে নতুন ডিজিটাল নিরাপত্তা আইন পাস হলো',
    content: 'জাতীয় সংসদে আজ এক ঐতিহাসিক অধিবেশনে নতুন ডিজিটাল নিরাপত্তা আইন পাস করা হয়েছে। এই আইনের মাধ্যমে সাইবার অপরাধ মোকাবেলায় আরও কঠোর ব্যবস্থা নেওয়া হবে।\n\nআইনমন্ত্রী বলেন, "এই আইনটি আমাদের ডিজিটাল যুগের চ্যালেঞ্জ মোকাবেলায় একটি গুরুত্বপূর্ণ পদক্ষেপ।"',
    image: '', author_id: 'u3', editor_id: 'u2', status: 'published', is_breaking: true, is_featured: true, category_id: 'c1', tags: ['আইন', 'ডিজিটাল', 'সংসদ'], views: 1245, created_at: '2025-01-15T10:30:00Z', published_at: '2025-01-15T12:00:00Z'
  },
  {
    id: 'p2', title: 'বাংলাদেশ ক্রিকেট দলের ঐতিহাসিক জয়',
    content: 'ঢাকায় অনুষ্ঠিত টেস্ট ম্যাচে বাংলাদেশ ক্রিকেট দল অস্ট্রেলিয়ার বিপক্ষে ঐতিহাসিক জয় পেয়েছে। মুশফিকুর রহিমের অসাধারণ সেঞ্চুরির নেতৃত্বে দলটি ২৫০ রানের লক্ষ্য তাড়া করে জিতেছে।',
    image: '', author_id: 'u3', editor_id: 'u2', status: 'published', is_breaking: false, category_id: 'c3', tags: ['ক্রিকেট', 'টেস্ট', 'মুশফিক'], views: 3421, created_at: '2025-01-14T15:00:00Z', published_at: '2025-01-14T16:30:00Z'
  },
  {
    id: 'p3', title: 'জলবায়ু পরিবর্তন মোকাবেলায় বাংলাদেশের নতুন উদ্যোগ',
    content: 'সরকার জলবায়ু পরিবর্তন মোকাবেলায় একটি ব্যাপক কর্মপরিকল্পনা ঘোষণা করেছে। এই পরিকল্পনায় ২০৩০ সালের মধ্যে নবায়নযোগ্য শক্তির ব্যবহার ৩০ শতাংশে উন্নীত করার লক্ষ্য রাখা হয়েছে।',
    image: '', author_id: 'u3', editor_id: null, status: 'draft', is_breaking: false, category_id: 'c1', tags: ['জলবায়ু', 'পরিবেশ'], views: 0, created_at: '2025-01-16T09:00:00Z', published_at: null
  },
  {
    id: 'p4', title: 'ঢাকায় আন্তর্জাতিক চলচ্চিত্র উৎসব শুরু',
    content: 'ঢাকা আন্তর্জাতিক চলচ্চিত্র উৎসব আজ রাজধানীর বঙ্গবন্ধু আন্তর্জাতিক সম্মেলন কেন্দ্রে উদ্বোধন হয়েছে। ২০টিরও বেশি দেশের চলচ্চিত্র এই উৎসবে প্রদর্শিত হবে।',
    image: '', author_id: 'u3', editor_id: null, status: 'pending', is_breaking: false, category_id: 'c4', tags: ['চলচ্চিত্র', 'উৎসব'], views: 0, created_at: '2025-01-16T11:00:00Z', published_at: null
  },
  {
    id: 'p5', title: 'বাংলাদেশে স্টার্টআপ ইকোসিস্টেমের দ্রুত বিকাশ',
    content: 'বাংলাদেশের স্টার্টআপ ইকোসিস্টেম দ্রুত বিকশিত হচ্ছে। গত বছরে ৫০০টিরও বেশি নতুন স্টার্টআপ প্রতিষ্ঠিত হয়েছে এবং মোট বিনিয়োগ ১ বিলিয়ন ডলার ছাড়িয়েছে।',
    image: '', author_id: 'u3', editor_id: 'u2', status: 'published', is_breaking: false, category_id: 'c5', tags: ['স্টার্টআপ', 'প্রযুক্তি'], views: 892, created_at: '2025-01-13T08:00:00Z', published_at: '2025-01-13T10:00:00Z'
  },
  {
    id: 'p6', title: 'পদ্মা সেতুতে দৈনিক ৪০ হাজার যানবাহন চলাচল',
    content: 'পদ্মা বহুমুখী সেতুতে দৈনিক যানবাহন চলাচল ৪০ হাজার ছাড়িয়েছে। এটি সেতুর যাত্রা শুরুর পর থেকে সর্বোচ্চ সংখ্যা।',
    image: '', author_id: 'u3', editor_id: 'u2', status: 'published', is_breaking: false, category_id: 'c1', tags: ['পদ্মা সেতু', 'যানবাহন'], views: 2103, created_at: '2025-01-12T14:00:00Z', published_at: '2025-01-12T15:30:00Z'
  },
];

const seedComments: Comment[] = [
  { id: 'cm1', post_id: 'p1', author_name: 'আবদুল্লাহ', content: 'অত্যন্ত গুরুত্বপূর্ণ আইন।', created_at: '2025-01-15T13:00:00Z', approved: true },
  { id: 'cm2', post_id: 'p1', author_name: 'ফারহানা', content: 'দারুণ খবর!', created_at: '2025-01-15T14:00:00Z', approved: true },
  { id: 'cm3', post_id: 'p2', author_name: 'রাকিব', content: 'মুশফিক ভাইয়ের সেঞ্চুরি অসাধারণ ছিল!', created_at: '2025-01-14T17:00:00Z', approved: true },
];

const seedNotifications: Notification[] = [
  { id: 'n1', user_id: 'u3', type: 'post_published', title: 'সংবাদ প্রকাশিত হয়েছে', message: 'আপনার সংবাদ "দেশে নতুন ডিজিটাল নিরাপত্তা আইন" প্রকাশিত হয়েছে', link: '/article/p1', read: false, created_at: '2025-01-15T12:00:00Z' },
  { id: 'n2', user_id: 'u2', type: 'new_post', title: 'নতুন সংবাদ জমা', message: 'সুমন আহমেদ একটি নতুন সংবাদ জমা দিয়েছেন', link: '/dashboard/editor/posts', read: false, created_at: '2025-01-16T09:00:00Z' },
  { id: 'n3', user_id: 'u1', type: 'system', title: 'সিস্টেম আপডেট', message: 'নতুন ফিচার যোগ করা হয়েছে', read: true, created_at: '2025-01-10T08:00:00Z' },
];

const seedMessages: Message[] = [
  { id: 'm1', from_user_id: 'u1', to_user_id: 'u2', subject: 'আজকের সম্পাদকীয় বৈঠক', content: 'আজ বিকাল ৪টায় অফিসে বৈঠক হবে। দয়া করে উপস্থিত থাকুন।', read: false, created_at: '2025-01-16T08:00:00Z' },
  { id: 'm2', from_user_id: 'u2', to_user_id: 'u3', subject: 'সংবাদ পর্যালোচনা', content: 'আপনার সর্বশেষ সংবাদটি ভালো হয়েছে। কিছু ছোট পরিবর্তন প্রয়োজন।', read: false, created_at: '2025-01-16T10:00:00Z' },
];

const seedActivityLogs: ActivityLog[] = [
  { id: 'a1', user_id: 'u2', action: 'post_published', details: 'প্রকাশ করেছেন: দেশে নতুন ডিজিটাল নিরাপত্তা আইন', created_at: '2025-01-15T12:00:00Z' },
  { id: 'a2', user_id: 'u3', action: 'post_created', details: 'নতুন সংবাদ তৈরি: জলবায়ু পরিবর্তন', created_at: '2025-01-16T09:00:00Z' },
  { id: 'a3', user_id: 'u1', action: 'user_created', details: 'নতুন ব্যবহারকারী যোগ করেছেন', created_at: '2025-01-15T08:00:00Z' },
];

const defaultSettings: SiteSettings = {
  site_name: 'TheDailyBangladesh',
  site_tagline: 'বাংলাদেশের বিশ্বস্ত অনলাইন সংবাদপত্র',
  contact_email: 'info@thedailybangladesh.com',
  contact_phone: '+৮৮০-২-৫৫১৬৭৮৯০',
  address: 'ঢাকা, বাংলাদেশ',
  facebook: 'https://facebook.com/thedailybangladesh',
  twitter: 'https://twitter.com/thedailybd',
  youtube: 'https://youtube.com/@thedailybangladesh',
  comments_require_approval: false,
  allow_public_comments: true,
  maintenance_mode: false,
};

interface StoreContextType {
  currentUser: User | null;
  users: User[];
  categories: Category[];
  posts: NewsPost[];
  comments: Comment[];
  notifications: Notification[];
  messages: Message[];
  activityLogs: ActivityLog[];
  settings: SiteSettings;
  login: (username: string, password: string) => boolean;
  logout: () => void;
  addPost: (post: Omit<NewsPost, 'id' | 'created_at' | 'published_at'>) => string;
  updatePostStatus: (postId: string, status: PostStatus, editorId: string, note?: string) => void;
  updatePost: (postId: string, updates: Partial<NewsPost>) => void;
  deletePost: (postId: string) => void;
  incrementPostViews: (postId: string) => void;
  addComment: (comment: Omit<Comment, 'id' | 'created_at'>) => void;
  deleteComment: (commentId: string) => void;
  approveComment: (commentId: string) => void;
  addUser: (user: Omit<User, 'id'>) => void;
  deleteUser: (userId: string) => void;
  updateUser: (userId: string, updates: Partial<User>) => void;
  toggleUserStatus: (userId: string) => void;
  addCategory: (category: Omit<Category, 'id'>) => void;
  updateCategory: (categoryId: string, updates: Partial<Category>) => void;
  deleteCategory: (categoryId: string) => void;
  toggleBreaking: (postId: string) => void;
  toggleFeatured: (postId: string) => void;
  addNotification: (notification: Omit<Notification, 'id' | 'created_at'>) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: (userId: string) => void;
  deleteNotification: (id: string) => void;
  sendMessage: (msg: Omit<Message, 'id' | 'created_at' | 'read'>) => void;
  markMessageRead: (id: string) => void;
  deleteMessage: (id: string) => void;
  addActivityLog: (log: Omit<ActivityLog, 'id' | 'created_at'>) => void;
  updateSettings: (updates: Partial<SiteSettings>) => void;
  changePassword: (userId: string, newPassword: string) => void;
}

const StoreContext = createContext<StoreContextType | null>(null);

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : fallback;
  } catch {
    return fallback;
  }
}

function saveToStorage<T>(key: string, data: T) {
  localStorage.setItem(key, JSON.stringify(data));
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(() => loadFromStorage('tdb_currentUser', null));
  const [users, setUsers] = useState<User[]>(() => loadFromStorage('tdb_users', seedUsers));
  const [categories, setCategories] = useState<Category[]>(() => loadFromStorage('tdb_categories', seedCategories));
  const [posts, setPosts] = useState<NewsPost[]>(() => loadFromStorage('tdb_posts', seedPosts));
  const [comments, setComments] = useState<Comment[]>(() => loadFromStorage('tdb_comments', seedComments));
  const [notifications, setNotifications] = useState<Notification[]>(() => loadFromStorage('tdb_notifications', seedNotifications));
  const [messages, setMessages] = useState<Message[]>(() => loadFromStorage('tdb_messages', seedMessages));
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>(() => loadFromStorage('tdb_activityLogs', seedActivityLogs));
  const [settings, setSettings] = useState<SiteSettings>(() => loadFromStorage('tdb_settings', defaultSettings));
  const [isHydrated, setIsHydrated] = useState(false);
  const [apiConnected, setApiConnected] = useState(false);

  useEffect(() => {
    let isCancelled = false;

    const hydrateFromApi = async () => {
      try {
        const payload = await fetchBootstrap();
        if (!payload || isCancelled) return;

        setUsers(payload.users);
        setCategories(payload.categories);
        setPosts(payload.posts);
        setComments(payload.comments);
        setNotifications(payload.notifications);
        setMessages(payload.messages);
        setActivityLogs(payload.activityLogs);
        setSettings(payload.settings);
        setApiConnected(true);

        const savedUser = loadFromStorage<User | null>('tdb_currentUser', null);
        if (savedUser) {
          const freshUser = payload.users.find(u => u.id === savedUser.id);
          setCurrentUser(freshUser ?? null);
        }
      } catch {
        setApiConnected(false);
      } finally {
        if (!isCancelled) setIsHydrated(true);
      }
    };

    hydrateFromApi();
    return () => {
      isCancelled = true;
    };
  }, []);

  useEffect(() => { if (isHydrated) saveToStorage('tdb_currentUser', currentUser); }, [isHydrated, currentUser]);
  useEffect(() => { if (isHydrated) saveToStorage('tdb_users', users); }, [isHydrated, users]);
  useEffect(() => { if (isHydrated) saveToStorage('tdb_categories', categories); }, [isHydrated, categories]);
  useEffect(() => { if (isHydrated) saveToStorage('tdb_posts', posts); }, [isHydrated, posts]);
  useEffect(() => { if (isHydrated) saveToStorage('tdb_comments', comments); }, [isHydrated, comments]);
  useEffect(() => { if (isHydrated) saveToStorage('tdb_notifications', notifications); }, [isHydrated, notifications]);
  useEffect(() => { if (isHydrated) saveToStorage('tdb_messages', messages); }, [isHydrated, messages]);
  useEffect(() => { if (isHydrated) saveToStorage('tdb_activityLogs', activityLogs); }, [isHydrated, activityLogs]);
  useEffect(() => { if (isHydrated) saveToStorage('tdb_settings', settings); }, [isHydrated, settings]);

  useEffect(() => {
    if (!isHydrated || !apiConnected) return;
    const timer = window.setTimeout(() => {
      const snapshot: BootstrapPayload = {
        users,
        categories,
        posts,
        comments,
        notifications,
        messages,
        activityLogs,
        settings,
      };
      syncSnapshot(snapshot).catch(() => undefined);
    }, 300);

    return () => window.clearTimeout(timer);
  }, [isHydrated, apiConnected, users, categories, posts, comments, notifications, messages, activityLogs, settings]);

  const addActivityLog = useCallback((log: Omit<ActivityLog, 'id' | 'created_at'>) => {
    setActivityLogs(prev => [{ ...log, id: generateId(), created_at: new Date().toISOString() }, ...prev].slice(0, 200));
  }, []);

  const addNotification = useCallback((notification: Omit<Notification, 'id' | 'created_at'>) => {
    setNotifications(prev => [{ ...notification, id: generateId(), created_at: new Date().toISOString() }, ...prev]);
  }, []);

  const login = useCallback((username: string, password: string): boolean => {
    const user = users.find(u => u.username === username && u.password === password);
    if (user) {
      if (user.status === 'suspended') return false;
      setCurrentUser(user);
      return true;
    }
    return false;
  }, [users]);

  const logout = useCallback(() => setCurrentUser(null), []);

  const addPost = useCallback((post: Omit<NewsPost, 'id' | 'created_at' | 'published_at'>): string => {
    const id = generateId();
    const newPost: NewsPost = { ...post, id, views: 0, created_at: new Date().toISOString(), published_at: null };
    setPosts(prev => [newPost, ...prev]);
    // Notify all editors
    users.filter(u => u.role === 'editor' || u.role === 'admin').forEach(editor => {
      const author = users.find(u => u.id === post.author_id);
      addNotification({
        user_id: editor.id, type: 'new_post',
        title: 'নতুন সংবাদ জমা পড়েছে',
        message: `${author?.name || 'অজানা'} একটি নতুন সংবাদ জমা দিয়েছেন: "${post.title}"`,
        link: '/dashboard/editor/posts', read: false,
      });
    });
    addActivityLog({ user_id: post.author_id, action: 'post_created', details: `নতুন সংবাদ: ${post.title}` });
    return id;
  }, [users, addNotification, addActivityLog]);

  const updatePostStatus = useCallback((postId: string, status: PostStatus, editorId: string, note?: string) => {
    setPosts(prev => prev.map(p => {
      if (p.id !== postId) return p;
      const updated: NewsPost = {
        ...p, status, editor_id: editorId,
        published_at: status === 'published' ? new Date().toISOString() : p.published_at,
        editor_note: note ?? p.editor_note,
        rejection_reason: status === 'rejected' ? note : p.rejection_reason,
      };
      // Notify the author
      const editor = users.find(u => u.id === editorId);
      const notifType = status === 'published' ? 'post_published' : status === 'rejected' ? 'post_rejected' : 'post_approved';
      const notifTitle = status === 'published' ? 'সংবাদ প্রকাশিত!' : status === 'rejected' ? 'সংবাদ প্রত্যাখ্যাত' : 'স্ট্যাটাস পরিবর্তন';
      const notifMsg = status === 'published'
        ? `${editor?.name || 'এডিটর'} আপনার সংবাদ "${p.title}" প্রকাশ করেছেন`
        : status === 'rejected'
        ? `${editor?.name || 'এডিটর'} আপনার সংবাদ "${p.title}" প্রত্যাখ্যান করেছেন। কারণ: ${note || 'উল্লেখ নেই'}`
        : `আপনার সংবাদ "${p.title}" এর স্ট্যাটাস পরিবর্তন হয়েছে`;
      addNotification({ user_id: p.author_id, type: notifType, title: notifTitle, message: notifMsg, link: status === 'published' ? `/article/${p.id}` : '/dashboard/reporter/posts', read: false });
      return updated;
    }));
    addActivityLog({ user_id: editorId, action: `post_${status}`, details: `স্ট্যাটাস "${status}" করেছেন পোস্ট ID: ${postId}` });
  }, [users, addNotification, addActivityLog]);

  const updatePost = useCallback((postId: string, updates: Partial<NewsPost>) => {
    setPosts(prev => prev.map(p => p.id === postId ? { ...p, ...updates } : p));
  }, []);

  const deletePost = useCallback((postId: string) => {
    setPosts(prev => prev.filter(p => p.id !== postId));
    setComments(prev => prev.filter(c => c.post_id !== postId));
  }, []);

  const incrementPostViews = useCallback((postId: string) => {
    setPosts(prev => prev.map(p => p.id === postId ? { ...p, views: (p.views || 0) + 1 } : p));
  }, []);

  const addComment = useCallback((comment: Omit<Comment, 'id' | 'created_at'>) => {
    setComments(prev => [{ ...comment, id: generateId(), created_at: new Date().toISOString(), approved: !settings.comments_require_approval }, ...prev]);
    // Notify post author
    const post = posts.find(p => p.id === comment.post_id);
    if (post) {
      addNotification({ user_id: post.author_id, type: 'comment', title: 'নতুন মন্তব্য', message: `${comment.author_name} আপনার সংবাদে মন্তব্য করেছেন`, link: `/article/${post.id}`, read: false });
    }
  }, [settings.comments_require_approval, posts, addNotification]);

  const deleteComment = useCallback((commentId: string) => {
    setComments(prev => prev.filter(c => c.id !== commentId));
  }, []);

  const approveComment = useCallback((commentId: string) => {
    setComments(prev => prev.map(c => c.id === commentId ? { ...c, approved: true } : c));
  }, []);

  const addUser = useCallback((user: Omit<User, 'id'>) => {
    setUsers(prev => [...prev, { ...user, id: generateId(), status: user.status || 'active', joined_at: new Date().toISOString() }]);
  }, []);

  const deleteUser = useCallback((userId: string) => {
    setUsers(prev => prev.filter(u => u.id !== userId));
  }, []);

  const updateUser = useCallback((userId: string, updates: Partial<User>) => {
    setUsers(prev => prev.map(u => u.id === userId ? { ...u, ...updates } : u));
    setCurrentUser(prev => prev && prev.id === userId ? { ...prev, ...updates } : prev);
  }, []);

  const toggleUserStatus = useCallback((userId: string) => {
    setUsers(prev => prev.map(u => u.id === userId ? { ...u, status: u.status === 'suspended' ? 'active' : 'suspended' } : u));
  }, []);

  const addCategory = useCallback((category: Omit<Category, 'id'>) => {
    setCategories(prev => [...prev, { ...category, id: generateId() }]);
  }, []);

  const updateCategory = useCallback((categoryId: string, updates: Partial<Category>) => {
    setCategories(prev => prev.map(c => c.id === categoryId ? { ...c, ...updates } : c));
  }, []);

  const deleteCategory = useCallback((categoryId: string) => {
    setCategories(prev => prev.filter(c => c.id !== categoryId));
  }, []);

  const toggleBreaking = useCallback((postId: string) => {
    setPosts(prev => prev.map(p => p.id === postId ? { ...p, is_breaking: !p.is_breaking } : p));
  }, []);

  const toggleFeatured = useCallback((postId: string) => {
    setPosts(prev => prev.map(p => p.id === postId ? { ...p, is_featured: !p.is_featured } : p));
  }, []);

  const markNotificationRead = useCallback((id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  }, []);

  const markAllNotificationsRead = useCallback((userId: string) => {
    setNotifications(prev => prev.map(n => n.user_id === userId ? { ...n, read: true } : n));
  }, []);

  const deleteNotification = useCallback((id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  }, []);

  const sendMessage = useCallback((msg: Omit<Message, 'id' | 'created_at' | 'read'>) => {
    const newMsg: Message = { ...msg, id: generateId(), read: false, created_at: new Date().toISOString() };
    setMessages(prev => [newMsg, ...prev]);
    const fromUser = users.find(u => u.id === msg.from_user_id);
    addNotification({ user_id: msg.to_user_id, type: 'message', title: 'নতুন বার্তা', message: `${fromUser?.name || 'অজানা'}: ${msg.subject}`, link: '/dashboard/messages', read: false });
  }, [users, addNotification]);

  const markMessageRead = useCallback((id: string) => {
    setMessages(prev => prev.map(m => m.id === id ? { ...m, read: true } : m));
  }, []);

  const deleteMessage = useCallback((id: string) => {
    setMessages(prev => prev.filter(m => m.id !== id));
  }, []);

  const updateSettings = useCallback((updates: Partial<SiteSettings>) => {
    setSettings(prev => ({ ...prev, ...updates }));
  }, []);

  const changePassword = useCallback((userId: string, newPassword: string) => {
    setUsers(prev => prev.map(u => u.id === userId ? { ...u, password: newPassword } : u));
  }, []);

  return (
    <StoreContext.Provider value={{
      currentUser, users, categories, posts, comments, notifications, messages, activityLogs, settings,
      login, logout, addPost, updatePostStatus, updatePost, deletePost, incrementPostViews,
      addComment, deleteComment, approveComment,
      addUser, deleteUser, updateUser, toggleUserStatus,
      addCategory, updateCategory, deleteCategory, toggleBreaking, toggleFeatured,
      addNotification, markNotificationRead, markAllNotificationsRead, deleteNotification,
      sendMessage, markMessageRead, deleteMessage, addActivityLog, updateSettings, changePassword,
    }}>
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}
