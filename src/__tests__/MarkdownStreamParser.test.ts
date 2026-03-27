import { MarkdownStreamParser } from '../streamer/MarkdownStreamParser';

describe('MarkdownStreamParser', () => {
  it('会为每个 chunk 触发回调并返回非空 token', async () => {
    const parser = new MarkdownStreamParser();
    const ids: string[] = [];

    parser.onChunk((chunk) => {
      ids.push(chunk.id);
      expect(chunk.partial).toBe(true);
      expect(chunk.result.metadata.totalTokens).toBeGreaterThan(0);
    });

    const first = await parser.parse('# Title');
    const second = await parser.parse('\n\nParagraph');

    expect(first.id).toBe('chunk-0');
    expect(second.id).toBe('chunk-1');
    expect(ids).toEqual(['chunk-0', 'chunk-1']);
  });

  it('可以在完成时返回最终结果', async () => {
    const parser = new MarkdownStreamParser();
    let finalId = '';

    parser.onComplete((chunk) => {
      finalId = chunk.id;
      expect(chunk.partial).toBe(false);
    });

    await parser.parse('Hello');
    const finalChunk = await parser.parseComplete();

    expect(finalChunk.id).toBe('final');
    expect(finalChunk.result.metadata.totalTokens).toBeGreaterThan(0);
    expect(finalId).toBe('final');
  });

  it('没有输入时调用 parseComplete 会报错', async () => {
    const parser = new MarkdownStreamParser();

    await expect(parser.parseComplete()).rejects.toThrow('No content to parse');
  });
});