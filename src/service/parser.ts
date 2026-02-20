import { parse, ParserPlugin } from '@babel/parser';
import type { File, ImportDeclaration, Statement } from '@babel/types';
import type { ParserOptions } from '../type/parser.type';

export default class Parser {
  private readonly options: {
    sourceType: 'module' | 'script' | 'unambiguous';
    plugins: ParserPlugin[];
    errorRecovery: boolean;
  };

  constructor(options: ParserOptions = {}) {
    this.options = {
      sourceType: options.sourceType || 'module',
      plugins: options.plugins || ['typescript'],
      errorRecovery: true,
    };
  }

  public parse(code: string): File {
    if (!code || typeof code !== 'string') {
      throw new Error('[Parser] code must be a non-empty string');
    }

    return parse(code, this.options);
  }

  public extractImports(ast: File): ImportDeclaration[] {
    return ast.program.body.filter(
      (node): node is ImportDeclaration => node.type === 'ImportDeclaration'
    );
  }

  public extractNonImports(ast: File): Statement[] {
    return ast.program.body.filter(
      (node): node is Statement => node.type !== 'ImportDeclaration'
    );
  }
}
