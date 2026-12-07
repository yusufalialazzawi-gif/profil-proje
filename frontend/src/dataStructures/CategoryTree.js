/**
 * CategoryTree — Hierarchical Tree for video categories and subcategories.
 *
 * Structure:
 *   Root ("all")
 *     ├── Parent Category (e.g. "الموشن جرافيك والإعلانات")
 *     │     ├── SubCategory (e.g. "إعلانات تجارية")
 *     │     └── SubCategory (e.g. "مونتاج ريلز")
 *     └── Parent Category (e.g. "تطوير المواقع")
 *
 * Complexity:
 * - buildFromVideos(videos):  Time O(n), Space O(c) where c = unique category + subcategory nodes
 * - findNode(key):            Time O(1) avg via internal nodeIndex Map, Space O(1)
 * - getSubtreeKeys(key):      Time O(k) where k = nodes in selected subtree, Space O(k)
 */
export class CategoryNode {
  constructor({ key, label, parentKey = null, level = 0 }) {
    this.key = key;
    this.label = label;
    this.parentKey = parentKey;
    this.level = level;
    this.count = 0;
    this.children = [];
  }
}

export class CategoryTree {
  constructor(rootLabel = 'جميع الفيديوهات') {
    this.root = new CategoryNode({ key: 'all', label: rootLabel, parentKey: null, level: 0 });
    this._nodeIndex = new Map([['all', this.root]]);
  }

  static buildFromVideos(videos = [], rootLabel = 'جميع الفيديوهات') {
    const tree = new CategoryTree(rootLabel);
    if (!Array.isArray(videos)) return tree;

    for (let i = 0; i < videos.length; i += 1) {
      const video = videos[i];
      if (!video) continue;

      tree.root.count += 1;

      const parentName = (video.category || 'عام').trim();
      const parentKey = `cat:${parentName}`;

      let parentNode = tree._nodeIndex.get(parentKey);
      if (!parentNode) {
        parentNode = new CategoryNode({
          key: parentKey,
          label: parentName,
          parentKey: 'all',
          level: 1,
        });
        tree.root.children.push(parentNode);
        tree._nodeIndex.set(parentKey, parentNode);
      }
      parentNode.count += 1;

      if (video.subCategory && video.subCategory.trim()) {
        const subName = video.subCategory.trim();
        const subKey = `sub:${parentName}::${subName}`;
        let subNode = tree._nodeIndex.get(subKey);
        if (!subNode) {
          subNode = new CategoryNode({
            key: subKey,
            label: subName,
            parentKey,
            level: 2,
          });
          parentNode.children.push(subNode);
          tree._nodeIndex.set(subKey, subNode);
        }
        subNode.count += 1;
      }
    }

    // Sort parent categories by count descending for better visual hierarchy
    tree.root.children.sort((a, b) => b.count - a.count);
    for (const parent of tree.root.children) {
      parent.children.sort((a, b) => b.count - a.count);
    }

    return tree;
  }

  findNode(key) {
    return this._nodeIndex.get(key) || null;
  }

  /**
   * Collects matching category/subcategory labels under a node using iterative DFS (no recursion risk).
   */
  getMatchingPredicates(key) {
    if (!key || key === 'all') {
      return { matchAll: true, categories: new Set(), subCategories: new Set() };
    }
    const node = this.findNode(key);
    if (!node) {
      return { matchAll: false, categories: new Set(), subCategories: new Set() };
    }

    const categories = new Set();
    const subCategories = new Set();
    const stack = [node];

    while (stack.length > 0) {
      const current = stack.pop();
      if (current.level === 1) {
        categories.add(current.label);
      } else if (current.level === 2) {
        subCategories.add(current.label);
      }
      for (let i = 0; i < current.children.length; i += 1) {
        stack.push(current.children[i]);
      }
    }

    return { matchAll: false, categories, subCategories };
  }
}
