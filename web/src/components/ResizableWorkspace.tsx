import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  ChevronRight,
  FileText,
  FoldHorizontal,
  GripVertical,
  MessageSquare,
  PanelLeftClose,
  PanelLeftOpen,
  PanelRightClose,
  PanelRightOpen,
  RotateCcw,
  Sparkles,
  UnfoldHorizontal,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useMediaQuery } from '../hooks/useMediaQuery';

interface ResizableWorkspaceProps {
  source: ReactNode;
  chat: ReactNode;
  insights: ReactNode;
}

type PanelId = 'source' | 'chat' | 'insights';

const PANELS: PanelId[] = ['source', 'chat', 'insights'];
const STORAGE_WIDTHS = 'docubuddy-column-widths';
const STORAGE_COLLAPSED = 'docubuddy-panel-collapsed';
const DEFAULT_WIDTHS: [number, number, number] = [24, 46, 30];
const MIN_WIDTHS: [number, number, number] = [14, 28, 18];
const COLLAPSED_STRIP_PERCENT = 2.8;

const PANEL_META: Record<PanelId, { label: string; icon: typeof FileText }> = {
  source: { label: 'Source', icon: FileText },
  chat: { label: 'ChatBuddy', icon: MessageSquare },
  insights: { label: 'Insights', icon: Sparkles },
};

const PANEL_COLLAPSE_ICONS: Record<PanelId, LucideIcon> = {
  source: PanelLeftClose,
  chat: FoldHorizontal,
  insights: PanelRightClose,
};

const PANEL_EXPAND_ICONS: Record<PanelId, LucideIcon> = {
  source: PanelLeftOpen,
  chat: UnfoldHorizontal,
  insights: PanelRightOpen,
};

export const workspaceIconBtn =
  'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--color-border-subtle)] bg-[var(--color-surface-850)] text-[var(--color-text-muted)] transition-all hover:border-[var(--color-border-accent)] hover:bg-[var(--color-surface-800)] hover:text-[var(--color-text-secondary)]';

export const workspaceIconBtnDanger =
  `${workspaceIconBtn} hover:border-red-500/30 hover:bg-red-500/10 hover:text-red-400`;

const PanelChromeContext = createContext<(node: ReactNode | null) => void>(() => {});

/** Inject optional icon buttons into the panel header toolbar (left of collapse). */
export function PanelChromeActions({ children }: { children: ReactNode }) {
  const setActions = useContext(PanelChromeContext);
  useEffect(() => {
    setActions(children);
    return () => setActions(null);
  }, [children, setActions]);
  return null;
}

function loadWidths(): [number, number, number] {
  try {
    const raw = localStorage.getItem(STORAGE_WIDTHS);
    if (!raw) return DEFAULT_WIDTHS;
    const parsed = JSON.parse(raw) as number[];
    if (parsed.length !== 3 || parsed.some((n) => typeof n !== 'number' || Number.isNaN(n))) {
      return DEFAULT_WIDTHS;
    }
    const sum = parsed[0] + parsed[1] + parsed[2];
    if (Math.abs(sum - 100) > 1) return DEFAULT_WIDTHS;
    return [
      Math.max(MIN_WIDTHS[0], parsed[0]),
      Math.max(MIN_WIDTHS[1], parsed[1]),
      Math.max(MIN_WIDTHS[2], parsed[2]),
    ];
  } catch {
    return DEFAULT_WIDTHS;
  }
}

function loadCollapsed(): Record<PanelId, boolean> {
  try {
    const raw = localStorage.getItem(STORAGE_COLLAPSED);
    if (!raw) return { source: false, chat: false, insights: false };
    const parsed = JSON.parse(raw) as Record<PanelId, boolean>;
    const next = {
      source: !!parsed.source,
      chat: !!parsed.chat,
      insights: !!parsed.insights,
    };
    if (next.source && next.chat && next.insights) {
      return { source: false, chat: false, insights: false };
    }
    return next;
  } catch {
    return { source: false, chat: false, insights: false };
  }
}

function saveWidths(widths: [number, number, number]) {
  localStorage.setItem(STORAGE_WIDTHS, JSON.stringify(widths));
}

