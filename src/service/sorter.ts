import type { ImportGroup } from '../type/grouper.type';

export default class Sorter {
  private readonly groupOrder: string[];

  constructor(groupOrder: string[] = []) {
    this.groupOrder = groupOrder;
  }

  public sort(groups: ImportGroup[]): ImportGroup[] {
    this._sortGroups(groups);
    this._sortImportsInGroups(groups);
    return groups;
  }

  private _sortGroups(groups: ImportGroup[]): void {
    groups.sort((a, b) => {
      return this._getGroupPriority(a.comment) - this._getGroupPriority(b.comment);
    });
  }

  private _sortImportsInGroups(groups: ImportGroup[]): void {
    groups.forEach((group) => {
      group.imports.sort((a, b) => {
        return this._getPathDepth(a.source.value) - this._getPathDepth(b.source.value);
      });
    });
  }

  private _getGroupPriority(comment: string): number {
    const index = this.groupOrder.indexOf(comment);
    return index === -1 ? this.groupOrder.length : index;
  }

  private _getPathDepth(importPath: string): number {
    return importPath.split('/').length - 1;
  }
}
