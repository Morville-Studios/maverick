# ADR 0085 · Check requirements before game downloads

DS12-03 through DS12-05 and DS12-11 use an optional compatibility subpath. It imports only existing device scoring, reports and confidence helpers. Keep Three.js and the game out of the metadata request. Load the optional benchmark on player action. A missing result never prevents play. Accept only an explicitly reviewed game build and calibration version. The host owns the current display identity and may reject a stale suggestion. No uploads, persistent identifiers or automatic installation of provisional requirements.

Use independent measurements for minimum and recommended presets. Compare game revisions only when the engine, calibration version and scenario inputs match. Developers can remove the check and keep using version 1 requirements directly.