function saveCollapsed(collapsed: Record<PanelId, boolean>) {
  localStorage.setItem(STORAGE_COLLAPSED, JSON.stringify(collapsed));
}

function panelIndex(id: PanelId): 0 | 1 | 2 {
  if (id === 'source') return 0;
  if (id === 'chat') return 1;
  return 2;
}

function computeDisplayWidths(
  widths: [number, number, number],
  collapsed: Record<PanelId, boolean>,
): [number, number, number] {
  const collapsedCount = PANELS.filter((id) => collapsed[id]).length;
  const reserved = collapsedCount * COLLAPSED_STRIP_PERCENT;
  const available = 100 - reserved;

  const visibleIndices = PANELS.map((id, i) => (!collapsed[id] ? i : -1)).filter((i) => i >= 0);
  const visibleSum = visibleIndices.reduce((sum, i) => sum + widths[i], 0);

  return PANELS.map((id, i) => {
    if (collapsed[id]) return COLLAPSED_STRIP_PERCENT;
    if (visibleSum === 0) return available / visibleIndices.length;
    return (widths[i] / visibleSum) * available;
  }) as [number, number, number];
}

function PanelShell({
  id,
  onCollapse,
  children,
}: {
  id: PanelId;
  onCollapse: () => void;
  children: ReactNode;
}) {
  const [actions, setActions] = useState<ReactNode | null>(null);
  const { label, icon: PanelIcon } = PANEL_META[id];
  const CollapseIcon = PANEL_COLLAPSE_ICONS[id];

  return (
    <PanelChromeContext.Provider value={setActions}>
      <div className="workspace-column group/panel flex h-full min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-900)]/50 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.04)]">
        <div className="flex h-11 shrink-0 items-center gap-2.5 border-b border-[var(--color-border-subtle)]/60 bg-[var(--color-surface-950)]/55 px-3">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[var(--color-accent-cyan)]/10 ring-1 ring-[var(--color-accent-cyan)]/15">
            <PanelIcon className="h-3.5 w-3.5 text-[var(--color-accent-cyan)]" strokeWidth={2} />
          </div>
          <span className="truncate text-sm font-medium text-[var(--color-text-primary)]">{label}</span>

          <div className="ml-auto flex shrink-0 items-center gap-2">
            {actions}
            {actions ? (
              <span className="h-5 w-px shrink-0 bg-[var(--color-border-subtle)]" aria-hidden />
            ) : null}
            <button
              type="button"
              onClick={onCollapse}
              title={`Collapse ${label}`}
              aria-label={`Collapse ${label}`}
              className={workspaceIconBtn}
            >
              <CollapseIcon className="h-3.5 w-3.5" strokeWidth={2} />
            </button>
          </div>
        </div>

        <div className="panel-scroll min-h-0 flex-1 overflow-x-hidden overflow-y-auto p-4 lg:p-5">
          {children}
        </div>
      </div>
    </PanelChromeContext.Provider>
  );
}

function CollapsedStrip({
  id,
  onExpand,
}: {
  id: PanelId;
  onExpand: () => void;
}) {
  const { label } = PANEL_META[id];
  const ExpandIcon = PANEL_EXPAND_ICONS[id];

  return (
    <button
      type="button"
      onClick={onExpand}
      title={`Expand ${label}`}
      aria-label={`Expand ${label}`}
      className="group/strip flex h-full min-h-0 w-full items-center justify-center rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-950)]/70 transition-all hover:border-[var(--color-accent-cyan)]/25 hover:bg-[var(--color-surface-900)]/90"
    >
      <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--color-border-subtle)] bg-[var(--color-surface-850)] text-[var(--color-text-muted)] transition-colors group-hover/strip:border-[var(--color-accent-cyan)]/25 group-hover/strip:bg-[var(--color-accent-cyan)]/10 group-hover/strip:text-[var(--color-accent-cyan)]">
        <ExpandIcon className="h-4 w-4" strokeWidth={2} />
      </div>
    </button>
  );
}

