import { useEffect, useMemo, useState } from 'react';
import {
  Compass,
  Edit2,
  ExternalLink,
  LayoutGrid,
  Lock,
  Pin,
  Plus,
  Search,
  Settings2,
  Trash2,
  X,
} from 'lucide-react';
import { bookmarkApi } from '../api/client';
import { useAuth } from '../context/AuthContext';
import type { Bookmark, BookmarkPayload } from '../types';

const EMPTY_FORM: BookmarkPayload = {
  title: '',
  url: '',
  description: '',
  icon: '',
  category: '开发常用',
  tags: '',
  sortOrder: 0,
  pinned: false,
};

export function BookmarksPage() {
  const { isAdmin, openLoginModal } = useAuth();
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [keyword, setKeyword] = useState('');
  const [loading, setLoading] = useState(true);
  const [manageMode, setManageMode] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Bookmark | null>(null);
  const [form, setForm] = useState<BookmarkPayload>(EMPTY_FORM);
  const [customCategory, setCustomCategory] = useState('');
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!isAdmin) setManageMode(false);
  }, [isAdmin]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [list, cats] = await Promise.all([
        bookmarkApi.list({
          category: selectedCategory || undefined,
          keyword: keyword.trim() || undefined,
        }),
        bookmarkApi.categories(),
      ]);
      setBookmarks(list);
      setCategories(cats);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(loadData, 150);
    return () => clearTimeout(timer);
  }, [selectedCategory, keyword]);

  const grouped = useMemo(() => {
    const map = new Map<string, Bookmark[]>();
    for (const b of bookmarks) {
      const cat = b.category || '未分类';
      const arr = map.get(cat) || [];
      arr.push(b);
      map.set(cat, arr);
    }
    return Array.from(map.entries());
  }, [bookmarks]);

  const totalClicks = useMemo(
    () => bookmarks.reduce((sum, b) => sum + (b.clickCount || 0), 0),
    [bookmarks],
  );

  const openCreateModal = () => {
    if (!isAdmin) {
      openLoginModal();
      return;
    }
    setEditing(null);
    setForm({
      ...EMPTY_FORM,
      category: selectedCategory || categories[0] || '开发常用',
    });
    setCustomCategory('');
    setFormError(null);
    setModalOpen(true);
  };

  const openEditModal = (b: Bookmark) => {
    if (!isAdmin) {
      openLoginModal();
      return;
    }
    setEditing(b);
    setForm({
      title: b.title,
      url: b.url,
      description: b.description || '',
      icon: b.icon || '',
      category: b.category,
      tags: b.tags || '',
      pinned: b.pinned,
      sortOrder: b.sortOrder,
    });
    setCustomCategory('');
    setFormError(null);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const finalCategory = customCategory.trim() || form.category.trim();
    if (!form.title.trim() || !form.url.trim() || !finalCategory) {
      setFormError('请填写网站名称、链接和分类');
      return;
    }
    setSaving(true);
    setFormError(null);
    try {
      const payload: BookmarkPayload = {
        ...form,
        category: finalCategory,
      };
      if (editing) {
        await bookmarkApi.update(editing.id, payload);
      } else {
        await bookmarkApi.create(payload);
      }
      setModalOpen(false);
      await loadData();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : '保存失败');
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePin = async (b: Bookmark) => {
    if (!isAdmin) return openLoginModal();
    await bookmarkApi.update(b.id, {
      title: b.title,
      url: b.url,
      description: b.description,
      icon: b.icon,
      category: b.category,
      tags: b.tags,
      sortOrder: b.sortOrder,
      pinned: !b.pinned,
    });
    await loadData();
  };

  const handleDelete = async (b: Bookmark) => {
    if (!isAdmin) return openLoginModal();
    if (!window.confirm(`确定要删除收藏网站「${b.title}」吗？`)) return;
    await bookmarkApi.remove(b.id);
    await loadData();
  };

  const handleVisit = (b: Bookmark) => {
    bookmarkApi
      .visit(b.id)
      .then((updated) => {
        setBookmarks((prev) => prev.map((item) => (item.id === b.id ? updated : item)));
      })
      .catch(() => {});
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight flex items-center gap-2.5">
            <Compass className="w-7 h-7 t-accent" />
            网站导航
          </h1>
          <p className="text-sm t-text-secondary mt-1">
            {isAdmin
              ? '管理员已登录：可随时添加、编辑、置顶或删除收藏网站'
              : '访客可自由浏览与访问；登录管理员后可添加、编辑与删除网站'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isAdmin ? (
            <>
              <button
                onClick={() => setManageMode((m) => !m)}
                className={`px-3.5 py-2 text-sm font-medium inline-flex items-center gap-1.5 cursor-pointer ${
                  manageMode ? 't-btn-primary' : 't-btn-secondary'
                }`}
              >
                {manageMode ? <LayoutGrid className="w-4 h-4" /> : <Settings2 className="w-4 h-4" />}
                {manageMode ? '切回浏览视图' : '管理面板'}
              </button>
              <button
                onClick={openCreateModal}
                className="t-btn-primary px-4 py-2 text-sm font-medium inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                添加网站
              </button>
            </>
          ) : (
            <button
              onClick={openLoginModal}
              className="t-btn-primary px-4 py-2 text-sm font-medium inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Lock className="w-4 h-4" />
              登录管理导航
            </button>
          )}
        </div>
      </div>

      {/* Admin Stats Strip */}
      {isAdmin && (
        <div className="grid grid-cols-3 gap-3">
          <div className="t-card px-4 py-3">
            <div className="text-xl font-bold">{bookmarks.length}</div>
            <div className="text-xs t-text-secondary">当前显示网站</div>
          </div>
          <div className="t-card px-4 py-3">
            <div className="text-xl font-bold">{categories.length}</div>
            <div className="text-xs t-text-secondary">全部分类数</div>
          </div>
          <div className="t-card px-4 py-3">
            <div className="text-xl font-bold">{totalClicks}</div>
            <div className="text-xs t-text-secondary">累计点击访问</div>
          </div>
        </div>
      )}

      {/* Search & Category Filters */}
      <div className="t-card p-4 space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 t-text-secondary absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="搜索网站名称、网址、简介或标签..."
            className="t-input w-full pl-10 pr-4 py-2.5 text-sm"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setSelectedCategory('')}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium cursor-pointer transition-colors ${
              !selectedCategory ? 't-btn-primary' : 't-btn-secondary'
            }`}
          >
            全部分类
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat === selectedCategory ? '' : cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium cursor-pointer transition-colors ${
                selectedCategory === cat ? 't-btn-primary' : 't-btn-secondary'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-28 t-card animate-pulse" />
          ))}
        </div>
      ) : grouped.length === 0 ? (
        <div className="t-card p-12 text-center space-y-3">
          <p className="t-text-secondary">暂无匹配的收藏网站</p>
          {isAdmin && (
            <button onClick={openCreateModal} className="text-sm t-accent hover:underline cursor-pointer">
              + 添加第一个网站
            </button>
          )}
        </div>
      ) : manageMode && isAdmin ? (
        /* Management Table View */
        <div className="t-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="t-muted text-xs t-text-secondary">
                <tr>
                  <th className="text-left px-4 py-3 font-semibold">网站</th>
                  <th className="text-left px-4 py-3 font-semibold">分类</th>
                  <th className="text-left px-4 py-3 font-semibold">排序 / 访问</th>
                  <th className="text-right px-4 py-3 font-semibold">管理操作</th>
                </tr>
              </thead>
              <tbody>
                {bookmarks.map((b) => (
                  <tr
                    key={b.id}
                    style={{ borderTop: '1px solid var(--border-color)' }}
                    className="hover:opacity-95"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <BookmarkIcon icon={b.icon} title={b.title} />
                        <div className="min-w-0">
                          <div className="font-semibold flex items-center gap-1.5">
                            {b.pinned && <Pin className="w-3 h-3 t-accent shrink-0" />}
                            <span>{b.title}</span>
                          </div>
                          <a
                            href={b.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs t-text-secondary hover:underline truncate block max-w-xs"
                          >
                            {b.url}
                          </a>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="px-2.5 py-1 text-xs t-badge">{b.category}</span>
                    </td>
                    <td className="px-4 py-3 text-xs t-text-secondary">
                      权重 {b.sortOrder} · {b.clickCount} 次
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => handleTogglePin(b)}
                          className={`t-btn-secondary px-2.5 py-1 text-xs cursor-pointer ${
                            b.pinned ? 't-accent font-semibold' : ''
                          }`}
                        >
                          {b.pinned ? '取消置顶' : '置顶'}
                        </button>
                        <button
                          onClick={() => openEditModal(b)}
                          className="t-btn-secondary px-2.5 py-1 text-xs inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Edit2 className="w-3 h-3" /> 编辑
                        </button>
                        <button
                          onClick={() => handleDelete(b)}
                          className="px-2.5 py-1 rounded-lg text-xs text-rose-500 bg-rose-500/10 hover:bg-rose-500/20 inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" /> 删除
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Grouped Card View */
        <div className="space-y-8">
          {grouped.map(([cat, items]) => (
            <section key={cat} className="space-y-3">
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold">{cat}</h2>
                <span className="text-xs px-2 py-0.5 rounded-full t-muted t-text-secondary">
                  {items.length}
                </span>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {items.map((b) => (
                  <div key={b.id} className="t-card t-card-hover group relative p-4">
                    <a
                      href={b.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => handleVisit(b)}
                      className="flex items-start gap-3.5"
                    >
                      <BookmarkIcon icon={b.icon} title={b.title} />
                      <div className={`min-w-0 flex-1 ${isAdmin ? 'pr-12' : ''}`}>
                        <div className="flex items-center gap-1.5">
                          {b.pinned && <Pin className="w-3 h-3 t-accent shrink-0" />}
                          <h3 className="font-semibold text-sm truncate">{b.title}</h3>
                          <ExternalLink className="w-3.5 h-3.5 t-text-secondary opacity-0 group-hover:opacity-100 shrink-0 transition-opacity" />
                        </div>
                        <p className="text-xs t-text-secondary line-clamp-2 mt-1 min-h-[2rem]">
                          {b.description || b.url}
                        </p>
                        <div className="flex items-center justify-between mt-2.5 text-[11px] t-text-secondary">
                          <span className="truncate max-w-[160px]">{formatHost(b.url)}</span>
                          <span>{b.clickCount} 次访问</span>
                        </div>
                      </div>
                    </a>

                    {isAdmin && (
                      <div className="absolute top-3 right-3 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => openEditModal(b)}
                          className="p-1.5 rounded-lg t-muted hover:opacity-80 cursor-pointer"
                          title="编辑"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(b)}
                          className="p-1.5 rounded-lg text-rose-500 bg-rose-500/10 hover:bg-rose-500/20 cursor-pointer"
                          title="删除"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="t-card w-full max-w-lg p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">{editing ? '编辑收藏网站' : '添加新网站'}</h2>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg t-text-secondary hover:opacity-80 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {formError && (
              <div className="rounded-xl bg-rose-500/10 text-rose-500 px-3.5 py-2.5 text-xs">
                {formError}
              </div>
            )}

            <form onSubmit={handleSave} className="space-y-3.5">
              <div>
                <label className="block text-xs font-medium t-text-secondary mb-1">网站名称 *</label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="例如：GitHub"
                  className="t-input w-full px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium t-text-secondary mb-1">网站链接 (URL) *</label>
                <input
                  type="text"
                  required
                  value={form.url}
                  onChange={(e) => setForm({ ...form, url: e.target.value })}
                  placeholder="https://example.com"
                  className="t-input w-full px-3.5 py-2.5 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium t-text-secondary mb-1">选择分类</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="t-input w-full px-3 py-2.5 text-sm"
                  >
                    {Array.from(
                      new Set([
                        ...categories,
                        '开发常用',
                        '前端文档',
                        '后端技术',
                        'AI 工具',
                        '效率工具',
                        '设计资源',
                        '影音娱乐',
                      ]),
                    ).map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium t-text-secondary mb-1">或新建分类（优先）</label>
                  <input
                    type="text"
                    value={customCategory}
                    onChange={(e) => setCustomCategory(e.target.value)}
                    placeholder="留空则使用左侧分类"
                    className="t-input w-full px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium t-text-secondary mb-1">简介描述</label>
                <input
                  type="text"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="一句话介绍这个网站的用途"
                  className="t-input w-full px-3.5 py-2.5 text-sm"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium t-text-secondary mb-1">标签</label>
                  <input
                    type="text"
                    value={form.tags}
                    onChange={(e) => setForm({ ...form, tags: e.target.value })}
                    placeholder="react,文档"
                    className="t-input w-full px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium t-text-secondary mb-1">排序权重</label>
                  <input
                    type="number"
                    value={form.sortOrder ?? 0}
                    onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })}
                    className="t-input w-full px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium t-text-secondary mb-1">自定义图标 URL</label>
                  <input
                    type="text"
                    value={form.icon}
                    onChange={(e) => setForm({ ...form, icon: e.target.value })}
                    placeholder="留空自动获取"
                    className="t-input w-full px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <label className="inline-flex items-center gap-2 text-sm t-text-secondary cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={Boolean(form.pinned)}
                  onChange={(e) => setForm({ ...form, pinned: e.target.checked })}
                />
                置顶推荐（优先展示在首页和分类前排）
              </label>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="t-btn-secondary px-4 py-2 text-sm font-medium cursor-pointer"
                >
                  取消
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="t-btn-primary px-5 py-2 text-sm font-medium disabled:opacity-60 cursor-pointer"
                >
                  {saving ? '保存中...' : editing ? '保存修改' : '确认添加'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function BookmarkIcon({ icon, title }: { icon?: string; title: string }) {
  const [failed, setFailed] = useState(false);
  if (!icon || failed) {
    return (
      <div className="w-10 h-10 rounded-xl t-badge font-bold text-base flex items-center justify-center shrink-0">
        {title.slice(0, 1).toUpperCase()}
      </div>
    );
  }
  return (
    <img
      src={icon}
      alt={title}
      onError={() => setFailed(true)}
      className="w-10 h-10 rounded-xl object-contain t-muted p-1.5 shrink-0"
    />
  );
}

function formatHost(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}
