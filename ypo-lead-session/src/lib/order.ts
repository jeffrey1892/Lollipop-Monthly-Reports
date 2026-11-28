// Speaking order: alphabetical by first name (then the rest of the name), everywhere in the app and the PowerPoint.
export function byFirstName(a: { name: string }, b: { name: string }): number {
  return a.name.trim().localeCompare(b.name.trim(), "en", { sensitivity: "base", numeric: true });
}
