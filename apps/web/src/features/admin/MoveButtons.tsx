import { ArrowDown, ArrowUp } from 'lucide-react';

/** Up/down buttons: a keyboard- and screen-reader-friendly way to reorder a list. */
export function MoveButtons({
  name,
  isFirst,
  isLast,
  disabled,
  onMove,
}: {
  name: string;
  isFirst: boolean;
  isLast: boolean;
  disabled?: boolean;
  onMove: (direction: -1 | 1) => void;
}) {
  const cls =
    'flex size-11 items-center justify-center rounded-full border border-border bg-surface hover:bg-surface-tint disabled:opacity-40';
  return (
    <div className="flex gap-1">
      <button
        type="button"
        className={cls}
        disabled={disabled || isFirst}
        onClick={() => onMove(-1)}
      >
        <ArrowUp aria-hidden="true" className="size-4" />
        <span className="sr-only">Move {name} up</span>
      </button>
      <button type="button" className={cls} disabled={disabled || isLast} onClick={() => onMove(1)}>
        <ArrowDown aria-hidden="true" className="size-4" />
        <span className="sr-only">Move {name} down</span>
      </button>
    </div>
  );
}
