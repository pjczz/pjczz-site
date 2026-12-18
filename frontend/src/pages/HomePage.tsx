import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Compass,
  ExternalLink,
  Eye,
  Lock,
  Palette,
  Pin,
  Sparkles,
  Unlock,
  Wrench,
} from 'lucide-react';
import { bookmarkApi, siteApi } from '../api/client';
import type { Bookmark, SiteOverview } from '../types';
import { TOOL_LIST } from '../modules/tools/registry';
import { SITE_THEMES, useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';

export function HomePage() {
  const [overview, setOverview] = useState<SiteOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { theme, setTheme } = useTheme();
  const { isAdmin, openLoginModal } = useAuth();

  useEffect(() => {
    siteApi
      .overview()
      .then(setOverview)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const handleOpenBookmark = (b: Bookmark) => {
    bookmarkApi.visit(b.id).catch(() => {});
  };

  return (
    <div className="space-y-10">
      {/* Hero Banner */}
      <section className="t-card relative overflow-hidden p-7 sm:p-10">
        <div className="grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-medium t-badge">
                <Sparkles className="w-3.5 h-3.5" />
                多写文档 · 愿随心所欲
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs t-muted t-text-secondary">
                <Unlock className="w-3 h-3" /> 博客 & 工具站免登录
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs t-muted t-text-secondary">
                <Lock className="w-3 h-3" /> {isAdmin ? '管理员已登录' : '导航/文章管理需登录'}
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight leading-tight">
              你好，这里是 <span className="t-accent">Pjczz</span> 的个人数字空间
            </h1>
            <p className="t-text-secondary leading-relaxed text-sm sm:text-base max-w-2xl">
              公开区域支持免登录阅读历史技术博客与使用在线工具站（含文本/图片 Base64 等 8 款工具）；登录管理员账号后即可解锁网站导航的增删改查管理与 Markdown 文章发布。
            </p>

            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                to="/blog"
                className="t-btn-primary inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium"
              >
                <BookOpen className="w-4 h-4" />
                阅读博客
              </Link>
              <Link
                to="/tools"
                className="t-btn-secondary inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium"
              >
                <Wrench className="w-4 h-4" />
                打开工具站
              </Link>
              <Link
                to="/bookmarks"
                className="t-btn-secondary inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium"
              >
                <Compass className="w-4 h-4" />
                网站导航
              </Link>
              {!isAdmin && (
                <button
                  onClick={openLoginModal}
                  className="t-btn-secondary inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium cursor-pointer"
                >
                  <Lock className="w-3.5 h-3.5 t-accent" />
                  管理员登录
                </button>
              )}
            </div>
          </div>

          {/* 4-Theme Quick Preview Card */}
          <div className="lg:col-span-4 t-muted rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold inline-flex items-center gap-1.5">
                <Palette className="w-3.5 h-3.5 t-accent" />
                4 套风格一键预览
              </span>
              <span className="text-[11px] t-text-secondary">实时切换</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {SITE_THEMES.map((item) => {
                const active = item.id === theme;
                return (
                  <button
                    key={item.id}
                    onClick={() => setTheme(item.id)}
                    className={`text-left p-2.5 rounded-xl border transition-all cursor-pointer ${
                      active ? 't-badge font-semibold' : 't-card hover:opacity-90'
                    }`}
                    style={
                      active
                        ? { borderColor: 'var(--accent)' }
                        : undefined
                    }
                  >
                    <div className="flex items-center gap-1 mb-1.5">
                      {item.swatches.map((c, idx) => (
                        <span
                          key={idx}
                          className="w-3 h-3 rounded-full border border-black/20"
                          style={{ backgroundColor: c }}
                        />
                      ))}
                    </div>
                    <div className="text-xs font-semibold">{item.name}</div>
                    <div className="text-[10px] t-text-secondary truncate">{item.subtitle}</div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Stats */}
        <div
          className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-8 pt-6"
          style={{ borderTop: 'var(--border-width) solid var(--border-color)' }}
        >
          <StatCard label="博客文章（公开）" value={overview?.stats.postCount ?? '—'} />
          <StatCard label="收藏网站（可管理）" value={overview?.stats.bookmarkCount ?? '—'} />
          <StatCard label="在线工具（免登录）" value={TOOL_LIST.length} />
          <StatCard label="累计文章阅读" value={overview?.stats.totalViews ?? '—'} />
        </div>
      </section>

      {error && (
        <div className="t-card px-4 py-3 text-sm text-amber-600">
          后端 API 暂未连接（{error}），请确认 Java 后端服务已启动在 8080 端口。
        </div>
      )}

      {/* Recent Blog Posts */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 t-accent" />
            <h2 className="text-xl font-bold">最新文章</h2>
          </div>
          <Link to="/blog" className="text-sm t-accent hover:underline inline-flex items-center gap-1">
            全部文章 <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid sm:grid-cols-2 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-36 t-card animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 gap-4">
            {(overview?.recentPosts || []).map((post) => (
              <Link
                key={post.id}
                to={`/blog/${post.slug}`}
                className="t-card t-card-hover p-5 flex flex-col justify-between group"
              >
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-xs t-text-secondary">
                    {post.pinned && (
                      <span className="inline-flex items-center gap-1 t-accent font-medium">
                        <Pin className="w-3 h-3" /> 置顶
                      </span>
                    )}
                    <span className="px-2 py-0.5 rounded-md t-muted">{post.category}</span>
                    <span>{new Date(post.createdAt).toLocaleDateString('zh-CN')}</span>
                  </div>
                  <h3 className="font-bold text-lg line-clamp-1 group-hover:underline">
                    {post.title}
                  </h3>
                  <p className="text-sm t-text-secondary line-clamp-2">{post.summary}</p>
                </div>
                <div
                  className="flex items-center justify-between mt-4 pt-3 text-xs t-text-secondary"
                  style={{ borderTop: '1px solid var(--border-color)' }}
                >
                  <span className="inline-flex items-center gap-1">
                    <Eye className="w-3.5 h-3.5" /> {post.views} 阅读
                  </span>
                  <span className="t-accent font-medium">阅读全文 →</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Featured Bookmarks */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Compass className="w-5 h-5 t-accent" />
            <h2 className="text-xl font-bold">常用网站导航</h2>
          </div>
          <Link to="/bookmarks" className="text-sm t-accent hover:underline inline-flex items-center gap-1">
            {isAdmin ? '进入导航管理' : '查看全部 / 登录管理'} <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {(overview?.featuredBookmarks || []).map((b) => (
            <a
              key={b.id}
              href={b.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => handleOpenBookmark(b)}
              className="t-card t-card-hover p-4 flex items-start gap-3 group"
            >
              <SiteAvatar icon={b.icon} title={b.title} />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1">
                  <span className="font-semibold text-sm truncate">{b.title}</span>
                  <ExternalLink className="w-3 h-3 t-text-secondary opacity-0 group-hover:opacity-100 shrink-0 transition-opacity" />
                </div>
                <p className="text-xs t-text-secondary line-clamp-1 mt-0.5">
                  {b.description || b.category}
                </p>
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* Featured Tools */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Wrench className="w-5 h-5 t-accent" />
            <h2 className="text-xl font-bold">免登录工具站</h2>
          </div>
          <Link to="/tools" className="text-sm t-accent hover:underline inline-flex items-center gap-1">
            全部 {TOOL_LIST.length} 款工具 <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {TOOL_LIST.slice(0, 4).map((tool) => {
            const Icon = tool.icon;
            return (
              <Link
                key={tool.id}
                to={`/tools?tool=${tool.id}`}
                className="t-card t-card-hover p-4 space-y-2.5 block"
              >
                <div className="w-9 h-9 rounded-xl t-badge flex items-center justify-center">
                  <Icon className="w-4 h-4" />
                </div>
                <div className="font-semibold text-sm">{tool.name}</div>
                <p className="text-xs t-text-secondary line-clamp-2">{tool.description}</p>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="t-muted rounded-2xl px-4 py-3">
      <div className="text-2xl font-bold tracking-tight">{value}</div>
      <div className="text-xs t-text-secondary mt-0.5">{label}</div>
    </div>
  );
}

function SiteAvatar({ icon, title }: { icon?: string; title: string }) {
  const [failed, setFailed] = useState(false);
  if (!icon || failed) {
    return (
      <div className="w-9 h-9 rounded-xl t-badge font-bold text-sm flex items-center justify-center shrink-0">
        {title.slice(0, 1).toUpperCase()}
      </div>
    );
  }
  return (
    <img
      src={icon}
      alt={title}
      onError={() => setFailed(true)}
      className="w-9 h-9 rounded-xl object-contain t-muted p-1 shrink-0"
    />
  );
}
