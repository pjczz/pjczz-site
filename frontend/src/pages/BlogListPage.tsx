import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Eye, PenSquare, Pin, Search, Tag } from 'lucide-react';
import { blogApi } from '../api/client';
import type { Post } from '../types';

export function BlogListPage() {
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
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            已同步老服务器文章，支持 Markdown 写作、分类与标签检索
          </p>
        </div>
        <Link
          to="/blog/editor"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium shadow-sm transition-colors"
        >
          <PenSquare className="w-4 h-4" />
          写新文章
        </Link>
      </div>

      {/* Filters */}
      <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="搜索文章标题、正文或标签..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => {
              setSelectedCategory('');
              setSelectedTag('');
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
              !selectedCategory && !selectedTag
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            全部
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat === selectedCategory ? '' : cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {cat}
            </button>
          ))}
          {selectedTag && (
            <button
              onClick={() => setSelectedTag('')}
              className="px-3 py-1.5 rounded-lg text-xs font-medium bg-violet-100 dark:bg-violet-950 text-violet-700 dark:text-violet-300 cursor-pointer"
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
            <div key={i} className="h-32 rounded-2xl bg-slate-200/60 dark:bg-slate-800/60 animate-pulse" />
          ))}
        </div>
      ) : posts.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-12 text-center text-slate-500">
          没有找到匹配的文章
        </div>
      ) : (
        <div className="space-y-4">
          {posts.map((post) => {
            const tagList = (post.tags || '')
              .split(',')
              .map((t) => t.trim())
              .filter(Boolean);
            const readMin = Math.max(1, Math.ceil((post.content?.length || 0) / 450));

            return (
              <article
                key={post.id}
                className="group rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 hover:border-indigo-400/70 dark:hover:border-indigo-500/60 hover:shadow-md transition-all"
              >
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-2">
                  {post.pinned && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-300 font-medium">
                      <Pin className="w-3 h-3" /> 置顶
                    </span>
                  )}
                  <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 font-medium">
                    {post.category}
                  </span>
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
                  <h2 className="text-xl font-bold group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                    {post.title}
                  </h2>
                </Link>

                <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 leading-relaxed line-clamp-2">
                  {post.summary}
                </p>

                {tagList.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-4">
                    {tagList.map((tag) => (
                      <button
                        key={tag}
                        onClick={() => setSelectedTag(tag)}
                        className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-indigo-50 hover:text-indigo-600 dark:hover:bg-indigo-950/60 dark:hover:text-indigo-300 transition-colors cursor-pointer"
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
