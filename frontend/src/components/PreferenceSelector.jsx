import { Check } from 'lucide-react';

export default function PreferenceSelector({
  options,
  selected,
  onToggle,
  multiple = true,
  columns = 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4',
}) {
  const isSelected = (value) =>
    multiple ? Array.isArray(selected) && selected.includes(value) : selected === value;

  return (
    <div className={`grid ${columns} gap-3`}>
      {options.map((opt) => {
        const value = typeof opt === 'string' ? opt : opt.value;
        const description = typeof opt === 'string' ? null : opt.description;
        const active = isSelected(value);

        return (
          <button
            key={value}
            type="button"
            onClick={() => onToggle(value)}
            aria-pressed={active}
            className={`group relative text-left rounded-xl p-3.5 border transition-all duration-150 ${
              active
                ? 'bg-gradient-to-br from-accent-violet/25 to-accent-cyan/15 border-accent-violet shadow-glow text-white'
                : 'bg-surface-elevated/70 border-border hover:border-slate-500/70 hover:bg-surface-hover text-slate-300'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <span className="font-medium text-sm leading-tight">{value}</span>
              <span
                className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 transition ${
                  active
                    ? 'bg-accent-violet text-white'
                    : 'bg-base/70 border border-border group-hover:border-slate-500'
                }`}
              >
                {active && <Check className="w-3 h-3" />}
              </span>
            </div>
            {description && (
              <p className={`mt-1.5 text-xs leading-snug ${active ? 'text-slate-200' : 'text-slate-500'}`}>
                {description}
              </p>
            )}
          </button>
        );
      })}
    </div>
  );
}
