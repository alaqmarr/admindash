import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function safeParser<T>(parser: (data: unknown) => T, data: unknown): T | null {
  try {
    return parser(data);
  } catch {
    return null;
  }
}