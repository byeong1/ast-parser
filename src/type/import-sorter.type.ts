import Parser from '../service/parser';
import Grouper from '../service/grouper';
import Sorter from '../service/sorter';
import Rebuilder from '../service/rebuilder';
import Generator from '../service/generator';
import CommentConverter from '../service/comment-converter';

export interface ImportSorterDependencies {
  parser: Parser;
  grouper: Grouper;
  sorter: Sorter;
  rebuilder: Rebuilder;
  generator: Generator;
  commentConverter: CommentConverter;
}

export interface SortOptions {
  verbose?: boolean;
}
