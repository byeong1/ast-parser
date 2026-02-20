import type { ImportDeclaration } from '@babel/types';
import type { ImportGroup } from '../type/grouper.type';
import Classifier from './classifier';

export default class Grouper {
  private readonly classifier: Classifier;

  constructor(classifier: Classifier) {
    if (!classifier) {
      throw new Error('[Grouper] classifier is required');
    }
    this.classifier = classifier;
  }

  public group(importNodes: ImportDeclaration[]): ImportGroup[] {
    const groupMap: Record<string, ImportGroup> = {};

    importNodes.forEach((node) => {
      const groupName = this.classifier.classify(node.source.value);

      if (!groupMap[groupName]) {
        groupMap[groupName] = {
          comment: groupName,
          imports: [],
        };
      }
      groupMap[groupName].imports.push(node);
    });

    return Object.values(groupMap);
  }
}
