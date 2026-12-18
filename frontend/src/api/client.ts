import type { ApiResponse, Bookmark, BookmarkPayload, Post, PostPayload, SiteOverview } from '../types';

const BASE = '/api';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const token = localStorage.getItem('pjczz-auth-token');
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(init?.headers as Record<string, string> | undefined),
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers,
  });
  const json: ApiResponse<T> = await res.json();
  if (!res.ok || !json.success) {
    throw new Error(json.message || `请求失败 (${res.status})`);
  }
  return json.data;
}

export const authApi = {
  login: (username: string, password: string) =>
    request<{ token: string; username: string; role: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),
  logout: () => request<void>('/auth/logout', { method: 'POST' }),
  me: () => request<{ authenticated: boolean; username?: string; role?: string }>('/auth/me'),
};

export const siteApi = {
  overview: () => request<SiteOverview>('/site/overview'),
};

export const blogApi = {
  list: (params?: { category?: string; tag?: string; keyword?: string }) => {
    const qs = new URLSearchParams();
    if (params?.category) qs.set('category', params.category);
    if (params?.tag) qs.set('tag', params.tag);
    if (params?.keyword) qs.set('keyword', params.keyword);
    const query = qs.toString() ? `?${qs.toString()}` : '';
    return request<Post[]>(`/posts${query}`);
  },
  detail: (idOrSlug: string, incrementView = true) =>
    request<Post>(`/posts/${encodeURIComponent(idOrSlug)}?view=${incrementView}`),
  create: (payload: PostPayload) =>
    request<Post>('/posts', { method: 'POST', body: JSON.stringify(payload) }),
  update: (id: number, payload: PostPayload) =>
    request<Post>(`/posts/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  remove: (id: number) =>
    request<void>(`/posts/${id}`, { method: 'DELETE' }),
  categories: () => request<string[]>('/posts/categories'),
  tags: () => request<string[]>('/posts/tags'),
};

export const bookmarkApi = {
  list: (params?: { category?: string; keyword?: string }) => {
    const qs = new URLSearchParams();
    if (params?.category) qs.set('category', params.category);
    if (params?.keyword) qs.set('keyword', params.keyword);
    const query = qs.toString() ? `?${qs.toString()}` : '';
    return request<Bookmark[]>(`/bookmarks${query}`);
  },
  create: (payload: BookmarkPayload) =>
    request<Bookmark>('/bookmarks', { method: 'POST', body: JSON.stringify(payload) }),
  update: (id: number, payload: BookmarkPayload) =>
    request<Bookmark>(`/bookmarks/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  remove: (id: number) =>
    request<void>(`/bookmarks/${id}`, { method: 'DELETE' }),
  visit: (id: number) =>
    request<Bookmark>(`/bookmarks/${id}/visit`, { method: 'POST' }),
  categories: () => request<string[]>('/bookmarks/categories'),
};
