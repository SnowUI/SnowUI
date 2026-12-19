import { getContext, setContext } from "svelte";
import { BUTTON_BACKGROUND_BLUR_CONTEXT_KEY } from "../keys";

export type ButtonBackgroundBlur = boolean;
type ButtonBackgroundBlurGetter = () => ButtonBackgroundBlur;

/** 在组件初始化时为后代有透明/半透明独立外壳的 Button 设置默认背景模糊策略；传 getter 可响应状态变化。 */
export function provideButtonBackgroundBlur(
    value: ButtonBackgroundBlur | ButtonBackgroundBlurGetter = true,
): void {
    setContext<ButtonBackgroundBlurGetter>(
        BUTTON_BACKGROUND_BLUR_CONTEXT_KEY,
        typeof value === "function" ? value : () => value,
    );
}

/** 仅供组件内部消费；没有 Provider 时默认不启用背景模糊。 */
export function useButtonBackgroundBlur(): ButtonBackgroundBlurGetter {
    return (
        getContext<ButtonBackgroundBlurGetter | undefined>(
            BUTTON_BACKGROUND_BLUR_CONTEXT_KEY,
        ) ?? (() => false)
    );
}
/*! @license SnowUI-Commercial-2.4.0 https://snowui.dev/LICENSE (../../LICENSE) — Proprietary, Copyright Byewind. */
