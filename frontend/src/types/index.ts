export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string | null;
  timestamp: string;
}

export interface Post {
  id: number;
  slug: string;
  title: string;
  summary: string;
  content: string;
  category: string;
  tags: string;
  coverImage?: string | null;
  views: number;
  published: boolean;
  pinned: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PostPayload {
  slug?: string;
  title: string;
  summary?: string;
  content: string;
  category?: string;
  tags?: string;
  coverImage?: string;
  published?: boolean;
  pinned?: boolean;
}

export interface Bookmark {
  id: number;
  title: string;
  url: string;
  description: string;
  icon: string;
  category: string;
  tags: string;
  sortOrder: number;
  clickCount: number;
  pinned: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface BookmarkPayload {
  title: string;
  url: string;
  description?: string;
  icon?: string;
  category: string;
  tags?: string;
  sortOrder?: number;
  pinned?: boolean;
}

export interface SiteOverview {
  siteName: string;
  tagline: string;
  stats: {
    postCount: number;
    bookmarkCount: number;
    totalViews: number;
    toolCount: number;
  };
  recentPosts: Post[];
  featuredBookmarks: Bookmark[];
}
