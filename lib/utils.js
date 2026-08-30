const crypto = require("crypto");
const { clsx } = require("clsx");
const { twMerge } = require("tailwind-merge");

function cn(...inputs) {
  return twMerge(clsx(inputs));
}

function createId(prefix = "") {
  const id = crypto.randomUUID();

  return prefix ? `${prefix}_${id}` : id;
}

function sanitizeString(value) {
  if (typeof value !== "string") {
    return "";
  }

  return value.trim();
}

function now() {
  return Date.now();
}

function safeError(error) {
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

module.exports = {
  cn,
  createId,
  sanitizeString,
  now,
  safeError,
};