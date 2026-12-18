import { BookOpen, Compass, Home, Wrench, type LucideIcon } from 'lucide-react';

export interface SiteModule {
  id: string;
  name: string;
  path: string;
  description: string;
  icon: LucideIcon;
  enabled: boolean;
}

/**
 * 中心化模块注册表：后续新增模块（如相册、项目集、健身记录等）只需在此注册并添加路由即可。
 */
export const SITE_MODULES: SiteModule[] = [
  {
    id: 'home',
    name: '首页',
    path: '/',
    description: '个人空间总览与快捷入口',
    icon: Home,
    enabled: true,
  },
  {
    id: 'blog',
    name: '博客',
    path: '/blog',
    description: '技术笔记、架构调研与生活随笔',
    icon: BookOpen,
    enabled: true,
  },
  {
    id: 'bookmarks',
    name: '网站导航',
    path: '/bookmarks',
    description: '可随时增删改查的个人收藏网站导航',
    icon: Compass,
    enabled: true,
  },
  {
    id: 'tools',
    name: '工具站',
    path: '/tools',
    description: '开箱即用的前端与开发效率小工具',
    icon: Wrench,
    enabled: true,
  },
];
