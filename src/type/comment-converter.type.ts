export type DocCommentNodeType = 'ClassDeclaration' | 'ClassMethod';

export interface CommentConverterOptions {
  docCommentNodeTypes?: DocCommentNodeType[];
}
