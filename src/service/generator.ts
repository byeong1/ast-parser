import generate, { GeneratorOptions } from '@babel/generator';
import type { File } from '@babel/types';

export default class Generator {
  private readonly options: GeneratorOptions;

  constructor(options: GeneratorOptions = {}) {
    this.options = {
      retainLines: false,
      comments: true,
      ...options,
    };
  }

  public generate(ast: File, originalCode: string): string {
    const result = generate(ast, this.options, originalCode);
    return this._format(result.code);
  }

  private _format(code: string): string {
    // 블록 주석(/* ...) 앞에 빈 줄이 없으면 1줄 추가
    let result = code.replace(/\n(?!\n)([ \t]*\/\*)/g, '\n\n$1');
    // 마지막 import 문 뒤에 빈 줄 보장
    const lastImportIndex = result.lastIndexOf('\nimport ');
    if (lastImportIndex !== -1) {
      const afterLastImport = result.indexOf('\n', lastImportIndex + 1);
      if (afterLastImport !== -1 && result[afterLastImport + 1] !== '\n') {
        result = result.slice(0, afterLastImport) + '\n' + result.slice(afterLastImport);
      }
    }
    return result;
  }
}
