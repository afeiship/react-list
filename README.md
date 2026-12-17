# react-list

一个基于 slot 的 React 列表组件。数据归数据，渲染归渲染；key 提取、空状态和列表项结构都交给调用方控制，组件本身不附带样式。

```jsx
import { ReactList } from '@jswork/react-list';

<ReactList
  data={users}
  keyExtractor="id"
  slots={{
    item: ({ item, index }) => <div>{index}: {item.name}</div>,
    empty: () => <div>暂无数据</div>,
  }}
/>;
```

`ReactList` 是无头组件：不注入 CSS、不包裹容器节点。`data.length === 0` 时只渲染 `empty` slot，未提供时返回 `null`。

| prop | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `data` | `T[]` | — | 要渲染的数据数组 |
| `keyExtractor` | `KeyExtractor<T>` | `'id'` | 属性名、点路径、`SELF`、`INDEX` 或函数；取值缺失时回退到下标 |
| `slots.item` | `Slot<ItemContext<T>>` | — | 渲染每一项，收到 `{ item, index, data }` |
| `slots.empty` | `Slot<{ data: T[] }>` | — | 数据为空时渲染，收到空数组 |

其他导出：`SELF`、`INDEX`、`Slot`、`KeyExtractor`、`ItemContext`、`ReactListProps`、`isSlotConfig`、`renderSlot`、`getKey`，以及 default export `ReactList`。

## 快速开始

```bash
pnpm install
pnpm dev        # 起文档站，默认 http://localhost:4321/
pnpm test       # 跑测试
pnpm build      # 构建库到 dist/
```

## 命令

| 命令 | 说明 |
| --- | --- |
| `pnpm dev` | Rspress 文档站开发服务器（默认端口 4321） |
| `pnpm build` | 构建库（ESM + d.ts） |
| `pnpm test` / `pnpm test:watch` | Rstest + Testing Library |
| `pnpm typecheck` | `tsc --noEmit` |
| `pnpm docs:build` | 构建静态文档站到 `doc_build/`，并注入构建戳 |
| `pnpm docs:preview` | 本地预览构建产物（端口 4321） |
| `pnpm release` | release-it 发版（tag + GitHub Release） |

## 目录

```text
├── src/                    组件源码
│   ├── index.tsx           对外出口（含 default export）
│   ├── react-list.tsx      ReactList 组件
│   ├── types.ts            类型与 SELF / INDEX 标记
│   └── utils.tsx           slot 渲染与 key 提取工具
├── __sites__/              Rspress 文档站（jsx preview 可直接交互）
├── docs/                   AI 协作产出的 markdown，不参与构建
├── __tests__/              Rstest 用例
├── rslib.config.ts         库构建
├── rspress.config.ts       文档站
└── rstest.config.ts        测试
```

## 约定

- 单包工程：源码在 `src/`，不再使用 `packages/lib` + `packages/example` 的 workspace 结构。
- 文档站源码在 `__sites__/`，`docs/` 只放 AI 协作的需求/方案 markdown。
- props 的 JSDoc（中文说明 + `@default`）由 `@rspress/plugin-api-docgen` 抽成 API 表格。
- 文档示例写在 `jsx preview` 代码块里，`export default` 一个无 props 的组件；Rspress 把包名 alias 到 `src/`，改源码即时生效。
- 文档示例用 Tailwind CSS v4 class 写布局；class 要写成完整静态字符串，不要拼接。
- 测试使用 `@rstest/core` 的 `describe/it/expect`，mock 用 `rs.fn` / `rs.spyOn`；Setup 里显式 `afterEach(cleanup)`。
- 构建产物只提供 ESM（`dist/index.js`）与类型声明；`react`、`react-dom` 是 peer dependencies，不打包进产物。

## 文档里的 demo

````mdx
```jsx preview
import { ReactList } from '@jswork/react-list';

export default () => (
  <ReactList data={[{ id: 1, name: 'Alice' }]} slots={{ item: ({ item }) => <div>{item.name}</div> }} />
);
```
````

## 发版

```bash
pnpm release
```

`.release-it.json`：交互选版本 → `t2k` 同步 npm keywords → `pnpm run build` → commit + 打 `v<version>` tag → 建 GitHub Release，release notes 从 `git log` 生成。需要全局 `release-it` 与已登录的 `gh`（CI 用 `GITHUB_TOKEN`）。

## 部署文档站

`.github/workflows/docs.yml` 在 `master` 分支 push 后构建并发布到 GitHub Pages。`DOC_BASE=/react-list/` 已在 workflow 中设置，本地验证可运行：

```bash
DOC_BASE=/react-list/ pnpm docs:build
pnpm docs:preview
```

静态产物在 `doc_build/`，可部署到任意静态托管。
