import { MarkdownParser, ParseResult } from '../parser/MarkdownParser';

export interface ParsedChunk {
  id: string;
  content: string;
  result: ParseResult;
  partial: boolean;
}

export class MarkdownStreamParser {
  private readonly parser: MarkdownParser;
  private chunkId = 0;
  private readonly chunkCallbacks: Array<(chunk: ParsedChunk) => void> = [];
  private readonly completeCallbacks: Array<(chunk: ParsedChunk) => void> = [];

  constructor(parser = MarkdownParser.createDefault()) {
    this.parser = parser;
  }

  async parse(chunk: string): Promise<ParsedChunk> {
    const parsedChunk = this.createChunk(
      `chunk-${this.chunkId++}`,
      chunk,
      this.parser.parseIncrementally(chunk),
      true,
    );
    this.chunkCallbacks.forEach((callback) => callback(parsedChunk));
    return parsedChunk;
  }

  async parseComplete(): Promise<ParsedChunk> {
    const finalResult = this.parser.getTokensFromCache();
    if (!finalResult) {
      throw new Error('No content to parse');
    }
    const finalChunk = this.createChunk('final', this.parser.getCurrentSource(), finalResult, false);
    this.completeCallbacks.forEach((callback) => callback(finalChunk));
    return finalChunk;
  }

  onChunk(callback: (chunk: ParsedChunk) => void): void {
    this.chunkCallbacks.push(callback);
  }

  onComplete(callback: (chunk: ParsedChunk) => void): void {
    this.completeCallbacks.push(callback);
  }

  clear(): void {
    this.parser.clearCache();
    this.chunkId = 0;
  }

  private createChunk(
    id: string,
    content: string,
    result: ParseResult,
    partial: boolean,
  ): ParsedChunk {
    return {
      id,
      content,
      result,
      partial,
    };
  }
}