import { LIMITS, useSettings } from '../../store/settingsStore';

/** The inspection time in seconds. A cleared box means none, so it can be emptied and typed over. */
export function InspectionInput({ id }: { id?: string }) {
  const inspection = useSettings((s) => s.inspection);
  return (
    <input
      id={id}
      type="number"
      inputMode="numeric"
      min={LIMITS.inspection[0]}
      max={LIMITS.inspection[1]}
      value={inspection}
      onChange={(event) => useSettings.getState().setInspection(event.target.valueAsNumber || 0)}
      className="h-8 w-16 rounded-lg border border-line bg-base px-2 text-right font-mono text-sm text-zinc-50 focus:border-accent focus:outline-none"
    />
  );
}