function ResizeHandle({ onPointerDown, disabled }: { onPointerDown: (e: React.PointerEvent) => void; disabled?: boolean }) {
  if (disabled) return null;

  return (
    <div
      role="separator"
      aria-orientation="vertical"
      aria-label="Resize panels"
      onPointerDown={onPointerDown}
      className="group hidden w-2 shrink-0 cursor-col-resize items-center justify-center lg:flex"
    >
      <div className="flex h-14 w-2 items-center justify-center rounded-full transition-colors group-hover:bg-[var(--color-accent-cyan)]/10 group-active:bg-[var(--color-accent-cyan)]/15">
        <GripVertical className="h-4 w-4 text-[var(--color-text-muted)] group-hover:text-[var(--color-accent-cyan)]" />
      </div>
    </div>
  );
}

function DesktopWorkspace({ source, chat, insights }: ResizableWorkspaceProps) {
  const content: Record<PanelId, ReactNode> = { source, chat, insights };
  const containerRef = useRef<HTMLDivElement>(null);
  const [widths, setWidths] = useState<[number, number, number]>(loadWidths);
  const [collapsed, setCollapsed] = useState<Record<PanelId, boolean>>(loadCollapsed);
  const dragRef = useRef<{ index: 0 | 1; startX: number; start: [number, number, number] } | null>(null);

  const displayWidths = useMemo(() => computeDisplayWidths(widths, collapsed), [widths, collapsed]);

  const anyCollapsed = PANELS.some((id) => collapsed[id]);

  const collapsePanel = useCallback((id: PanelId) => {
    setCollapsed((prev) => {
      const nextVisible = PANELS.filter((pid) => pid !== id && !prev[pid]).length;
      if (nextVisible === 0) return prev;
      const next = { ...prev, [id]: true };
      saveCollapsed(next);
      return next;
    });
  }, []);

  const expandPanel = useCallback((id: PanelId) => {
    setCollapsed((prev) => {
      const next = { ...prev, [id]: false };
      saveCollapsed(next);
      return next;
    });
  }, []);

  const resetLayout = useCallback(() => {
    setCollapsed({ source: false, chat: false, insights: false });
    setWidths(DEFAULT_WIDTHS);
    saveCollapsed({ source: false, chat: false, insights: false });
    saveWidths(DEFAULT_WIDTHS);
  }, []);

  const startDrag = useCallback((index: 0 | 1, e: React.PointerEvent) => {
    const leftId = PANELS[index];
    const rightId = PANELS[index + 1];
    if (collapsed[leftId] || collapsed[rightId]) return;

    e.preventDefault();
    dragRef.current = { index, startX: e.clientX, start: [...widths] as [number, number, number] };
    e.currentTarget.setPointerCapture(e.pointerId);
  }, [collapsed, widths]);

  const onPointerMove = useCallback((e: React.PointerEvent) => {
    const drag = dragRef.current;
    const container = containerRef.current;
    if (!drag || !container) return;

    const delta = ((e.clientX - drag.startX) / container.offsetWidth) * 100;
    const next: [number, number, number] = [...drag.start];

    if (drag.index === 0) {
      next[0] = drag.start[0] + delta;
      next[1] = drag.start[1] - delta;
    } else {
      next[1] = drag.start[1] + delta;
      next[2] = drag.start[2] - delta;
    }

    next[0] = Math.max(MIN_WIDTHS[0], Math.min(38, next[0]));
    next[1] = Math.max(MIN_WIDTHS[1], Math.min(60, next[1]));
    next[2] = Math.max(MIN_WIDTHS[2], Math.min(42, next[2]));

    const total = next[0] + next[1] + next[2];
    if (Math.abs(total - 100) > 0.5) {
      const scale = 100 / total;
      next[0] *= scale;
      next[1] *= scale;
      next[2] *= scale;
    }

    setWidths(next);
  }, []);

  const endDrag = useCallback((e: React.PointerEvent) => {
    if (!dragRef.current) return;
    dragRef.current = null;
    setWidths((current) => {
      saveWidths(current);
      return current;
    });
    e.currentTarget.releasePointerCapture(e.pointerId);
  }, []);

  const handleBetween = (left: PanelId, right: PanelId, handleIndex: 0 | 1) => {
    if (collapsed[left] && collapsed[right]) return null;
    if (collapsed[left] || collapsed[right]) return <div className="hidden w-1 shrink-0 lg:block" />;
    return <ResizeHandle onPointerDown={(e) => startDrag(handleIndex, e)} />;
  };

  const renderPanel = (id: PanelId) => {
    const width = displayWidths[panelIndex(id)];
    return (
      <div
        key={id}
        className="flex min-h-0 min-w-0 flex-col overflow-hidden"
        style={{ width: `${width}%` }}
      >
        {collapsed[id] ? (
          <CollapsedStrip id={id} onExpand={() => expandPanel(id)} />
        ) : (
          <PanelShell id={id} onCollapse={() => collapsePanel(id)}>
            {content[id]}
          </PanelShell>
        )}
      </div>
    );
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      {anyCollapsed && (
        <div className="mb-2 flex shrink-0 items-center">
          <button
            type="button"
            onClick={resetLayout}
            title="Restore all panels"
            aria-label="Restore all panels"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--color-border-subtle)] bg-[var(--color-surface-850)] px-2.5 py-1.5 text-xs font-medium text-[var(--color-text-secondary)] transition-colors hover:border-[var(--color-accent-violet)]/30 hover:text-[var(--color-accent-violet)]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Restore layout
          </button>
        </div>
      )}

      <div
        ref={containerRef}
        className="flex min-h-0 flex-1 overflow-hidden"
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        {renderPanel('source')}
        {handleBetween('source', 'chat', 0)}
        {renderPanel('chat')}
        {handleBetween('chat', 'insights', 1)}
        {renderPanel('insights')}
      </div>
    </div>
  );
}

