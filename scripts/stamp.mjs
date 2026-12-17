import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { buildStampComment, buildTime, injectHtmlStamp, readGitInfo, walk } from '@jswork/build-stamp';

const DIR = 'doc_build';
const SW = path.join(DIR, 'sw.js');

const files = walk(DIR);

// 1. 基于「产物内容」计算构建指纹。
//    - 排除 sw.js：它自身要写入 BUILD，算进去会自指。
//    - html 先剥掉上一轮的戳再计入（injectHtmlStamp(html, '') 即幂等剥离），
//      避免「戳里含 hash、hash 又依赖戳」的循环。
//    这样任意文档 / 静态资源变化都会让指纹变化。
//
//    为什么不沿用 build-stamp 的 computeBuildHash：它只识别 `name-hash.ext`
//    （连字符），而 Rspress/Rsbuild 产物是 `name.hash.ext`（点号），结果只有
//    route-<id> 的固定路由 id 被算进去。路由 id 不变 → 指纹长期钉死 → sw.js
//    字节不变 → 浏览器检测不到更新 → 线上「新版本已就绪」提示永不出现。
const digest = createHash('sha256');
for (const file of files.sort()) {
  if (file === SW) continue;
  const raw = readFileSync(file);
  const content = file.endsWith('.html') ? injectHtmlStamp(raw.toString('utf8'), '') : raw;
  digest.update(path.relative(DIR, file));
  digest.update('\0');
  digest.update(content);
  digest.update('\0');
}
const buildHash = digest.digest('hex').slice(0, 8);

// 2. 给每个 html 顶部注入构建戳，build_hash 与 SW 复用同一个指纹
const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
const git = readGitInfo();
const comment = buildStampComment({
  name: pkg.name,
  version: pkg.version,
  build_time: buildTime(),
  build_hash: buildHash,
  git_commit: git.commit,
  git_branch: git.branch,
});
let stamped = 0;
for (const file of files) {
  if (!file.endsWith('.html')) continue;
  writeFileSync(file, injectHtmlStamp(readFileSync(file, 'utf8'), comment));
  stamped += 1;
}

// 3. Service Worker 的缓存版本复用同一个指纹，页面上的戳即浏览器里缓存的版本
writeFileSync(
  SW,
  readFileSync(SW, 'utf8').replace(/(const BUILD = )['"][^'"]*['"]/, `$1${JSON.stringify(buildHash)}`),
);

console.log(`[stamp] build_hash=${buildHash} html=${stamped}`);
