import blueStaticSource from "../assets/gradient-avatar/blue.svg?url";
import cyanStaticSource from "../assets/gradient-avatar/cyan.svg?url";
import greenStaticSource from "../assets/gradient-avatar/green.svg?url";
import redStaticSource from "../assets/gradient-avatar/red.svg?url";
import orangeStaticSource from "../assets/gradient-avatar/orange.svg?url";
import purpleStaticSource from "../assets/gradient-avatar/purple.svg?url";

// Shared capability: lightweight static gradient SVG lookup without pulling motion canvas runtime; consumers: Avatar, Gradient.
export type GradientVariant =
    | "blue"
    | "cyan"
    | "green"
    | "red"
    | "orange"
    | "purple";

export const GRADIENT_VARIANTS: readonly GradientVariant[] = [
    "blue",
    "cyan",
    "green",
    "red",
    "orange",
    "purple",
];

export const STATIC_GRADIENT_SOURCES: Record<GradientVariant, string> = {
    blue: blueStaticSource,
    cyan: cyanStaticSource,
    green: greenStaticSource,
    red: redStaticSource,
    orange: orangeStaticSource,
    purple: purpleStaticSource,
};

export function resolveGradientVariant(
    seed: string | number | undefined,
): GradientVariant {
    const normalizedSeed = String(seed ?? "").trim().toLowerCase();
    if (GRADIENT_VARIANTS.includes(normalizedSeed as GradientVariant)) {
        return normalizedSeed as GradientVariant;
    }

    let hash = 0;
    for (let index = 0; index < normalizedSeed.length; index += 1) {
        hash = (hash * 31 + normalizedSeed.charCodeAt(index)) | 0;
    }
    return (
        GRADIENT_VARIANTS[Math.abs(hash) % GRADIENT_VARIANTS.length] ??
        "blue"
    );
}

export function getStaticGradientSource(
    seed: string | number | undefined,
): string {
    return STATIC_GRADIENT_SOURCES[resolveGradientVariant(seed)];
}
/*! @license SnowUI-Commercial-2.4.0 https://snowui.dev/LICENSE (../../LICENSE) — Proprietary, Copyright Byewind. */
