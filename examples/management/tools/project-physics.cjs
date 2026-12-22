// Generated from src/VisualPhysicsConfig.ts by sync-project-wizard-template.mjs
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isVisualPhysicsConfig = isVisualPhysicsConfig;
/** Check the visual scene subset of kinematic settings before attaching a body. */
function isVisualPhysicsConfig(input) {
    if (!input || typeof input !== 'object' || Array.isArray(input))
        return false;
    const prototype = Object.getPrototypeOf(input);
    if (prototype !== Object.prototype && prototype !== null)
        return false;
    return Object.entries(input).every(([key, value]) => {
        if (!Number.isFinite(value))
            return false;
        switch (key) {
            case 'vx':
            case 'vy':
            case 'gravityX':
            case 'gravityY': return true;
            case 'frictionX':
            case 'frictionY':
            case 'maxSpeedX':
            case 'maxSpeedY': return value >= 0;
            case 'bounce': return value >= 0 && value <= 1;
            case 'solidMask': return Number.isSafeInteger(value) && value >= 0 && value <= 0xffffffff;
            default: return false;
        }
    });
}
