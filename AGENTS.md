# AGENTS.md

## Commands

- `pnpm run build` — 构建库（rslib：ESM + d.ts，输出到 `dist/`）
- `pnpm run dev` — Rspress 文档站开发服务器，默认端口 4321
- `pnpm run test` — Rstest + Testing Library，单次运行
- `pnpm run test:watch` — Rstest 监听模式
- `pnpm run typecheck` — `tsc --noEmit`
- `pnpm run docs:build` — 构建静态文档站到 `doc_build/`，再执行 `scripts/stamp.mjs` 注入构建戳
- `pnpm run docs:preview` — 本地预览 `doc_build/`（同样使用 4321 端口）
- `pnpm run release` — release-it 发版（需全局 release-it 与 `GITHUB_TOKEN`）

## 约定

- 单包工程：源码在 `src/`，不再使用 `packages/lib` + `packages/example` 的 workspace 结构。
- 组件入口是 `src/react-list.tsx`，工具函数在 `src/utils.tsx`，类型与 `SELF`/`INDEX` 在 `src/types.ts`，统一由 `src/index.tsx` 导出（含 default export）。
- `ReactListProps` 的 JSDoc 用中文说明，默认值用 `@default`；`@rspress/plugin-api-docgen` 会把它抽成 API 表格。
- 测试放 `__tests__/`，用 `@rstest/core` 的 `describe/it/expect`，mock 用 `rs.fn` / `rs.spyOn`（Rstest 没有 `vi`），不要引 vitest；`__tests__/rstest.setup.ts` 里已显式 `afterEach(cleanup)`，别删。配置见 `rstest.config.ts`。
- 文档站根目录是 `__sites__`（不是 `docs/`）。demo 写在 `jsx preview` 代码块里，`export default` 一个无 props 的组件；文档里的包名 import 通过 Rspress 别名指向 `src/`，改源码即时生效。
- 文档站开发/预览端口在 `rspress.config.ts` 的 `builderConfig.server.port` 固定为 4321；命令行仍可用 `--port` 临时覆盖。
- 文档 demo 使用 Tailwind CSS v4 class 写布局。`tailwind.css` 位于根目录，`rspress.config.ts` 通过 `globalStyles` 与 `pluginTailwindcss()` 接入。class 要写成完整静态字符串，不要拼接。
- 本组件是无头组件，没有 `style.css` 产物；不要在 README/文档里写样式引入。
- 部署到 GitHub Pages 项目页时必须设 `DOC_BASE=/react-list/`：`rspress.config.ts` 用它设置 base 并注入 `__DOC_BASE__`，PWA 的 manifest / icon 路径也依赖它。
- PWA：静态资源在 `__sites__/public`，`__sites__/_pwa-update.tsx` 常驻注册 SW 与更新提示；`scripts/stamp.mjs` 把同一个构建戳写进 HTML 和 `sw.js`。
- PWA 更新提示依赖 SW 字节变化：`scripts/stamp.mjs` 用 `node:crypto` 对 `doc_build/` 的内容算指纹（排除 `sw.js`、HTML 先剥旧戳再计入）。**不要用 `@jswork/build-stamp` 的 `computeBuildHash`**，它只认 `name-hash.ext`，Rspress 产物是 `name.hash.ext`，会导致指纹恒定。
- CI：`.github/workflows/docs.yml` 在 `master` 分支 push 后执行 `pnpm install --frozen-lockfile`、`pnpm docs:build`、上传 `doc_build/` 并部署 Pages。
- 发版：`.release-it.json` 里 `github.releaseNotes` 兼容仓库无 tag 的首次发版；默认分支是 `master`。`after:init` 的 `t2k` 同步 GitHub topics 到 npm keywords，`after:bump` 跑 `pnpm run build`。

## Docs

- Rslib: https://rslib.rs/llms.txt
- Rsbuild: https://rsbuild.rs/llms.txt
- Rspress: https://rspress.rs/llms.txt
- Rstest: https://rstest.rs/llms.txt
- Tailwind CSS: https://tailwindcss.com/docs
