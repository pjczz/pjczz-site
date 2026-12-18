import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Check, Copy, RefreshCw, Wrench } from 'lucide-react';
import { TOOL_LIST } from '../modules/tools/registry';

export function ToolsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeId = searchParams.get('tool') || TOOL_LIST[0].id;
  const activeTool = TOOL_LIST.find((t) => t.id === activeId) || TOOL_LIST[0];

  const selectTool = (id: string) => {
    setSearchParams({ tool: id });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight flex items-center gap-2.5">
          <Wrench className="w-7 h-7 text-indigo-500" />
          在线工具站
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          纯本地即时运算、无广告干扰的日常开发小工具，支持按模块持续扩展
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Tool Selector Sidebar */}
        <aside className="lg:col-span-3 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-1 gap-2">
          {TOOL_LIST.map((tool) => {
            const Icon = tool.icon;
            const active = tool.id === activeTool.id;
            return (
              <button
                key={tool.id}
                onClick={() => selectTool(tool.id)}
                className={`text-left px-3.5 py-3 rounded-2xl border transition-all flex items-center gap-3 cursor-pointer ${
                  active
                    ? 'border-indigo-500 bg-indigo-50/80 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 shadow-xs'
                    : 'border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <div className="min-w-0">
                  <div className="text-sm font-medium truncate">{tool.name}</div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate hidden lg:block">
                    {tool.category}
                  </div>
                </div>
              </button>
            );
          })}
        </aside>

        {/* Active Tool Workspace */}
        <section className="lg:col-span-9 rounded-3xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm space-y-5">
          <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
            <h2 className="text-lg font-bold">{activeTool.name}</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {activeTool.description}
            </p>
          </div>

          {activeTool.id === 'json' && <JsonTool />}
          {activeTool.id === 'timestamp' && <TimestampTool />}
          {activeTool.id === 'base64' && <Base64Tool />}
          {activeTool.id === 'url' && <UrlTool />}
          {activeTool.id === 'uuid' && <UuidPasswordTool />}
          {activeTool.id === 'regex' && <RegexTool />}
          {activeTool.id === 'color' && <ColorTool />}
          {activeTool.id === 'text' && <TextStatsTool />}
        </section>
      </div>
    </div>
  );
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  return (
    <button
      type="button"
      onClick={copy}
      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 transition-colors cursor-pointer"
    >
      {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
      {copied ? '已复制' : '复制'}
    </button>
  );
}

function JsonTool() {
  const [input, setInput] = useState('{"site":"Pjczz","modules":["blog","bookmarks","tools"],"extensible":true}');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');

  const format = (indent: number) => {
    try {
      const parsed = JSON.parse(input);
      setOutput(JSON.stringify(parsed, null, indent));
      setError('');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'JSON 格式有误');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <button onClick={() => format(2)} className="px-3.5 py-1.5 rounded-xl text-xs font-medium bg-indigo-600 text-white hover:bg-indigo-700 cursor-pointer">
          格式化 (2空格)
        </button>
        <button onClick={() => format(4)} className="px-3.5 py-1.5 rounded-xl text-xs font-medium bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer">
          格式化 (4空格)
        </button>
        <button onClick={() => format(0)} className="px-3.5 py-1.5 rounded-xl text-xs font-medium bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer">
          压缩成一行
        </button>
        <CopyButton text={output || input} />
      </div>
      {error && <div className="text-xs text-rose-500 bg-rose-50 dark:bg-rose-950/50 px-3 py-2 rounded-xl">{error}</div>}
      <div className="grid md:grid-cols-2 gap-3">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          rows={12}
          placeholder="粘贴 JSON 字符串..."
          className="w-full rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <textarea
          readOnly
          value={output}
          rows={12}
          placeholder="格式化结果..."
          className="w-full rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 p-3 text-xs font-mono focus:outline-none"
        />
      </div>
    </div>
  );
}

function TimestampTool() {
  const [now, setNow] = useState(() => Date.now());
  const [tsInput, setTsInput] = useState(() => String(Math.floor(Date.now() / 1000)));
  const [dateInput, setDateInput] = useState(() => new Date().toISOString().slice(0, 19).replace('T', ' '));

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const parsedDate = useMemo(() => {
    const num = Number(tsInput.trim());
    if (!Number.isFinite(num)) return '无效时间戳';
    const ms = tsInput.trim().length <= 10 ? num * 1000 : num;
    const d = new Date(ms);
    return Number.isNaN(d.getTime()) ? '无效时间戳' : d.toLocaleString('zh-CN', { hour12: false });
  }, [tsInput]);

  const parsedTs = useMemo(() => {
    const d = new Date(dateInput.replace(' ', 'T'));
    if (Number.isNaN(d.getTime())) return null;
    return { sec: Math.floor(d.getTime() / 1000), ms: d.getTime() };
  }, [dateInput]);

  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/40 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-xs text-slate-500 dark:text-slate-400">当前时间戳</div>
          <div className="font-mono text-lg font-bold text-indigo-600 dark:text-indigo-300">
            {Math.floor(now / 1000)} <span className="text-xs font-normal text-slate-500">秒 / {now} 毫秒</span>
          </div>
        </div>
        <CopyButton text={String(Math.floor(now / 1000))} />
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div className="space-y-2 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
          <div className="text-xs font-semibold">时间戳 → 本地时间</div>
          <input
            type="text"
            value={tsInput}
            onChange={(e) => setTsInput(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-mono"
          />
          <div className="text-sm font-mono text-indigo-600 dark:text-indigo-400 pt-1">{parsedDate}</div>
        </div>

        <div className="space-y-2 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
          <div className="text-xs font-semibold">日期时间 → 时间戳</div>
          <input
            type="text"
            value={dateInput}
            onChange={(e) => setDateInput(e.target.value)}
            placeholder="YYYY-MM-DD HH:mm:ss"
            className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-mono"
          />
          <div className="text-xs font-mono text-slate-600 dark:text-slate-300 pt-1">
            {parsedTs ? `秒: ${parsedTs.sec} | 毫秒: ${parsedTs.ms}` : '无效日期格式'}
          </div>
        </div>
      </div>
    </div>
  );
}

function Base64Tool() {
  const [plain, setPlain] = useState('Hello Pjczz 个人站!');
  const [encoded, setEncoded] = useState('');
  const [err, setErr] = useState('');

  const encode = () => {
    try {
      const bytes = new TextEncoder().encode(plain);
      const bin = Array.from(bytes, (b) => String.fromCharCode(b)).join('');
      setEncoded(btoa(bin));
      setErr('');
    } catch {
      setErr('编码失败');
    }
  };

  const decode = () => {
    try {
      const bin = atob(encoded.trim());
      const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
      setPlain(new TextDecoder().decode(bytes));
      setErr('');
    } catch {
      setErr('无效的 Base64 字符串');
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <button onClick={encode} className="px-3.5 py-1.5 rounded-xl text-xs font-medium bg-indigo-600 text-white cursor-pointer">编码 →</button>
        <button onClick={decode} className="px-3.5 py-1.5 rounded-xl text-xs font-medium bg-slate-100 dark:bg-slate-800 cursor-pointer">← 解码</button>
        <CopyButton text={encoded} />
      </div>
      {err && <div className="text-xs text-rose-500">{err}</div>}
      <div className="grid md:grid-cols-2 gap-3">
        <textarea value={plain} onChange={(e) => setPlain(e.target.value)} rows={8} placeholder="原文..." className="w-full rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3 text-xs font-mono" />
        <textarea value={encoded} onChange={(e) => setEncoded(e.target.value)} rows={8} placeholder="Base64..." className="w-full rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3 text-xs font-mono" />
      </div>
    </div>
  );
}

function UrlTool() {
  const [raw, setRaw] = useState('https://pjczz.space/blog?q=前端架构&tag=React');
  const [encoded, setEncoded] = useState('');

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <button onClick={() => setEncoded(encodeURIComponent(raw))} className="px-3.5 py-1.5 rounded-xl text-xs font-medium bg-indigo-600 text-white cursor-pointer">URL 编码 →</button>
        <button onClick={() => { try { setRaw(decodeURIComponent(encoded)); } catch {} }} className="px-3.5 py-1.5 rounded-xl text-xs font-medium bg-slate-100 dark:bg-slate-800 cursor-pointer">← URL 解码</button>
        <CopyButton text={encoded || raw} />
      </div>
      <div className="grid md:grid-cols-2 gap-3">
        <textarea value={raw} onChange={(e) => setRaw(e.target.value)} rows={6} className="w-full rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3 text-xs font-mono" />
        <textarea value={encoded} onChange={(e) => setEncoded(e.target.value)} rows={6} className="w-full rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3 text-xs font-mono" />
      </div>
    </div>
  );
}

function UuidPasswordTool() {
  const [uuids, setUuids] = useState<string[]>(() => Array.from({ length: 5 }, () => crypto.randomUUID()));
  const [pwdLen, setPwdLen] = useState(16);
  const [password, setPassword] = useState('');

  const genPassword = (len = pwdLen) => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%^&*_-';
    const arr = new Uint32Array(len);
    crypto.getRandomValues(arr);
    setPassword(Array.from(arr, (n) => chars[n % chars.length]).join(''));
  };

  useEffect(() => {
    genPassword(16);
  }, []);

  return (
    <div className="grid md:grid-cols-2 gap-5">
      <div className="space-y-3 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold">UUID v4 批量生成</span>
          <button
            onClick={() => setUuids(Array.from({ length: 5 }, () => crypto.randomUUID()))}
            className="inline-flex items-center gap-1 text-xs text-indigo-600 hover:underline cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" /> 重新生成
          </button>
        </div>
        <div className="space-y-1.5 font-mono text-xs">
          {uuids.map((u) => (
            <div key={u} className="flex items-center justify-between bg-slate-50 dark:bg-slate-800 px-3 py-2 rounded-lg">
              <span className="truncate">{u}</span>
              <CopyButton text={u} />
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-3 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold">随机强密码</span>
          <span className="text-xs text-slate-500">长度: {pwdLen}</span>
        </div>
        <input
          type="range"
          min={8}
          max={40}
          value={pwdLen}
          onChange={(e) => {
            const v = Number(e.target.value);
            setPwdLen(v);
            genPassword(v);
          }}
          className="w-full accent-indigo-600"
        />
        <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 font-mono text-sm break-all">
          {password}
        </div>
        <div className="flex gap-2">
          <button onClick={() => genPassword()} className="px-3.5 py-1.5 rounded-xl text-xs font-medium bg-indigo-600 text-white cursor-pointer">
            换一个
          </button>
          <CopyButton text={password} />
        </div>
      </div>
    </div>
  );
}

function RegexTool() {
  const [pattern, setPattern] = useState('[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}');
  const [flags, setFlags] = useState('g');
  const [sample, setSample] = useState('联系邮箱: dev@pjczz.space 或 hello@example.com');

  const result = useMemo(() => {
    if (!pattern) return { matches: [] as string[], error: '' };
    try {
      const re = new RegExp(pattern, flags);
      const matches = Array.from(sample.matchAll(flags.includes('g') ? re : new RegExp(pattern, flags + 'g'))).map(
        (m) => m[0],
      );
      return { matches, error: '' };
    } catch (e) {
      return { matches: [], error: e instanceof Error ? e.message : '正则语法错误' };
    }
  }, [pattern, flags, sample]);

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <input
          type="text"
          value={pattern}
          onChange={(e) => setPattern(e.target.value)}
          placeholder="正则表达式..."
          className="flex-1 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-mono"
        />
        <input
          type="text"
          value={flags}
          onChange={(e) => setFlags(e.target.value)}
          placeholder="flags"
          className="w-20 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-mono text-center"
        />
      </div>
      {result.error && <div className="text-xs text-rose-500">{result.error}</div>}
      <textarea
        value={sample}
        onChange={(e) => setSample(e.target.value)}
        rows={5}
        className="w-full rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3 text-sm font-mono"
      />
      <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 p-3 space-y-2">
        <div className="text-xs font-medium text-slate-500">匹配结果 ({result.matches.length})</div>
        <div className="flex flex-wrap gap-2">
          {result.matches.length === 0 ? (
            <span className="text-xs text-slate-400">无匹配项</span>
          ) : (
            result.matches.map((m, i) => (
              <span key={i} className="px-2.5 py-1 rounded-lg bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 font-mono text-xs">
                {m}
              </span>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function ColorTool() {
  const [hex, setHex] = useState('#4f46e5');

  const rgb = useMemo(() => {
    const clean = hex.replace('#', '');
    if (clean.length !== 6) return { r: 79, g: 70, b: 229 };
    return {
      r: parseInt(clean.slice(0, 2), 16),
      g: parseInt(clean.slice(2, 4), 16),
      b: parseInt(clean.slice(4, 6), 16),
    };
  }, [hex]);

  const hsl = useMemo(() => {
    const r = rgb.r / 255;
    const g = rgb.g / 255;
    const b = rgb.b / 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    let h = 0;
    let s = 0;
    const l = (max + min) / 2;
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      switch (max) {
        case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
        case g: h = ((b - r) / d + 2) / 6; break;
        case b: h = ((r - g) / d + 4) / 6; break;
      }
    }
    return `hsl(${Math.round(h * 360)}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%)`;
  }, [rgb]);

  const rgbStr = `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;

  return (
    <div className="flex flex-col sm:flex-row gap-6 items-start">
      <div className="flex items-center gap-4">
        <input
          type="color"
          value={hex}
          onChange={(e) => setHex(e.target.value)}
          className="w-20 h-20 rounded-2xl cursor-pointer border-0 bg-transparent"
        />
        <div className="w-20 h-20 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-inner" style={{ backgroundColor: hex }} />
      </div>
      <div className="flex-1 w-full space-y-2.5 font-mono text-xs">
        {[
          { label: 'HEX', val: hex.toUpperCase() },
          { label: 'RGB', val: rgbStr },
          { label: 'HSL', val: hsl },
        ].map((item) => (
          <div key={item.label} className="flex items-center justify-between bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 rounded-xl">
            <span>
              <strong className="text-slate-500 mr-3">{item.label}</strong>
              {item.val}
            </span>
            <CopyButton text={item.val} />
          </div>
        ))}
      </div>
    </div>
  );
}

function TextStatsTool() {
  const [text, setText] = useState('Hello World!\n欢迎使用 Pjczz 的个人工具站。');

  const stats = useMemo(() => {
    const chars = text.length;
    const noSpace = text.replace(/\s/g, '').length;
    const lines = text ? text.split(/\r?\n/).length : 0;
    const bytes = new TextEncoder().encode(text).length;
    return { chars, noSpace, lines, bytes };
  }, [text]);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-xl bg-slate-50 dark:bg-slate-800 p-3">
          <div className="text-lg font-bold">{stats.chars}</div>
          <div className="text-xs text-slate-500">总字符数</div>
        </div>
        <div className="rounded-xl bg-slate-50 dark:bg-slate-800 p-3">
          <div className="text-lg font-bold">{stats.noSpace}</div>
          <div className="text-xs text-slate-500">非空字符</div>
        </div>
        <div className="rounded-xl bg-slate-50 dark:bg-slate-800 p-3">
          <div className="text-lg font-bold">{stats.lines}</div>
          <div className="text-xs text-slate-500">总行数</div>
        </div>
        <div className="rounded-xl bg-slate-50 dark:bg-slate-800 p-3">
          <div className="text-lg font-bold">{stats.bytes} B</div>
          <div className="text-xs text-slate-500">UTF-8 字节</div>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <button onClick={() => setText((t) => t.toUpperCase())} className="px-3 py-1.5 rounded-xl text-xs bg-slate-100 dark:bg-slate-800 cursor-pointer">全大写</button>
        <button onClick={() => setText((t) => t.toLowerCase())} className="px-3 py-1.5 rounded-xl text-xs bg-slate-100 dark:bg-slate-800 cursor-pointer">全小写</button>
        <button onClick={() => setText((t) => t.split(/\r?\n/).map((l) => l.trim()).filter(Boolean).join('\n'))} className="px-3 py-1.5 rounded-xl text-xs bg-slate-100 dark:bg-slate-800 cursor-pointer">去除空行与首尾空格</button>
        <CopyButton text={text} />
      </div>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={8}
        className="w-full rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3 text-sm"
      />
    </div>
  );
}
