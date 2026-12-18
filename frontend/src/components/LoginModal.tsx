import { useState } from 'react';
import { Lock, ShieldCheck, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function LoginModal() {
  const { loginModalOpen, closeLoginModal, login } = useAuth();
  const [username, setUsername] = useState('pjczz');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!loginModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await login(username, password);
      setPassword('');
    } catch (err) {
      setError(err instanceof Error ? err.message : '登录失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="t-card w-full max-w-md p-6 sm:p-7 space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl t-badge flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold">管理员登录</h2>
              <p className="text-xs t-text-secondary mt-0.5">
                博客浏览与工具站免登录；登录后解锁导航管理与文章发布
              </p>
            </div>
          </div>
          <button
            onClick={closeLoginModal}
            className="p-1.5 rounded-lg t-text-secondary hover:opacity-80 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {error && (
          <div className="rounded-xl bg-rose-500/10 border border-rose-500/30 px-3.5 py-2.5 text-xs text-rose-500">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="block text-xs font-medium t-text-secondary mb-1">管理员账号</label>
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="pjczz"
              className="t-input w-full px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium t-text-secondary mb-1">密码</label>
            <input
              type="password"
              required
              autoFocus
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="请输入管理员密码"
              className="t-input w-full px-3.5 py-2.5 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="t-btn-primary w-full py-2.5 text-sm font-medium inline-flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
          >
            <Lock className="w-4 h-4" />
            {loading ? '验证中...' : '登录管理后台'}
          </button>
        </form>
      </div>
    </div>
  );
}
