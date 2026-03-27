# Markdown Stream Renderer

一个面向 AI 流式输出场景的 Markdown 渲染原型，重点展示以下能力：

- 基于 `markdown-it` 的 Markdown 解析
- 流式分块输入与增量状态管理
- 浏览器端渲染器封装
- 可直接运行的本地 Demo
- 通过 `build`、`test`、`type-check` 的最小工程闭环

## 项目定位

这个版本是从原始实验工程中整理出来的公开展示版，保留了最适合放到 GitHub 展示的核心能力，去掉了未完成或未对齐的多框架适配部分。目标不是宣称“完整产品化”，而是清楚展示：

1. 我如何拆分 Markdown 解析、流式处理和渲染职责。
2. 我如何把实验代码整理成可构建、可测试、可演示的仓库。
3. 我如何针对 AI 输出场景设计增量输入接口。

## 快速开始

```bash
npm install
npm run build
npm run test
npm run type-check
```

运行本地 Demo：

```bash
npx serve .
```

然后访问：

```text
http://localhost:3000/docs/demo.html
```

## 核心 API

### `MarkdownParser`

一次性解析完整 Markdown，或在流式场景下持续追加 chunk。

```ts
import { MarkdownParser } from 'markdown-stream-renderer';

const parser = MarkdownParser.createDefault();
const result = parser.parse('# Title\n\nHello');

console.log(result.metadata.totalTokens);
console.log(parser.renderToHtml('# Title\n\nHello'));
```

### `MarkdownStreamParser`

适合处理 SSE、WebSocket、LLM token 流这样的持续输入。

```ts
import { MarkdownStreamParser } from 'markdown-stream-renderer';

const parser = new MarkdownStreamParser();

parser.onChunk((chunk) => {
  console.log(chunk.id, chunk.result.metadata.totalTokens);
});

await parser.parse('# Title');
await parser.parse('\n\nParagraph');
await parser.parseComplete();
```

### `MarkdownRenderer`

适合浏览器内直接把 Markdown 渲染到指定容器。

```ts
import { MarkdownRenderer } from 'markdown-stream-renderer';

const container = document.getElementById('app')!;
const renderer = new MarkdownRenderer(container);

await renderer.render('# Demo\n\nHello Renderer');
```

## 目录结构

```text
portfolio-ready/
├─ docs/
│  ├─ demo.html
│  └─ sample.md
├─ src/
│  ├─ __tests__/
│  ├─ parser/
│  ├─ renderer/
│  └─ streamer/
├─ package.json
├─ rollup.config.js
├─ tsconfig.json
└─ tsconfig.types.json
```

## 技术说明

- 解析层使用 `markdown-it`，保证 Markdown 兼容性。
- 流式解析层不做“伪增量 token merge”，而是维护完整缓冲区并重新解析，优先保证正确性。
- 渲染层负责把 Markdown 字符串转换成 HTML，并提供 `afterRender` 钩子，用于接入高亮、Mermaid、公式渲染等增强逻辑。

## 已验证项

- `npm run build`
- `npm run test`
- `npm run type-check`

## 当前边界

- 这个公开版暂不包含 React / Vue / Svelte / Solid 适配器。
- Demo 中的代码高亮、Mermaid、公式渲染属于页面增强逻辑，不属于核心库能力。
- 当前版本优先展示工程整理能力与基础可用性，后续可以继续扩展成更完整的组件库。