function MobileWorkspace({ source, chat, insights }: ResizableWorkspaceProps) {
  const [layoutKey, setLayoutKey] = useState(0);
  const [open, setOpen] = useState<Record<PanelId, boolean>>({
    source: true,
    chat: true,
    insights: true,
  });

  const resetLayout = () => {
    setOpen({ source: true, chat: true, insights: true });
    setLayoutKey((k) => k + 1);
  };

  const toggle = (id: PanelId) => setOpen((prev) => ({ ...prev, [id]: !prev[id] }));

  const sections: { id: PanelId; content: ReactNode }[] = [
    { id: 'source', content: source },
    { id: 'chat', content: chat },
    { id: 'insights', content: insights },
  ];

  const anyClosed = sections.some(({ id }) => !open[id]);

  return (
    <div key={layoutKey} className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto">
      {anyClosed && (
        <div className="flex shrink-0 items-center">
          <button
            type="button"
            onClick={resetLayout}
            title="Expand all sections"
            aria-label="Expand all sections"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--color-border-subtle)] bg-[var(--color-surface-850)] px-2.5 py-1.5 text-xs font-medium text-[var(--color-text-secondary)] transition-colors hover:border-[var(--color-accent-violet)]/30 hover:text-[var(--color-accent-violet)]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Restore layout
          </button>
        </div>
      )}
      {sections.map(({ id, content }) => {
        const { label, icon: Icon } = PANEL_META[id];
        return (
          <div key={id} className="overflow-hidden rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-900)]/50">
            <button
              type="button"
              onClick={() => toggle(id)}
              className="flex w-full items-center gap-2 px-4 py-3 text-left transition-colors hover:bg-[var(--color-surface-850)]/40"
            >
              <Icon className="h-4 w-4 text-[var(--color-accent-cyan)]" />
              <span className="text-sm font-semibold text-[var(--color-text-primary)]">{label}</span>
              <ChevronRight className={`ml-auto h-4 w-4 text-[var(--color-text-muted)] transition-transform ${open[id] ? 'rotate-90' : ''}`} />
            </button>
            {open[id] && <div className="border-t border-[var(--color-border-subtle)] p-4">{content}</div>}
          </div>
        );
      })}
    </div>
  );
}

export function ResizableWorkspace(props: ResizableWorkspaceProps) {
  const isWide = useMediaQuery('(min-width: 1024px)');

  if (!isWide) {
    return <MobileWorkspace {...props} />;
  }

  return <DesktopWorkspace {...props} />;
}
