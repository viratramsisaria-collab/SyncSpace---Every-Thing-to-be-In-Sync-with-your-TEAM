import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import crypto from "crypto";

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export function createId(prefix = "") {
  const id = crypto.randomUUID();

  return prefix ? `${prefix}_${id}` : id;
}

export function sanitizeString(value) {
  if (typeof value !== "string") {
    return "";
  }

  return value.trim();
}

export function now() {
  return Date.now();
}

export function safeError(error) {
  if (error?.issues) {
    return error.issues
      .map((issue) => issue.message)
      .join(", ");
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "Something went wrong.";
}
