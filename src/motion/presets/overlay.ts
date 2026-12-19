import type { MotionConfig } from "../../logic/motion-config";
import {
    MOTION_DURATION_STANDARD_APPEAR_MS,
    MOTION_DURATION_STANDARD_DISAPPEAR_MS,
    MOTION_EASING_STANDARD,
} from "../tokens";

export const DROPDOWN_OVERLAY_APPEAR_MOTION: MotionConfig = {
    opacity: [0, 1],
    duration: MOTION_DURATION_STANDARD_APPEAR_MS,
    easing: MOTION_EASING_STANDARD,
};

export const DROPDOWN_OVERLAY_DISAPPEAR_MOTION: MotionConfig = {
    opacity: [1, 0],
    duration: MOTION_DURATION_STANDARD_DISAPPEAR_MS,
    easing: MOTION_EASING_STANDARD,
};
/*! @license SnowUI-Commercial-2.4.0 https://snowui.dev/LICENSE (../../../LICENSE) — Proprietary, Copyright Byewind. */
