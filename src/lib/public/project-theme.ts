import type { CSSProperties } from "react";

import type { PublishedProject } from "@/lib/public/queries";

const minimumTextContrast = 4.5;

export function projectThemeStyle(project: PublishedProject): CSSProperties {
  const theme = projectTheme(project);

  return {
    "--theme": theme.primary,
    "--theme-d": theme.dark,
    "--theme-on-dark": theme.onDark,
    "--theme-on-theme": theme.onTheme,
    "--theme-soft": theme.soft,
    "--theme-bg": theme.background,
    "--theme-ink": theme.ink,
    "--theme-on-bg": bestForeground(theme.background),
  } as CSSProperties;
}

function projectTheme(project: PublishedProject) {
  const primary = project.theme_primary ?? "#E0902F";
  const soft = project.theme_primary
    ? blendHex("#ffffff", primary, 0.14)
    : "#fbe9cf";
  const background = project.theme_background ?? "#36251a";
  const darkCandidate = project.theme_secondary ?? blendHex("#000000", primary, 0.78);
  const dark = project.theme_primary || project.theme_secondary
    ? ensureTextContrast(ensureTextContrast(darkCandidate, soft, "#000000"), "#ffffff", "#000000")
    : "#c2761b";

  return {
    primary,
    dark,
    onDark: ensureTextContrast(primary, background, "#ffffff"),
    onTheme: bestForeground(primary),
    soft,
    background,
    ink: project.theme_text ?? "#2a1c0c",
  };
}

function ensureTextContrast(foreground: string, background: string, contrastTarget: string) {
  if (contrastRatio(foreground, background) >= minimumTextContrast) return foreground;

  for (let step = 1; step <= 100; step += 1) {
    const adjustedForeground = blendHex(foreground, contrastTarget, step / 100);
    if (contrastRatio(adjustedForeground, background) >= minimumTextContrast) {
      return adjustedForeground;
    }
  }

  return contrastTarget;
}

function bestForeground(background: string) {
  const light = "#ffffff";
  const dark = "#101a30";
  const lightContrast = contrastRatio(light, background);
  const darkContrast = contrastRatio(dark, background);
  const preferredForeground = lightContrast >= darkContrast ? light : dark;

  if (Math.max(lightContrast, darkContrast) >= minimumTextContrast) {
    return preferredForeground;
  }

  return ensureTextContrast(
    preferredForeground,
    background,
    lightContrast >= darkContrast ? light : "#000000",
  );
}

function contrastRatio(first: string, second: string) {
  const firstLuminance = relativeLuminance(first);
  const secondLuminance = relativeLuminance(second);
  const lighter = Math.max(firstLuminance, secondLuminance);
  const darker = Math.min(firstLuminance, secondLuminance);
  return (lighter + 0.05) / (darker + 0.05);
}

function relativeLuminance(color: string) {
  const channels = hexChannels(color).map((channel) => {
    const normalized = channel / 255;
    return normalized <= 0.04045
      ? normalized / 12.92
      : ((normalized + 0.055) / 1.055) ** 2.4;
  });

  return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
}

function blendHex(from: string, to: string, progress: number) {
  const fromChannels = hexChannels(from);
  const toChannels = hexChannels(to);
  const channels = fromChannels.map((channel, index) =>
    Math.round(channel + (toChannels[index] - channel) * progress),
  );

  return `#${channels.map((channel) => channel.toString(16).padStart(2, "0")).join("")}`;
}

function hexChannels(color: string) {
  const channels = color.slice(1);
  return [0, 2, 4].map((index) => Number.parseInt(channels.slice(index, index + 2), 16));
}
