export type UserRole = 'admin' | 'editor' | 'reporter';

export interface User {
  id: string;
  username: string;
  password: string;
  role: UserRole;
  name: string;
  email: string;
  phone?: string;
  image?: string;
  blood_group?: string;
  birthday?: string;
  bio?: string;
  status?: 'active' | 'suspended';
  joined_at?: string;
}

export interface Category {
  id: string;
  category_name: string;
  description?: string;
  color?: string;
}

export type PostStatus = 'draft' | 'pending' | 'published' | 'rejected';

export interface NewsPost {
  id: string;
  title: string;
  content: string;
  image: string;
  author_id: string;
  editor_id: string | null;
  status: PostStatus;
  is_breaking: boolean;
  is_featured?: boolean;
  category_id: string;
  tags?: string[];
  views?: number;
  created_at: string;
  published_at: string | null;
  rejection_reason?: string;
  editor_note?: string;
}

export interface Comment {
  id: string;
  post_id: string;
  author_name: string;
  content: string;
  created_at: string;
  approved?: boolean;
}

export interface Notification {
  id: string;
  user_id: string;
  type: 'post_approved' | 'post_rejected' | 'post_published' | 'new_post' | 'comment' | 'system' | 'message';
  title: string;
  message: string;
  link?: string;
  read: boolean;
  created_at: string;
}

export interface Message {
  id: string;
  from_user_id: string;
  to_user_id: string;
  subject: string;
  content: string;
  read: boolean;
  created_at: string;
}

export interface ActivityLog {
  id: string;
  user_id: string;
  action: string;
  details: string;
  created_at: string;
}

export interface SiteSettings {
  site_name: string;
  site_tagline: string;
  contact_email: string;
  contact_phone: string;
  address: string;
  facebook?: string;
  twitter?: string;
  youtube?: string;
  comments_require_approval: boolean;
  allow_public_comments: boolean;
  maintenance_mode: boolean;
}
