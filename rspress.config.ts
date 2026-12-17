import * as path from 'node:path';
import { pluginTailwindcss } from '@rsbuild/plugin-tailwindcss';
import { defineConfig } from '@rspress/core';
import { pluginApiDocgen } from '@rspress/plugin-api-docgen';
import { pluginPreview } from '@rspress/plugin-preview';

const PKG_NAME = '@jswork/react-list';
// 部署到 Pages 项目页时把 DOC_BASE 设成 '/<repo-name>/'（对应 Rspress 的 base）
const BASE = process.env.DOC_BASE || '/';

export default defineConfig({
  root: path.join(__dirname, '__sites__'),
  title: 'react-list',
  lang: 'zh',
  base: BASE,
  // PWA：manifest / 图标都在 __sites__/public 下，会被原样拷到产物根目录；
  // 这里的 href 自己拼 BASE，因为 public 资源的路径不会自动带 base
  head: [
    ['link', { rel: 'manifest', href: `${BASE}manifest.webmanifest` }],
    ['link', { rel: 'icon', type: 'image/png', href: `${BASE}icon-192.png` }],
    ['link', { rel: 'apple-touch-icon', href: `${BASE}icon-192.png` }],
    ['meta', { name: 'theme-color', content: '#0b1020' }],
    ['meta', { name: 'mobile-web-app-capable', content: 'yes' }],
    ['meta', { name: 'apple-mobile-web-app-capable', content: 'yes' }],
    ['meta', { name: 'apple-mobile-web-app-status-bar-style', content: 'black-translucent' }],
    ['meta', { name: 'apple-mobile-web-app-title', content: 'react-list' }],
  ],
  // 常驻组件：注册 SW + 挂新版本提示
  globalUIComponents: [path.join(__dirname, '__sites__/_pwa-update.tsx')],
  // 文档站全局样式（Tailwind v4 + 文档主题微调）
  globalStyles: path.join(__dirname, 'tailwind.css'),
  builderConfig: {
    // 避开常见的 3000/5173，文档站本地固定用 4321
    server: {
      port: 4321,
    },
    plugins: [pluginTailwindcss()],
    // 客户端代码拿不到 process.env，用 define 把 base / dev 标志注进去
    source: {
      define: {
        __DOC_BASE__: JSON.stringify(BASE),
        __DOC_DEV__: JSON.stringify(process.env.NODE_ENV === 'development'),
      },
    },
    resolve: {
      alias: {
        // 文档里的 demo 直接 import 包名，走源码，改完即时热更新
        [PKG_NAME]: path.join(__dirname, 'src'),
      },
    },
  },
  plugins: [
    pluginApiDocgen({
      entries: {
        ReactList: './src/react-list.tsx',
      },
      apiParseTool: 'react-docgen-typescript',
    }),
    pluginPreview(),
  ],
});
