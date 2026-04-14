import { highlight as shHighlight } from "sugar-high";

export function highlight(code: string): string {
  return shHighlight(code);
}
