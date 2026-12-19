import { INPUT_REQUIRED_KEYFRAMES, INPUT_REQUIRED_TIMING } from "../motion/presets/input-required";

export function useRequiredFeedback(
    getInput: () => HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement | undefined,
    getSurface: () => HTMLElement | readonly HTMLElement[] | undefined,
    focus?: () => void,
) {
    $effect(() => {
        const input = getInput();
        const surface = getSurface();
        if (!input || !surface) return;
        let feedback: Animation[] = [];
        function stop() { feedback.forEach(animation => animation.cancel()); feedback = []; }
        function invalid() {
            if (!input!.validity.valueMissing) return;
            const first = input!.form
                ? Array.from(input!.form.elements).find(control => control.matches("input:invalid, textarea:invalid, select:invalid"))
                : input;
            if (first !== input) return;
            stop();
            if (focus) focus(); else input!.focus();
            if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
                const current = getSurface();
                const surfaces = Array.isArray(current) ? current : current ? [current as HTMLElement] : [];
                feedback = surfaces.map(target => {
                    const animation = target.animate(INPUT_REQUIRED_KEYFRAMES, INPUT_REQUIRED_TIMING);
                    animation.id = "snowui-required-feedback";
                    return animation;
                });
            }
        }
        input.addEventListener("invalid", invalid);
        input.addEventListener("input", stop);
        input.addEventListener("change", stop);
        input.addEventListener("blur", stop);
        input.form?.addEventListener("reset", stop);
        return () => {
            stop();
            input.removeEventListener("invalid", invalid);
            input.removeEventListener("input", stop);
            input.removeEventListener("change", stop);
            input.removeEventListener("blur", stop);
            input.form?.removeEventListener("reset", stop);
        };
    });
}
/*! @license SnowUI-Commercial-2.4.0 https://snowui.dev/LICENSE (../../LICENSE) — Proprietary, Copyright Byewind. */
