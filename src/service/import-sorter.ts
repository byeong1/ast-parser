import Parser from './parser';
import Grouper from './grouper';
import Sorter from './sorter';
import Rebuilder from './rebuilder';
import Generator from './generator';
import CommentConverter from './comment-converter';
import type { ImportSorterDependencies, SortOptions } from '../type/import-sorter.type';

export default class ImportSorter {
  private readonly parser: Parser;
  private readonly grouper: Grouper;
  private readonly sorter: Sorter;
  private readonly rebuilder: Rebuilder;
  private readonly generator: Generator;
  private readonly commentConverter: CommentConverter;

  constructor({ parser, grouper, sorter, rebuilder, generator, commentConverter }: ImportSorterDependencies) {
    if (!parser) throw new Error('[ImportSorter] parser is required');
    if (!grouper) throw new Error('[ImportSorter] grouper is required');
    if (!sorter) throw new Error('[ImportSorter] sorter is required');
    if (!rebuilder) throw new Error('[ImportSorter] rebuilder is required');
    if (!generator) throw new Error('[ImportSorter] generator is required');
    if (!commentConverter) throw new Error('[ImportSorter] commentConverter is required');

    this.parser = parser;
    this.grouper = grouper;
    this.sorter = sorter;
    this.rebuilder = rebuilder;
    this.generator = generator;
    this.commentConverter = commentConverter;
  }

  public sort(code: string, options: SortOptions = {}): string {
    const { verbose = false } = options;

    // 1. Parse
    const ast = this.parser.parse(code);
    const importNodes = this.parser.extractImports(ast);
    const nonImportNodes = this.parser.extractNonImports(ast);

    if (verbose) {
      console.log('=== [1] Parse ===');
      console.log(`import: ${importNodes.length}개, non-import: ${nonImportNodes.length}개`);
    }

    // 2. Group
    const groups = this.grouper.group(importNodes);

    if (verbose) {
      console.log('\n=== [2] Group ===');
      groups.forEach((g) => {
        console.log(`  /* ${g.comment} */ -> ${g.imports.length}개`);
        g.imports.forEach((n) => console.log(`    - ${n.source.value}`));
      });
    }

    // 3. Sort
    this.sorter.sort(groups);

    if (verbose) {
      console.log('\n=== [3] Sort ===');
      groups.forEach((g) => {
        console.log(`  /* ${g.comment} */`);
        g.imports.forEach((n) => console.log(`    - ${n.source.value}`));
      });
    }

    // 4. Rebuild
    this.rebuilder.rebuild(ast, groups, nonImportNodes);

    // 5. Convert Comments
    this.commentConverter.convert(nonImportNodes);

    // 6. Generate
    const result = this.generator.generate(ast, code);

    if (verbose) {
      console.log('\n=== [5] Generated Code ===');
      console.log(result);
    }

    return result;
  }
}
