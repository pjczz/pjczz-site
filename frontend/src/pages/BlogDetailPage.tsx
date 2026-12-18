import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { ArrowLeft, Calendar, Edit3, Eye, Tag, Trash2 } from 'lucide-react';
import { blogApi } from '../api/client';
import { useAuth } from '../context/AuthContext';
import type { Post } from '../types';

export function BlogDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { isAdmin } = useAuth();
  const navigate = useNavigate();
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    blogApi
      .detail(slug, true)
      .then(setPost)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [slug]);

  const handleDelete = async () => {
    if (!post) return;
    if (!window.confirm(`确定要删除文章《${post.title}》吗？`)) return;
    await blogApi.remove(post.id);
    navigate('/blog');
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto space-y-4">
        <div className="h-10 w-2/3 t-card animate-pulse" />
        <div className="h-64 t-card animate-pulse" />
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="max-w-3xl mx-auto t-card p-8 text-center space-y-4">
        <p className="t-text-secondary">{error || '文章未找到'}</p>
        <Link to="/blog" className="inline-flex items-center gap-1.5 text-sm t-accent hover:underline">
          <ArrowLeft className="w-4 h-4" /> 返回博客列表
        </Link>
      </div>
    );
  }

  const tags = (post.tags || '')
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <Link
          to="/blog"
          className="inline-flex items-center gap-1.5 text-sm t-text-secondary hover:opacity-80"
        >
          <ArrowLeft className="w-4 h-4" /> 返回文章列表
        </Link>
        {isAdmin && (
          <div className="flex items-center gap-2">
            <Link
              to={`/blog/editor/${post.id}`}
              className="t-btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium"
            >
              <Edit3 className="w-3.5 h-3.5" /> 编辑
            </Link>
            <button
              onClick={handleDelete}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-rose-500 bg-rose-500/10 hover:bg-rose-500/20 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" /> 删除
            </button>
          </div>
        )}
      </div>

      <article className="t-card p-6 sm:p-10">
        <header
          className="space-y-4 pb-6"
          style={{ borderBottom: '1px solid var(--border-color)' }}
        >
          <div className="flex flex-wrap items-center gap-2.5 text-xs t-text-secondary">
            <span className="px-2.5 py-1 t-badge font-medium">{post.category}</span>
            <span className="inline-flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" />
              {new Date(post.createdAt).toLocaleDateString('zh-CN')}
            </span>
            <span className="inline-flex items-center gap-1">
              <Eye className="w-3.5 h-3.5" /> {post.views} 阅读
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight leading-snug">
            {post.title}
          </h1>

          {tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {tags.map((t) => (
                <span
                  key={t}
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs t-muted t-text-secondary"
                >
                  <Tag className="w-3 h-3" /> {t}
                </span>
              ))}
            </div>
          )}
        </header>

        <div className="prose-blog mt-6">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{post.content}</ReactMarkdown>
        </div>
      </article>
    </div>
  );
}
