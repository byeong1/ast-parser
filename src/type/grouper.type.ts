import type { ImportDeclaration } from '@babel/types';

export interface ImportGroup {
  comment: string;
  imports: ImportDeclaration[];
}
