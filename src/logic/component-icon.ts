import type { Component } from "svelte";

export type ComponentIconWeight =
    | "regular"
    | "thin"
    | "light"
    | "bold"
    | "fill"
    | "duotone";

export interface ComponentIconRequest {
    name: string;
    weight: ComponentIconWeight;
    /** 既有显式资源 API 的可选提示；组件内置功能图标不得依赖它。 */
    collection?: string;
}

export interface ComponentIconRenderProps {
    size?: number | string;
    color?: string;
    weight?: ComponentIconWeight;
    class?: string;
    [key: string]: unknown;
}

export type ComponentIconComponent = Component<ComponentIconRenderProps>;
export type ComponentIconMap = Record<string, ComponentIconComponent | undefined>;
export type ComponentIconResolver = (
    request: ComponentIconRequest,
) => ComponentIconComponent | undefined;

export interface ComponentIconContext {
    resolve(request: ComponentIconRequest): ComponentIconComponent | undefined;
}

export const COMPONENT_ICON_CONTEXT_KEY = Symbol("COMPONENT_ICON_CONTEXT_KEY");

// Optional @snowui-design-system/resources child size bridge; shared Symbol creates no package dependency.
export const OPTIONAL_RESOURCE_ICON_CONTEXT_KEY = Symbol.for(
    "@snowui-design-system/resource-icon-context",
);

export function createComponentIconResolver(
    icons: ComponentIconMap,
): ComponentIconResolver {
    return ({ name }) => icons[name];
}
/*! @license SnowUI-Commercial-2.4.0 https://snowui.dev/LICENSE (../../LICENSE) — Proprietary, Copyright Byewind. */
