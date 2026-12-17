import PwaUpdatePrompt from '@jswork/react-pwa-promotion/native';
import '@jswork/react-pwa-promotion/style.css';

// 构建期由 rspress.config.ts 的 source.define 注入
// __DOC_BASE__: Rspress 的 base（本地 `/`，GitHub Pages 项目页是 `/react-list/`）
// __DOC_DEV__: 是否开发态（构建期注入；不依赖 import.meta，规避 TS1343）
declare const __DOC_BASE__: string;
declare const __DOC_DEV__: boolean;

const BASE = typeof __DOC_BASE__ === 'string' ? __DOC_BASE__ : '/';
const IS_DEV = typeof __DOC_DEV__ === 'boolean' ? __DOC_DEV__ : false;
const POLL_INTERVAL = 5 * 1000;

/**
 * 常驻组件（Rspress globalUIComponents）：注册 Service Worker + 新版本提示，
 * 全部交给 @jswork/react-pwa-promotion/native（1.1.x 起）。
 *
 * /native 自己负责：
 * - register(`${BASE}sw.js`, { scope: BASE })
 * - 挂载即检查已停在 waiting 的版本（不用等第一个轮询 tick），之后按 pollInterval 轮询 + 切回可见立即检查
 * - 点按钮 → SKIP_WAITING → controllerchange → 刷新
 *
 * 开发态不注册，避免残留 worker 干扰热更新。
 */
export default function PwaUpdate() {
  if (IS_DEV) return null;

  return (
    <PwaUpdatePrompt
      swUrl={`${BASE}sw.js`}
      scope={BASE}
      pollInterval={POLL_INTERVAL}
      theme="weiyun"
      lang='zh-CN'
      position="bottom-right"
    />
  );
}
