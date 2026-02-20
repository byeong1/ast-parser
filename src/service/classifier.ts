import type { ClassificationRule } from '../type/classifier.type';

export default class Classifier {
  private readonly rules: ClassificationRule[];
  private readonly defaultGroup: string;

  constructor(rules: ClassificationRule[] = [], defaultGroup: string = 'THIRD-PARTY') {
    this.rules = rules;
    this.defaultGroup = defaultGroup;
  }

  public classify(importPath: string): string {
    for (const rule of this.rules) {
      if (importPath.includes(rule.pattern)) {
        return rule.group;
      }
    }
    return this.defaultGroup;
  }
}
