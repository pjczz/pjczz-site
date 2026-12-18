import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Eye, PenSquare, Pin, Search, Tag } from 'lucide-react';
import { blogApi } from '../api/client';
import { useAuth } from '../context/AuthContext';
import type { Post } from '../types';

export function BlogListPage() {
  const { isAdmin } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedTag, setSelectedTag] = useState('');
  const [keyword, setKeyword] = useState('');
  const [loading, setLoading] = useState(true);

  const loadPosts = () => {
    setLoading(true);
    blogApi
      .list({
        category: selectedCategory || undefined,
        tag: selectedTag || undefined,
        keyword: keyword.trim() || undefined,
      })
      .then(setPosts)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    blogApi.categories().then(setCategories).catch(() => {});
  }, []);

  useEffect(() => {
    const timer = setTimeout(loadPosts, 180);
    return () => clearTimeout(timer);
  }, [selectedCategory, selectedTag, keyword]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">博客文章</h1>
          <p className="text-sm t-text-secondary mt-1">
            公开免登录阅读 · 已同步老服务器历史文章，登录后可发布或编辑
          </p>
        </div>
        {isAdmin && (
          <Link
            to="/blog/editor"
            className="t-btn-primary inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium"
          >
            <PenSquare className="w-4 h-4" />
            写新文章
          </Link>
        )}
      </div>

      {/* Filters */}
      <div className="t-card p-4 space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 t-text-secondary absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="搜索文章标题、正文或标签..."
            className="t-input w-full pl-10 pr-4 py-2.5 text-sm"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => {
              setSelectedCategory('');
              setSelectedTag('');
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium cursor-pointer ${
              !selectedCategory && !selectedTag ? 't-btn-primary' : 't-btn-secondary'
            }`}
          >
            全部
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat === selectedCategory ? '' : cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium cursor-pointer ${
                selectedCategory === cat ? 't-btn-primary' : 't-btn-secondary'
              }`}
            >
              {cat}
            </button>
          ))}
          {selectedTag && (
            <button
              onClick={() => setSelectedTag('')}
              className="px-3 py-1.5 rounded-xl text-xs font-medium t-badge cursor-pointer"
            >
              标签: #{selectedTag} ×
            </button>
          )}
        </div>
      </div>

      {/* Post List */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 t-card animate-pulse" />
          ))}
        </div>
      ) : posts.length === 0 ? (
        <div className="t-card p-12 text-center t-text-secondary">没有找到匹配的文章</div>
      ) : (
        <div className="space-y-4">
          {posts.map((post) => {
            const tagList = (post.tags || '')
              .split(',')
              .map((t) => t.trim())
              .filter(Boolean);
            const readMin = Math.max(1, Math.ceil((post.content?.length || 0) / 450));

            return (
              <article key={post.id} className="t-card t-card-hover p-6 group">
                <div className="flex flex-wrap items-center gap-2 text-xs t-text-secondary mb-2">
                  {post.pinned && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 t-badge font-medium">
                      <Pin className="w-3 h-3" /> 置顶
                    </span>
                  )}
                  <span className="px-2 py-0.5 rounded-md t-muted font-medium">{post.category}</span>
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    {new Date(post.createdAt).toLocaleDateString('zh-CN')}
                  </span>
                  <span>约 {readMin} 分钟阅读</span>
                  <span className="inline-flex items-center gap-1">
                    <Eye className="w-3.5 h-3.5" /> {post.views}
                  </span>
                </div>

                <Link to={`/blog/${post.slug}`}>
                  <h2 className="text-xl font-bold group-hover:underline">{post.title}</h2>
                </Link>

                <p className="text-sm t-text-secondary mt-2 leading-relaxed line-clamp-2">
                  {post.summary}
                </p>

                {tagList.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-4">
                    {tagList.map((tag) => (
                      <button
                        key={tag}
                        onClick={() => setSelectedTag(tag)}
                        className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs t-muted t-text-secondary hover:opacity-80 cursor-pointer"
                      >
                        <Tag className="w-3 h-3" />
                        {tag}
                      </button>
                    ))}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
