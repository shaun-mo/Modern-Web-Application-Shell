import { twMerge } from "tailwind-merge"

/** A class value: a string, or a falsy value that is skipped. */
export type ClassValue = string | false | null | undefined | 0

/**
 * Joins class names and resolves Tailwind conflicts (the last one wins), so
 * a caller's `className` can override a component's default.
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(inputs.filter(Boolean).join(" "))
}
