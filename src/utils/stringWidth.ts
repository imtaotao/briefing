import stringWidth from "string-width";

export function getStringWidth(value: string) {
  return stringWidth(value);
}

export function padEndByWidth(value: string, width: number) {
  const padding = Math.max(0, width - getStringWidth(value));
  return `${value}${" ".repeat(padding)}`;
}
