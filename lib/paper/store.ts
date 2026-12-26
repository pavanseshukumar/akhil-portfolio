// What the visitor has chosen, shared between the page and the 3D scene.
// `asked` turns true once they ask the turbine something themselves.
export const chosen = { ask: 0, part: "", asked: false, email: false };
const listeners = new Set<() => void>();
export function choose(next: Partial<typeof chosen>) {
  Object.assign(chosen, next);
  listeners.forEach((l) => l());
}
export function onChoose(l: () => void) {
  listeners.add(l);
  return () => void listeners.delete(l);
}
