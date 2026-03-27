import { MarkdownParser } from '../parser/MarkdownParser';

describe('MarkdownParser', () => {
  let parser: MarkdownParser;

  beforeEach(() => {
    parser = MarkdownParser.createDefault();
  });

  afterEach(() => {
    parser.clearCache();
  });

  it('可以解析完整 Markdown', () => {
    const source = '# Title\n\nHello world';
    const result = parser.parse(source);

    expect(result.metadata.totalTokens).toBeGreaterThan(0);
    expect(result.metadata.sourceLength).toBe(source.length);
    expect(result.metadata.parseTime).toBeGreaterThan(0);
  });

  it('可以命中缓存并保持 token 数量稳定', () => {
    const source = 'cache me';
    const first = parser.parse(source);
    const second = parser.parse(source);

    expect(second.metadata.totalTokens).toBe(first.metadata.totalTokens);
    expect(second.metadata.sourceLength).toBe(first.metadata.sourceLength);
  });

  it('可以在流式输入下返回完整 token', () => {
    parser.parseIncrementally('# Heading');
    parser.parseIncrementally('\n\nParagraph');
    parser.parseIncrementally(' with more text');

    const result = parser.getTokensFromCache();
    expect(result).toBeDefined();
    expect(result?.metadata.totalTokens).toBeGreaterThan(0);
    expect(result?.metadata.sourceLength).toBe('# Heading\n\nParagraph with more text'.length);
  });

  it('可以渲染 HTML', () => {
    const html = parser.renderToHtml('**bold**');

    expect(html).toContain('<strong>bold</strong>');
  });
});