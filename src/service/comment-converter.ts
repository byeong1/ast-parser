import type { Node, Comment } from '@babel/types';
import type { CommentConverterOptions, DocCommentNodeType } from '../type/comment-converter.type';

const DEFAULT_DOC_NODE_TYPES: DocCommentNodeType[] = ['ClassDeclaration', 'ClassMethod'];

export default class CommentConverter {
  private readonly docCommentNodeTypes: DocCommentNodeType[];
  private _leadingCommentStarts: Set<number> = new Set();

  constructor(options: CommentConverterOptions = {}) {
    this.docCommentNodeTypes = options.docCommentNodeTypes || DEFAULT_DOC_NODE_TYPES;
  }

  public convert(nodes: Node[]): void {
    this._collectLeadingStarts(nodes);
    for (const node of nodes) {
      this._traverse(node, false);
    }
  }

  private _collectLeadingStarts(nodes: Node[]): void {
    this._leadingCommentStarts.clear();
    this._walkForLeadingStarts(nodes);
  }

  private _walkForLeadingStarts(nodes: Node[] | Node): void {
    if (!nodes) return;
    const items = Array.isArray(nodes) ? nodes : [nodes];
    for (const node of items) {
      if (!node || typeof node !== 'object') continue;
      if (node.leadingComments) {
        for (const c of node.leadingComments) {
          if (c.start != null) this._leadingCommentStarts.add(c.start);
        }
      }
      for (const key of Object.keys(node)) {
        if (['leadingComments', 'trailingComments', 'innerComments', 'loc', 'start', 'end', 'extra', 'range'].includes(key)) continue;
        const val = (node as unknown as Record<string, unknown>)[key];
        if (Array.isArray(val)) {
          for (const item of val) {
            if (item && typeof item === 'object' && 'type' in item) {
              this._walkForLeadingStarts(item as Node);
            }
          }
        } else if (val && typeof val === 'object' && 'type' in (val as Record<string, unknown>)) {
          this._walkForLeadingStarts(val as Node);
        }
      }
    }
  }

  private _traverse(node: Node, insideMethod: boolean): void {
    if (!node || typeof node !== 'object') return;

    const isDocTarget = this.docCommentNodeTypes.includes(node.type as DocCommentNodeType);
    const isInsideMethod = insideMethod || node.type === 'BlockStatement';

    // 순수 trailing CommentLine 수집 (다른 노드의 leading에 중복되지 않은 것)
    const pureTrailingTexts: string[] = [];
    if (node.trailingComments) {
      node.trailingComments = node.trailingComments.filter((comment) => {
        if (comment.type !== 'CommentLine') return true;
        // 다른 노드의 leadingComments에도 존재하면 중복 → 제거
        if (comment.start != null && this._leadingCommentStarts.has(comment.start)) {
          return false;
        }
        // 순수 trailing → 텍스트 수집 후 제거
        pureTrailingTexts.push(comment.value.trim());
        return false;
      });
      if (node.trailingComments.length === 0) {
        delete node.trailingComments;
      }
    }

    // leading CommentLine 텍스트 수집
    const leadingTexts: string[] = [];
    let hasLeadingCommentLine = false;
    if (node.leadingComments) {
      for (const comment of node.leadingComments) {
        if (comment.type === 'CommentLine') {
          leadingTexts.push(comment.value.trim());
          hasLeadingCommentLine = true;
        }
      }
    }

    // leading + trailing 텍스트를 합쳐서 하나의 블록 주석으로 변환
    if (hasLeadingCommentLine || pureTrailingTexts.length > 0) {
      const allTexts = [...leadingTexts, ...pureTrailingTexts];
      // 기존 leadingComments에서 CommentLine을 제거하고 합친 블록 주석을 추가
      const preserved: Comment[] = node.leadingComments
        ? node.leadingComments.filter((c) => c.type !== 'CommentLine')
        : [];

      if (allTexts.length > 0) {
        const useDoc = isDocTarget;
        const useInline = insideMethod;

        if (useDoc) {
          preserved.push(this._toDocBlock(allTexts));
        } else if (useInline) {
          preserved.push(this._toInlineBlock(allTexts));
        } else {
          // import 영역 외 최상위 레벨 (class 밖) - 그대로 CommentLine 유지
          for (const text of allTexts) {
            preserved.push({ type: 'CommentLine', value: ` ${text}` } as Comment);
          }
        }
      }

      node.leadingComments = preserved.length > 0 ? preserved : undefined;
    }

    for (const key of Object.keys(node)) {
      if (['leadingComments', 'trailingComments', 'innerComments', 'loc', 'start', 'end', 'extra', 'range'].includes(key)) continue;

      const val = (node as unknown as Record<string, unknown>)[key];
      if (Array.isArray(val)) {
        for (const item of val) {
          if (item && typeof item === 'object' && 'type' in item) {
            this._traverse(item as Node, isInsideMethod);
          }
        }
      } else if (val && typeof val === 'object' && 'type' in (val as Record<string, unknown>)) {
        this._traverse(val as Node, isInsideMethod);
      }
    }
  }

  private _toDocBlock(texts: string[]): Comment {
    const lines = texts.map((t) => ` * ${t}`).join('\n');
    return {
      type: 'CommentBlock',
      value: `*\n${lines}\n `,
    } as Comment;
  }

  private _toInlineBlock(texts: string[]): Comment {
    if (texts.length === 1) {
      return {
        type: 'CommentBlock',
        value: ` ${texts[0]} `,
      } as Comment;
    }
    const lines = texts.map((t) => ` * ${t}`).join('\n');
    return {
      type: 'CommentBlock',
      value: `*\n${lines}\n `,
    } as Comment;
  }
}
