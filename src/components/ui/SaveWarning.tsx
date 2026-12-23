import { useUnsaved } from '../../store/safeStorage';

/** Says when the browser is refusing to save, so that nobody finds out by losing solves to a reload. */
export function SaveWarning() {
  const failing = useUnsaved((s) => Object.values(s).includes(true));
  if (!failing) return null;
  return (
    <p role="alert" className="mt-2 text-xs leading-relaxed text-cube-red">
      This browser is not saving: its storage is full or blocked. New solves and changes will be lost when you reload.
    </p>
  );
}
