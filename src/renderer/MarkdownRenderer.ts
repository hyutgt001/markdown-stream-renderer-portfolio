import { MarkdownParser } from '../parser/MarkdownParser';

export interface MarkdownRenderStats {
  tokens: number;
  parseTime: number;
  renderTime: number;
  sourceLength: number;
}

export interface MarkdownRendererProps {
  className?: string;
  onRender?: (stats: MarkdownRenderStats) => void;
  afterRender?: (element: HTMLElement) => Promise<void> | void;
}

export class MarkdownRenderer {
  private readonly container: HTMLElement;
  private readonly parser: MarkdownParser;
  private readonly props: MarkdownRendererProps;
  private stats: MarkdownRenderStats = {
    tokens: 0,
    parseTime: 0,
    renderTime: 0,
    sourceLength: 0,
  };

  constructor(container: HTMLElement, props: MarkdownRendererProps = {}) {
    this.container = container;
    this.props = props;
    this.parser = MarkdownParser.createDefault();
  }

  async render(source: string): Promise<void> {
    const renderStart = performance.now();
    const parseResult = this.parser.parse(source);
    const root = document.createElement('article');
    root.className = this.resolveClassName();
    root.innerHTML = this.parser.renderToHtml(source);

    this.container.replaceChildren(root);
    await this.props.afterRender?.(root);

    this.stats = {
      tokens: parseResult.metadata.totalTokens,
      parseTime: parseResult.metadata.parseTime,
      renderTime: Math.max(performance.now() - renderStart, 0.01),
      sourceLength: source.length,
    };
    this.props.onRender?.(this.getStats());
  }

  getStats(): MarkdownRenderStats {
    return { ...this.stats };
  }

  unmount(): void {
    this.container.replaceChildren();
  }

  private resolveClassName(): string {
    const classNames = ['markdown-renderer'];
    if (this.props.className) {
      classNames.push(this.props.className);
    }
    return classNames.join(' ');
  }
}