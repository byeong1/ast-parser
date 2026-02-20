import type { ParserPlugin } from '@babel/parser';
import type { ClassificationRule } from './classifier.type';
import type { CommentType } from './rebuilder.type';

export interface AppConfig {
  classificationRules: ClassificationRule[];
  groupOrder: string[];
  watchDirs: string[];
  ignoreDirs: string[];
  plugins: ParserPlugin[];
  sourceType: 'module' | 'script' | 'unambiguous';
  commentType: CommentType;
  extensions: string[];
}
