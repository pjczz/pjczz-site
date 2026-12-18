import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { ArrowLeft, Eye, Lock, Save } from 'lucide-react';
import { blogApi } from '../api/client';
import { useAuth } from '../context/AuthContext';

export function BlogEditorPage() {
  const { id } = useParams<{ id: string }>();
  const { isAdmin, openLoginModal } = useAuth();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [category, setCategory] = useState('前端技术');
  const [tags, setTags] = useState('');
  const [summary, setSummary] = useState('');
  const [content, setContent] = useState('');
  const [pinned, setPinned] = useState(false);
  const [preview, setPreview] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    blogApi
      .detail(id, false)
      .then((post) => {
        setTitle(post.title);
        setSlug(post.slug);
        setCategory(post.category || '');
        setTags(post.tags || '');
        setSummary(post.summary || '');
        setContent(post.content);
        setPinned(post.pinned);
      })
      .catch((err) => setError(err.message));
  }, [id]);

  if (!isAdmin) {
    return (
      <div className="max-w-lg mx-auto t-card p-8 text-center space-y-4">
        <div className="w-12 h-12 rounded-2xl t-badge mx-auto flex items-center justify-center">
          <Lock className="w-6 h-6" />
        </div>
        <h1 className="text-xl font-bold">需要管理员登录</h1>
        <p className="text-sm t-text-secondary">发布和编辑博客文章需要登录管理员账号。</p>
        <div className="flex justify-center gap-3 pt-2">
          <Link to="/blog" className="t-btn-secondary px-4 py-2 text-sm">
            返回博客
          </Link>
          <button onClick={openLoginModal} className="t-btn-primary px-5 py-2 text-sm cursor-pointer">
            立即登录
          </button>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      setError('请填写文章标题和正文内容');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const payload = {
        title,
        slug: slug.trim() || undefined,
        category: category.trim() || '未分类',
        tags,
        summary: summary.trim() || undefined,
        content,
        pinned,
        published: true,
      };
      const saved = isEdit
        ? await blogApi.update(Number(id), payload)
        : await blogApi.create(payload);
      navigate(`/blog/${saved.slug}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : '保存失败');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link to="/blog" className="inline-flex items-center gap-1.5 text-sm t-text-secondary hover:opacity-80">
            <ArrowLeft className="w-4 h-4" /> 返回
          </Link>
          <h1 className="text-xl font-bold">{isEdit ? '编辑文章' : '写新文章'}</h1>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPreview((p) => !p)}
            className="t-btn-secondary inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium cursor-pointer"
          >
            <Eye className="w-4 h-4" />
            {preview ? '编辑模式' : '预览模式'}
          </button>
          <button
            type="submit"
            disabled={saving}
            className="t-btn-primary inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium disabled:opacity-60 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            {saving ? '保存中...' : '发布保存'}
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl bg-rose-500/10 border border-rose-500/30 px-4 py-3 text-sm text-rose-500">
          {error}
        </div>
      )}

      <div className="t-card p-5 space-y-4">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="输入文章标题..."
          className="w-full text-xl font-bold bg-transparent pb-3 focus:outline-none"
          style={{ borderBottom: '1px solid var(--border-color)' }}
        />

        <div className="grid sm:grid-cols-3 gap-3">
          <input
            type="text"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="分类（如：前端技术）"
            className="t-input px-3.5 py-2 text-sm"
          />
          <input
            type="text"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            placeholder="标签（逗号分隔，如：React,Java）"
            className="t-input px-3.5 py-2 text-sm"
          />
          <input
            type="text"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            placeholder="URL Slug（可选，自动生成）"
            className="t-input px-3.5 py-2 text-sm"
          />
        </div>

        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
          <input
            type="text"
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="文章摘要（可选，留空将自动从正文提取）"
            className="t-input flex-1 w-full px-3.5 py-2 text-sm"
          />
          <label className="inline-flex items-center gap-2 text-sm t-text-secondary shrink-0 cursor-pointer">
            <input
              type="checkbox"
              checked={pinned}
              onChange={(e) => setPinned(e.target.checked)}
            />
            置顶文章
          </label>
        </div>

        {preview ? (
          <div className="min-h-[420px] rounded-xl p-6 prose-blog t-muted">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {content || '*暂无内容*'}
            </ReactMarkdown>
          </div>
        ) : (
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={18}
            placeholder="支持标准 Markdown 语法（代码块、表格、引用、列表等）..."
            className="t-input w-full p-4 text-sm font-mono leading-relaxed"
          />
        )}
      </div>
    </form>
  );
}
