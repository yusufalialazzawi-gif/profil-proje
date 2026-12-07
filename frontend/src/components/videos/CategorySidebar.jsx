import React, { memo, useState, useContext } from 'react';
import { FolderTree, ChevronDown, ChevronRight, Layers } from 'lucide-react';
import { LanguageContext } from '../../contexts/LanguageContext';
import { pickLang, translateVideoCategory } from '../../utils/i18n';

/**
 * CategorySidebar — Renders the hierarchical CategoryTree as:
 * - Desktop: Expandable sticky tree sidebar
 * - Mobile: Horizontal touch-friendly scrollable category pills
 */
const CategorySidebar = memo(function CategorySidebar({
  categoryTree,
  selectedCategoryKey,
  onSelectCategory,
}) {
  const { language } = useContext(LanguageContext);
  const [expandedParents, setExpandedParents] = useState(() => new Set());

  if (!categoryTree || !categoryTree.root) return null;

  const { root } = categoryTree;

  const toggleExpand = (key) => {
    setExpandedParents((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  return (
    <>
      {/* MOBILE: Horizontal Scrollable Category Pills */}
      <div className="lg:hidden -mx-4 px-4 overflow-x-auto pb-1">
        <div className="flex items-center gap-2 w-max">
          <button
            type="button"
            onClick={() => onSelectCategory('all')}
            className={`min-h-[40px] px-4 rounded-full text-xs font-bold border transition-all whitespace-nowrap flex items-center gap-1.5 ${
              selectedCategoryKey === 'all'
                ? 'bg-primary border-primary text-white shadow-md'
                : 'bg-surface border-border text-textSecondary hover:text-text'
            }`}
          >
            <span>{root.label}</span>
            <span className="opacity-80 tabular-nums">({root.count})</span>
          </button>

          {root.children.map((cat) => {
            const isSelected =
              selectedCategoryKey === cat.key ||
              cat.children.some((sub) => sub.key === selectedCategoryKey);
            return (
              <button
                key={cat.key}
                type="button"
                onClick={() => onSelectCategory(cat.key)}
                className={`min-h-[40px] px-4 rounded-full text-xs font-bold border transition-all whitespace-nowrap flex items-center gap-1.5 ${
                  isSelected
                    ? 'bg-primary border-primary text-white shadow-md'
                    : 'bg-surface border-border text-textSecondary hover:text-text'
                }`}
              >
                <span>{translateVideoCategory(cat.label, language)}</span>
                <span className="opacity-80 tabular-nums">({cat.count})</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* DESKTOP: Hierarchical Tree Sidebar */}
      <aside
        aria-label={pickLang(language, 'تصنيفات الفيديوهات', 'Video Categories', 'Video Kategorileri')}
        className="hidden lg:block w-64 xl:w-72 shrink-0"
      >
        <div className="sticky top-[84px] rounded-2xl bg-surface border border-border p-4 space-y-3 shadow-sm">
          <div className="flex items-center gap-2 pb-2.5 border-b border-border">
            <FolderTree className="w-4 h-4 text-primary" />
            <h2 className="text-sm font-extrabold text-text">
              {pickLang(language, 'التصنيفات', 'Categories', 'Kategoriler')}
            </h2>
          </div>

          <nav className="space-y-1">
            {/* Root Node: All Videos */}
            <button
              type="button"
              onClick={() => onSelectCategory('all')}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold transition-colors ${
                selectedCategoryKey === 'all'
                  ? 'bg-primary text-white shadow-sm'
                  : 'text-text hover:bg-card'
              }`}
            >
              <span className="flex items-center gap-2">
                <Layers className="w-3.5 h-3.5" />
                {root.label}
              </span>
              <span className="tabular-nums opacity-85">{root.count}</span>
            </button>

            {/* Parent Categories & Subcategories */}
            {root.children.map((cat) => {
              const isSelected = selectedCategoryKey === cat.key;
              const hasSelectedChild = cat.children.some((c) => c.key === selectedCategoryKey);
              const isExpanded = expandedParents.has(cat.key) || isSelected || hasSelectedChild;

              return (
                <div key={cat.key} className="space-y-1 pt-0.5">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onSelectCategory(cat.key)}
                      className={`flex-1 flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-colors text-start ${
                        isSelected
                          ? 'bg-primary/15 text-primary font-bold'
                          : 'text-textSecondary hover:text-text hover:bg-card'
                      }`}
                    >
                      <span className="truncate">{translateVideoCategory(cat.label, language)}</span>
                      <span className="tabular-nums text-[11px] opacity-80">{cat.count}</span>
                    </button>

                    {cat.children.length > 0 && (
                      <button
                        type="button"
                        onClick={() => toggleExpand(cat.key)}
                        aria-label="Toggle subcategories"
                        className="p-2 rounded-lg text-textSecondary hover:text-text hover:bg-card"
                      >
                        {isExpanded ? (
                          <ChevronDown className="w-3.5 h-3.5" />
                        ) : (
                          <ChevronRight className="w-3.5 h-3.5 rtl:rotate-180" />
                        )}
                      </button>
                    )}
                  </div>

                  {/* Leaf Subcategories */}
                  {isExpanded && cat.children.length > 0 && (
                    <div className="ps-3 ms-2.5 border-s border-border space-y-0.5">
                      {cat.children.map((sub) => {
                        const subSelected = selectedCategoryKey === sub.key;
                        return (
                          <button
                            key={sub.key}
                            type="button"
                            onClick={() => onSelectCategory(sub.key)}
                            className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-[11px] font-medium transition-colors text-start ${
                              subSelected
                                ? 'bg-primary text-white font-bold'
                                : 'text-textSecondary hover:text-text hover:bg-card'
                            }`}
                          >
                            <span className="truncate">{translateVideoCategory(sub.label, language)}</span>
                            <span className="tabular-nums opacity-80">{sub.count}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>
        </div>
      </aside>
    </>
  );
});

export default CategorySidebar;
