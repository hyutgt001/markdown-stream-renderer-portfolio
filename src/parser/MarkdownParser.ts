import MarkdownIt from 'markdown-it';

export type Token = ReturnType<MarkdownIt['parse']>[number];

export interface ParseMetadata {
  totalTokens: number;
  parseTime: number;
  sourceLength: number;
}

export interface ParseResult {
  tokens: Token[];
  metadata: ParseMetadata;
}

interface ParseOptions {
  useCache?: boolean;
}

export class MarkdownParser {
  private readonly parser: MarkdownIt;
  private readonly cache = new Map<string, ParseResult>();
  private readonly maxCacheSize: number;
  private currentSource = '';

  constructor(options: Partial<MarkdownIt.Options> = {}, maxCacheSize = 100) {
    this.parser = new MarkdownIt({
      html: true,
      linkify: true,
      typographer: true,
      ...options,
    });
    this.maxCacheSize = maxCacheSize;
  }

  parse(source: string, options: ParseOptions = {}): ParseResult {
    const startTime = performance.now();
    const cached = options.useCache === false ? undefined : this.cache.get(source);
    if (cached) {
      return this.cloneResult(cached, performance.now() - startTime);
    }

    const tokens = this.parser.parse(source, {});
    const result = this.createResult(tokens, source.length, startTime);
    this.currentSource = source;
    this.setCache(source, result);
    return result;
  }

  parseIncrementally(chunk: string): ParseResult {
    this.currentSource += chunk;
    return this.parse(this.currentSource, { useCache: false });
  }

  renderToHtml(source: string): string {
    return this.parser.render(source);
  }

  getTokensFromCache(): ParseResult | undefined {
    if (!this.currentSource) {
      return undefined;
    }
    return this.parse(this.currentSource);
  }

  getCurrentSource(): string {
    return this.currentSource;
  }

  clearCache(): void {
    this.cache.clear();
    this.currentSource = '';
  }

  static createDefault(): MarkdownParser {
    return new MarkdownParser();
  }

  private createResult(tokens: Token[], sourceLength: number, startTime: number): ParseResult {
    return {
      tokens,
      metadata: {
        totalTokens: tokens.length,
        parseTime: Math.max(performance.now() - startTime, 0.01),
        sourceLength,
      },
    };
  }

  private cloneResult(result: ParseResult, elapsed: number): ParseResult {
    return {
      tokens: result.tokens,
      metadata: {
        ...result.metadata,
        parseTime: Math.max(elapsed, 0.01),
      },
    };
  }

  private setCache(source: string, result: ParseResult): void {
    if (this.cache.has(source)) {
      this.cache.delete(source);
    }
    this.cache.set(source, result);
    if (this.cache.size <= this.maxCacheSize) {
      return;
    }
    const oldestKey = this.cache.keys().next().value;
    if (oldestKey) {
      this.cache.delete(oldestKey);
    }
  }
}