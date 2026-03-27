# Markdown Stream Renderer

这是公开展示版 Demo 的默认样例。

## 列表

- 支持基础 Markdown
- 支持代码块高亮
- 支持 Mermaid 二次增强
- 支持公式二次增强

## TypeScript 示例

```ts
const message = 'hello portfolio';
console.log(message);
```

## Mermaid

```mermaid
graph TD
  A[Chunk Input] --> B[MarkdownParser]
  B --> C[MarkdownRenderer]
  C --> D[DOM Output]
```

## 数学公式

行内公式：$E=mc^2$

块级公式：

$$
\int_0^1 x^2 dx = \frac{1}{3}
$$