import {
  Binary,
  Braces,
  Clock,
  FileText,
  KeyRound,
  Link2,
  Palette,
  Regex,
  type LucideIcon,
} from 'lucide-react';

export interface ToolDefinition {
  id: string;
  name: string;
  description: string;
  category: '编码转换' | '开发调试' | '生成工具' | '文本与颜色';
  icon: LucideIcon;
}

/**
 * 工具站注册表：免登录即可使用，新增工具只需在此处注册并在 ToolsPage 中映射组件即可。
 */
export const TOOL_LIST: ToolDefinition[] = [
  {
    id: 'base64',
    name: 'Base64 编解码',
    description: '支持文本 UTF-8 / URL-Safe 编解码与图片 Base64 互转',
    category: '编码转换',
    icon: Binary,
  },
  {
    id: 'json',
    name: 'JSON 格式化',
    description: 'JSON 美化缩进、压缩去空格与语法校验',
    category: '开发调试',
    icon: Braces,
  },
  {
    id: 'timestamp',
    name: '时间戳转换',
    description: '实时 Unix 秒/毫秒时间戳与日期时间互转',
    category: '开发调试',
    icon: Clock,
  },
  {
    id: 'url',
    name: 'URL 编解码',
    description: 'encodeURIComponent / decodeURIComponent 快速转换',
    category: '编码转换',
    icon: Link2,
  },
  {
    id: 'uuid',
    name: 'UUID / 随机密码',
    description: '批量生成 UUID v4 与自定义强随机密码',
    category: '生成工具',
    icon: KeyRound,
  },
  {
    id: 'regex',
    name: '正则测试器',
    description: '实时测试正则表达式并高亮匹配结果',
    category: '开发调试',
    icon: Regex,
  },
  {
    id: 'color',
    name: '颜色格式转换',
    description: 'HEX / RGB / HSL 实时互转与调色预览',
    category: '文本与颜色',
    icon: Palette,
  },
  {
    id: 'text',
    name: '文本统计与转换',
    description: '字数、行数、字节统计及大小写/空行清理',
    category: '文本与颜色',
    icon: FileText,
  },
];
