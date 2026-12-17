import { readFileSync } from 'node:fs';
import * as path from 'node:path';
import { pluginReact } from '@rsbuild/plugin-react';
import { defineConfig } from '@rslib/core';

const pkg = JSON.parse(readFileSync(path.join(process.cwd(), 'package.json'), 'utf8'));

// rslib 内置的 lib 级 banner，js/dts 各注入一次，不需要额外插件。
const meta = [pkg.name, `v${pkg.version}`, pkg.license, pkg.homepage || pkg.repository?.url]
  .filter(Boolean)
  .join(' | ');
const BANNER = `/*! ${meta} */`;

export default defineConfig({
  // bundle: false 只做转译、保留模块结构，产物更贴近源码、便于 tree-shaking
  bundle: false,
  dts: true,
  banner: { js: BANNER, dts: BANNER },
  output: {
    target: 'web',
    minify: { js: false },
  },
  plugins: [pluginReact()],
});
