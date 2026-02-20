import type { ParserPlugin } from '@babel/parser';

export interface ParserOptions {
  sourceType?: 'module' | 'script' | 'unambiguous';
  plugins?: ParserPlugin[];
}
