import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const CURRENCY_SYMBOLS: Record<string, string> = { GHS: "₵", NGN: "₦" };

export function formatMoney(amount: number, currency: string) {
  const rounded = Number.isInteger(amount) ? amount : Number(amount.toFixed(2));
  const symbol = CURRENCY_SYMBOLS[currency] ?? `${currency} `;
  return `${symbol}${rounded.toLocaleString("en-GH")}`;
}

export function predictionLabel(card: {
  title?: string | null;
  homeTeam: string;
  awayTeam: string;
}) {
  return card.title?.trim() || `${card.homeTeam} vs ${card.awayTeam}`;
}

export function paymentPlanLabel(payment: {
  tier: string;
  prediction?: { title?: string | null; homeTeam: string; awayTeam: string } | null;
}) {
  if (payment.tier === "VVIP") return "VVIP membership";
  if (payment.tier === "VIP" && payment.prediction) {
    return `VIP card · ${predictionLabel(payment.prediction)}`;
  }
  return payment.tier === "VIP" ? "VIP membership" : payment.tier;
}

export function paymentCountryLabel(country: string) {
  return country === "NIGERIA" ? "Nigeria" : "Ghana";
}

export function formatDateTime(date: Date | string) {
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date(date));
}

export function formatDate(date: Date | string) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(date));
}

export function parseOdds(odds: string) {
  const value = Number.parseFloat(odds.replace(/[^\d.]/g, ""));
  return Number.isFinite(value) ? value : 0;
}

export function initials(text: string) {
  return text
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function safeNext(value: string | null | undefined, fallback = "/dashboard") {
  if (value && value.startsWith("/") && !value.startsWith("//")) return value;
  return fallback;
}

export function toDateTimeLocalValue(value: Date | string) {
  const date = new Date(value);
  const pad = (input: number) => String(input).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}