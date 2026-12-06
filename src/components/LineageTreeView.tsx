import React, { useState } from 'react';
import { GitBranch, ChevronDown, ChevronLeft, BookOpen } from 'lucide-react';
import { LineageNode } from '../types';
import { PROPHETS_LINEAGE_TREE } from '../data/timelineAndTree';

interface LineageTreeViewProps {
  onOpenStory: (storyId: string) => void;
}

const TreeNodeItem: React.FC<{
  node: LineageNode;
  depth: number;
  onOpenStory: (storyId: string) => void;
}> = ({ node, depth, onOpenStory }) => {
  const [expanded, setExpanded] = useState(true);
  const hasChildren = Boolean(node.children && node.children.length > 0);

  return (
    <div className={depth > 0 ? 'mr-4 sm:mr-7 mt-2.5 relative' : 'mt-2'}>
      {depth > 0 && (
        <div
          className="absolute -right-3 sm:-right-4 top-0 bottom-0 w-0.5"
          style={{ backgroundColor: 'var(--border-gold)' }}
        />
      )}

      <div
        className="rounded-2xl p-3.5 sm:p-4 flex items-center justify-between gap-2"
        style={{
          backgroundColor: node.highlight ? 'var(--accent-emerald-soft)' : 'var(--bg-card)',
          border: `1.5px solid ${node.highlight ? 'var(--accent-emerald)' : 'var(--border-gold)'}`
        }}
      >
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          {hasChildren && (
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 cursor-pointer"
              style={{ backgroundColor: 'var(--bg-elevated)', color: 'var(--text-primary)' }}
              aria-label={expanded ? 'طي الفرع' : 'توسيع الفرع'}
            >
              {expanded ? <ChevronDown className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            </button>
          )}
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-extrabold text-sm sm:text-base" style={{ color: 'var(--text-primary)' }}>
                {node.name}
              </span>
              <span
                className="text-[11px] font-bold px-2 py-0.5 rounded-full"
                style={{ backgroundColor: 'var(--accent-gold-soft)', color: 'var(--accent-gold)' }}
              >
                {node.era}
              </span>
            </div>
            <div className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
              {node.label}
            </div>
          </div>
        </div>

        {node.storyId && (
          <button
            type="button"
            onClick={() => onOpenStory(node.storyId!)}
            className="px-3 py-1.5 rounded-xl text-xs font-bold text-white flex items-center gap-1 shrink-0 cursor-pointer"
            style={{ backgroundColor: 'var(--accent-emerald)' }}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>السيرة</span>
          </button>
        )}
      </div>

      {hasChildren && expanded && (
        <div className="space-y-1">
          {node.children!.map((child) => (
            <TreeNodeItem key={child.id} node={child} depth={depth + 1} onOpenStory={onOpenStory} />
          ))}
        </div>
      )}
    </div>
  );
};

export const LineageTreeView: React.FC<LineageTreeViewProps> = ({ onOpenStory }) => {
  return (
    <div className="w-full max-w-4xl mx-auto px-3 sm:px-6 pb-28 pt-4 space-y-4">
      <div className="hero-banner-bg rounded-2xl p-5 sm:p-6 text-white">
        <div className="flex items-center gap-2 text-amber-200 text-xs font-bold mb-1">
          <GitBranch className="w-4 h-4" />
          <span>سلسلة النبوة المباركة</span>
        </div>
        <h1 className="text-xl sm:text-2xl font-extrabold">شجرة نسب الأنبياء التفاعلية</h1>
        <p className="text-xs sm:text-sm text-emerald-100 mt-1">
          مخطط تفاعلي يوضح نسب الأنبياء الكرام وصلة القرابة بينهم من آدم عليه السلام إلى خاتم الأنبياء محمد ﷺ
        </p>
      </div>

      <div className="card-subtle rounded-2xl p-3 sm:p-5">
        <TreeNodeItem node={PROPHETS_LINEAGE_TREE} depth={0} onOpenStory={onOpenStory} />
      </div>
    </div>
  );
};
