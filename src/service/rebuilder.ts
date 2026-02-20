import type { File, ImportDeclaration, Statement, Comment } from '@babel/types';
import type { ImportGroup } from '../type/grouper.type';
import type { CommentType, RebuilderOptions } from '../type/rebuilder.type';

export default class Rebuilder {
  private readonly commentType: CommentType;

  constructor(options: RebuilderOptions = {}) {
    this.commentType = options.commentType || 'CommentBlock';
  }

  public rebuild(ast: File, sortedGroups: ImportGroup[], nonImportNodes: Statement[]): File {
    const importBody = this._buildImportBody(sortedGroups);
    ast.program.body = [...importBody, ...nonImportNodes];
    return ast;
  }

  private _buildImportBody(groups: ImportGroup[]): ImportDeclaration[] {
    const body: ImportDeclaration[] = [];

    groups.forEach((group) => {
      group.imports.forEach((node, index) => {
        delete node.leadingComments;
        delete node.trailingComments;

        if (index === 0) {
          node.leadingComments = [
            this._createComment(group.comment),
          ];
        }

        body.push(node);
      });
    });

    return body;
  }

  private _createComment(text: string): Comment {
    if (this.commentType === 'CommentLine') {
      return {
        type: 'CommentLine',
        value: ` ${text}`,
      } as Comment;
    }

    return {
      type: 'CommentBlock',
      value: ` ${text} `,
    } as Comment;
  }
}
