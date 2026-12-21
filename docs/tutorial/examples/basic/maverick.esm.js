/******************************************************************************
Copyright (c) Microsoft Corporation.

Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY
AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM
LOSS OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR
OTHER TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR
PERFORMANCE OF THIS SOFTWARE.
***************************************************************************** */
/* global Reflect, Promise */

var extendStatics = function(d, b) {
    extendStatics = Object.setPrototypeOf ||
        ({ __proto__: [] } instanceof Array && function (d, b) { d.__proto__ = b; }) ||
        function (d, b) { for (var p in b) if (Object.prototype.hasOwnProperty.call(b, p)) d[p] = b[p]; };
    return extendStatics(d, b);
};

function __extends(d, b) {
    if (typeof b !== "function" && b !== null)
        throw new TypeError("Class extends value " + String(b) + " is not a constructor or null");
    extendStatics(d, b);
    function __() { this.constructor = d; }
    d.prototype = b === null ? Object.create(b) : (__.prototype = b.prototype, new __());
}

var __assign = function() {
    __assign = Object.assign || function __assign(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p)) t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};

function __awaiter(thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
}

function __generator(thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g;
    return g = { next: verb(0), "throw": verb(1), "return": verb(2) }, typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
}

function __spreadArray(to, from, pack) {
    if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
            if (!ar) ar = Array.prototype.slice.call(from, 0, i);
            ar[i] = from[i];
        }
    }
    return to.concat(ar || Array.prototype.slice.call(from));
}

var styles = "\n[data-maverick-shell] {\n  position:relative;display:flex;flex-direction:column;background:#080d15;color:#e9f4ff;\n  box-sizing:border-box;width:100%;height:100%;border:1px solid #344457;border-radius:10px;\n  font:500 14px/1.4 system-ui,sans-serif;overflow:hidden;color-scheme:dark;container-type:inline-size;\n}\n[data-maverick-shell][data-full] {position:fixed;inset:0;z-index:2147483646;border:none;border-radius:0;width:100%;height:100%}\n[data-maverick-shell] [data-maverick-bar] {background:#172333;display:flex;align-items:center;gap:8px;padding:4px 6px 4px 10px}\n[data-maverick-shell][data-full] [data-maverick-bar]{display:none}\n[data-maverick-shell] button,[data-maverick-shell] select {\n  font:inherit;color:inherit;cursor:pointer;background:#223347;border:1px solid #44576b;\n  padding:6px 10px;border-radius:6px;min-height:34px;white-space:nowrap\n}\n[data-maverick-shell] button:hover {background:#364b60}\n[data-maverick-shell] :focus-visible{outline:2px solid #73ead6;outline-offset:2px}\n[data-maverick-shell] [data-options]{position:absolute;z-index:10001;top:4px;left:6px;\n  font-weight:750;color:#8af0db;background:#142932ed;border-color:#35635e}\n[data-maverick-shell][data-full] [data-options]{left:max(10px,env(safe-area-inset-left));top:max(10px,env(safe-area-inset-top))}\n[data-maverick-shell] [data-title]{margin-left:110px;flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n[data-maverick-shell] [data-shortcut]{background:transparent;border-color:transparent;color:#c9d9e9}\n[data-maverick-shell] [data-shortcut]:hover{background:#304057}\n@container (max-width: 390px){[data-maverick-shell] [data-shortcut]{display:none}}\n[data-maverick-shell] [data-stage]{flex:1;min-height:0;display:grid;place-items:center;overflow:hidden;container-type:size}\n[data-maverick-shell] [data-surface]{isolation:isolate;position:relative;overflow:hidden;width:100%;height:100%}\n[data-maverick-shell] [data-surface]>canvas{display:block;border:none;box-sizing:border-box}\n[data-maverick-shell] dialog {font:inherit;color:inherit;box-sizing:border-box;width:min(360px,94vw);\n  max-height:90dvh;background:#142030;border:1px solid #42556d;border-radius:14px;padding:20px;\n  box-shadow:0 12px 60px #0008;overflow:auto}\n[data-maverick-shell] dialog::backdrop {background:#030912aa}\n[data-maverick-shell] dialog label {display:grid;grid-template-columns:1fr auto;align-items:center;gap:6px;margin:16px 0}\n[data-maverick-shell] dialog input {grid-column:1/-1;width:100%;accent-color:#75e2cf;margin:0}\n[data-maverick-shell] dialog output {color:#8af0db;font-variant-numeric:tabular-nums}\n[data-maverick-shell] dialog strong {font-size:18px}\n[data-maverick-shell] [data-row]{display:flex;align-items:center;justify-content:space-between;gap:6px}\n";
/** Mount a game in the returned surface. Dispose after unmounting the game. */
function mountGameShell(host, options) {
    var _a, _b, _c, _d, _e;
    if (options === void 0) { options = {}; }
    var doc = host.ownerDocument;
    var ratio = options.aspectRatio;
    if (ratio !== undefined && (!Number.isFinite(ratio) || ratio <= 0))
        throw RangeError('Invalid aspect ratio');
    var settings = { master: 1, music: 1, sfx: 1, renderScale: 1 };
    for (var _i = 0, _f = ['master', 'music', 'sfx']; _i < _f.length; _i++) {
        var bus = _f[_i];
        var volume = (_b = (_a = options.volumes) === null || _a === void 0 ? void 0 : _a[bus]) !== null && _b !== void 0 ? _b : 1;
        if (!Number.isFinite(volume) || volume < 0 || volume > 1)
            throw RangeError('Invalid ' + bus + ' volume');
        settings[bus] = volume;
    }
    var root = doc.createElement('div');
    root.dataset.maverickShell = '';
    var add = function (parent, tag, text) {
        if (text === void 0) { text = ''; }
        var el = doc.createElement(tag);
        el.textContent = text;
        parent.appendChild(el);
        return el;
    };
    var button = function (parent, label, text, click) {
        var el = add(parent, 'button', text);
        el.type = 'button';
        el.setAttribute('aria-label', label);
        el.title = label;
        el.onclick = click;
        return el;
    };
    add(root, 'style', styles);
    var launcher = button(root, 'Maverick options', 'Maverick ▾', open);
    launcher.dataset.options = '';
    launcher.setAttribute('aria-haspopup', 'dialog');
    var bar = add(root, 'div');
    bar.dataset.maverickBar = '';
    add(bar, 'span', (_c = options.title) !== null && _c !== void 0 ? _c : doc.title).dataset.title = '';
    button(bar, 'Audio settings', 'Audio', function () { var _a; open(); (_a = dialog.querySelector('input')) === null || _a === void 0 ? void 0 : _a.focus(); }).dataset.shortcut = '';
    button(bar, 'Graphics settings', 'Graphics', function () { open(); scale.focus(); }).dataset.shortcut = '';
    var maximize = button(bar, 'Maximize', '', toggle);
    maximize.style.cssText = 'width:42px;display:grid;place-items:center';
    add(maximize, 'span').style.cssText = 'border:1.5px solid currentColor;width:11px;height:10px';
    var stage = add(root, 'div');
    stage.dataset.stage = '';
    var surface = add(stage, 'div');
    surface.dataset.surface = '';
    if (ratio) {
        surface.style.setProperty('--maverick-aspect', String(ratio));
        surface.style.width = 'min(100%, 100cqh * var(--maverick-aspect))';
        surface.style.height = 'min(100%, 100cqw / var(--maverick-aspect))';
    }
    var dialog = add(root, 'dialog');
    dialog.setAttribute('aria-label', 'Maverick options');
    var heading = add(dialog, 'div');
    heading.dataset.row = '';
    add(heading, 'strong', 'Maverick options');
    button(heading, 'Close options', '×', function () { return dialog.close(); });
    var change = function (key, value) {
        var _a;
        settings[key] = value;
        (_a = options.onSettings) === null || _a === void 0 ? void 0 : _a.call(options, __assign({}, settings));
    };
    var _loop_1 = function (key) {
        var name_1 = { master: 'Master volume', music: 'Music', sfx: 'Sound effects' }[key];
        var label = add(dialog, 'label', name_1);
        var output = add(label, 'output');
        var input = add(label, 'input');
        input.type = 'range';
        input.setAttribute('aria-label', name_1);
        input.min = '0';
        input.max = '100';
        input.value = String(Math.round(settings[key] * 100));
        output.value = input.value + '%';
        input.oninput = function () {
            output.value = input.value + '%';
            change(key, input.valueAsNumber / 100);
        };
    };
    for (var _g = 0, _h = ['master', 'music', 'sfx']; _g < _h.length; _g++) {
        var key = _h[_g];
        _loop_1(key);
    }
    var store = options.storageKey && 'maverick.graphics.' + options.storageKey;
    var saved = {};
    if (store) {
        try {
            saved = JSON.parse((_e = (_d = doc.defaultView) === null || _d === void 0 ? void 0 : _d.localStorage.getItem(store)) !== null && _e !== void 0 ? _e : '{}') || {};
        }
        catch ( /* Storage can be disabled. */_j) { /* Storage can be disabled. */ }
    }
    var defaults = [];
    function applyGraphics(notify) {
        var _a, _b;
        if (notify === void 0) { notify = true; }
        if (settings.brightness !== undefined)
            surface.style.filter = settings.brightness === 100 ? '' : 'brightness(' + settings.brightness + '%)';
        if (settings.filter)
            surface.style.imageRendering = settings.filter;
        if (!notify)
            return;
        if (store) {
            var renderScale = settings.renderScale, shading = settings.shading, brightness = settings.brightness, shadows = settings.shadows, filter = settings.filter;
            try {
                (_a = doc.defaultView) === null || _a === void 0 ? void 0 : _a.localStorage.setItem(store, JSON.stringify({ scale: renderScale, shading: shading, brightness: brightness, shadows: shadows, filter: filter }));
            }
            catch ( /* Settings still work without storage. */_c) { /* Settings still work without storage. */ }
        }
        (_b = options.onSettings) === null || _b === void 0 ? void 0 : _b.call(options, __assign({}, settings));
    }
    function selector(key, label, initial, values, labels) {
        var _a;
        var select = add(add(dialog, 'label', label), 'select');
        select.setAttribute('aria-label', label);
        values.forEach(function (v, i) { return add(select, 'option', labels[i]).value = String(v); });
        var set = function (value) {
            settings[key] = value;
            select.value = String(value);
        };
        var prior = key === 'renderScale' ? saved.scale : saved[key];
        set((_a = values.find(function (value) { return value === prior; })) !== null && _a !== void 0 ? _a : initial);
        defaults.push(function () { return set(initial); });
        select.onchange = function () {
            var _a;
            set((_a = values[select.selectedIndex]) !== null && _a !== void 0 ? _a : initial);
            applyGraphics();
        };
        return select;
    }
    if (options.shading) {
        var modes = ['realistic', 'cel', 'anime'];
        if (options.shading === 'original')
            modes.unshift('original');
        selector('shading', 'Shading', options.shading, modes, modes.map(function (v) { return v === 'original' ? 'Original' : v === 'anime' ? 'Anime' : v === 'cel' ? 'Cel' : 'Realistic'; }));
    }
    var scale = selector('renderScale', 'Render scale', 1, [1, .8, .75, .65, .5], ['100%', '80%', '75%', '65%', '50%']);
    if (options.shadows !== undefined)
        selector('shadows', 'Shadows', options.shadows, [true, false], ['On', 'Off']);
    if (options.brightness !== undefined)
        selector('brightness', 'Brightness', options.brightness, [85, 100, 115], ['85%', '100%', '115%']);
    if (options.filter)
        selector('filter', 'Pixel filtering', options.filter, ['pixelated', 'auto'], ['Pixelated', 'Smooth']);
    button(dialog, 'Reset graphics', 'Reset graphics', function () {
        defaults.forEach(function (reset) { return reset(); });
        applyGraphics();
    }).style.marginBottom = '16px';
    applyGraphics(false);
    var row = add(dialog, 'div');
    row.dataset.row = '';
    add(row, 'span', 'Display mode');
    var mode = button(row, 'Fullscreen', 'Fullscreen', toggle);
    var fallback = false, disposed = false, pending = false, menu = false;
    var full = function () { return doc.fullscreenElement === root || fallback; };
    function refresh() {
        root.toggleAttribute('data-full', full());
        mode.textContent = full() ? 'Windowed' : 'Fullscreen';
        mode.setAttribute('aria-label', mode.textContent);
        mode.title = mode.textContent;
    }
    function focusGame() {
        var _a;
        if (!disposed)
            ((_a = surface.querySelector('canvas')) !== null && _a !== void 0 ? _a : launcher).focus({ preventScroll: true });
    }
    function open() {
        var _a;
        if (disposed || dialog.open)
            return;
        launcher.setAttribute('aria-expanded', 'true');
        dialog.showModal();
        menu = true;
        (_a = options.onMenuChange) === null || _a === void 0 ? void 0 : _a.call(options, true);
    }
    dialog.onclose = function () {
        var _a;
        if (dialog.open || !menu)
            return;
        launcher.setAttribute('aria-expanded', 'false');
        menu = false;
        (_a = options.onMenuChange) === null || _a === void 0 ? void 0 : _a.call(options, false);
        focusGame();
    };
    function setFullscreen(active) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        if (disposed || pending || active === full())
                            return [2 /*return*/];
                        pending = true;
                        _b.label = 1;
                    case 1:
                        _b.trys.push([1, , 11, 12]);
                        if (dialog.open)
                            dialog.close();
                        if (!active) return [3 /*break*/, 8];
                        _b.label = 2;
                    case 2:
                        _b.trys.push([2, 4, , 5]);
                        return [4 /*yield*/, root.requestFullscreen()];
                    case 3:
                        _b.sent();
                        return [3 /*break*/, 5];
                    case 4:
                        _b.sent();
                        fallback = !disposed;
                        return [3 /*break*/, 5];
                    case 5:
                        if (!(disposed && doc.fullscreenElement === root)) return [3 /*break*/, 7];
                        return [4 /*yield*/, doc.exitFullscreen()];
                    case 6:
                        _b.sent();
                        _b.label = 7;
                    case 7: return [3 /*break*/, 10];
                    case 8:
                        fallback = false;
                        if (!(doc.fullscreenElement === root)) return [3 /*break*/, 10];
                        return [4 /*yield*/, doc.exitFullscreen()];
                    case 9:
                        _b.sent();
                        _b.label = 10;
                    case 10: return [3 /*break*/, 12];
                    case 11:
                        pending = false;
                        refresh();
                        focusGame();
                        return [7 /*endfinally*/];
                    case 12: return [2 /*return*/];
                }
            });
        });
    }
    function toggle() { void setFullscreen(!full()).catch(refresh); }
    var escape = function (e) {
        if (fallback && !dialog.open && e.key === 'Escape') {
            e.preventDefault();
            e.stopPropagation();
            toggle();
        }
    };
    doc.addEventListener('fullscreenchange', refresh);
    doc.addEventListener('keydown', escape, true);
    host.appendChild(root);
    return {
        surface: surface,
        get settings() { return __assign({}, settings); }, get fullscreen() { return full(); },
        setFullscreen: setFullscreen,
        dispose: function () {
            var _a;
            if (disposed)
                return;
            disposed = true;
            doc.removeEventListener('fullscreenchange', refresh);
            doc.removeEventListener('keydown', escape, true);
            fallback = false;
            if (dialog.open)
                dialog.close();
            dialog.onclose = null;
            if (doc.fullscreenElement === root)
                void doc.exitFullscreen().catch(function () { });
            root.remove();
            if (menu)
                (_a = options.onMenuChange) === null || _a === void 0 ? void 0 : _a.call(options, false);
        }
    };
}

// A small bundled mark keeps the presenter usable while offline.
var mark = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsMAAA7DAcdvqGQAACIZSURBVHhe7Zt3XBbXtvf303novfdeBaQjvQsIUkR6ERCQIh0pGrFiw4IlGmONxt67sZeoiSb2HpWgRpNojMa6fjPvB2/u5ybknHvOPZ97zvt+zpvvf8+evWfWb81+1sxeew1jf/Inf/Inf/J/DX3GmAtjzI8x5s8Y688Ys2SMKfbt+O+GkrGR8Wc+voHPo2IS+MSUoXzCkHQ+fGA87+0X8NrK0uZbdXWV3L6D/p2o8fYZwF+5dpu/dutb/mb3d/ztnsfc+Rv3+K+v3uHHT5rOy2TSJ2pqahp9B/47oCQUCrtHtY3n73z/DCe/vo5TF27i9MVbOHjqAnYd+ZK27TsBZxd3XioVj+o7+O9A0LfhX4UKY2wIY8yk74HfIhYLq0zNrfgDR8/gzNW7OHDmEg6dvojDZy5i58HPsWbHIdp95EuMqKznRULRQ8aYrO85foM2YyyFMabV98C/mnATE7NrxcOreF//0MeMsaq+HRhj/RhjExhjT3Lyi3DxRjcdOXcVpy7ewukLN3Gk1wEHPseGXYdp2dpdNGveUujpGfKMsfW/Bsi+pOvqGd9LG5rH21jb3RMxlti3w78EBQWFejd3L75kRAM/cXIXrd+wgy8aXsGrqGkcYYx5iUSiaMbYXgNDU4oaGM8XlYzgd+w5RKfO36Azl27Rlds9uPPtI3zT/ZBOf32Ftuw7RtPnLqOJU+ehuLic/ANDeVsHF15RRfUoY2ywhoaSs0Ao2eLW35dfvnIdv//QaYyfPIt3cfXgpVLpmL72/VNRU1NbEBQcxZdVtfBpOWWIS8lFfctEOvb5Ocycs4DX1zfkTIzN+PqGVv6Lcxf4G3fv05HPv6I9h87QmUt3cKP7Me4/ekLfP/6RvuvpoatXbtChY2do8apt1DRmGuUOq6Sc/DKqbRrLDSuu5G1tnXgFuTKlpmbzJ06e406c/gqzFizD5M65aP5gMu83IIRXVlJe0tfOfwYiNTX11UPTc/kJHbO4IdmlGJiYhfiUPAzNLUfjuFk4cuo8rVu/jd+0fS/37aOn9Pz1Ozx/+RqHj5+hrplzaGJLG40vzKPFRRG0oyaADrWGYnu5P81JD6W27AyqLS1DcWEZFQyvoRHVLTRp+nzqmr+S65g6lz/95UXs2nuUFiz5FOOmz0dJTQuyS2tQ3TqBC4uI5dXV1Nf2hpu+Rv9vIdHT01+VOjSHnzh1LkZUN6O4oh5puaUYmjcCg1JzUVTRhNmLPsXmPcdx7NwVXLz1LY6eOotRraPh4+WNfrrqNMmV0cUPGD3fpU3ctRHEdS8g7rQ7PV3N6IsRDHnmAjhaWJB/2EAU14/F3KUbaPueIzhx+jy27jyEroWrqH3KPBSPbEHm8GoMyizC0PxSFJbVwdc/hLfQVvoy01ayr8BeeCTXTrh/iL1wW4CR6GNrZWGTiLFBfytY/1XkcunIgAFBfMuYycgrHknlta2ITUxFamoOsoZVI2t4DRWVN1Hr+Fn4+JPt2Lb3CJVWVkPH0BRiBRWYmlhgsI87pkYZYcMwHdpa5UwHJkfRoZkJ2FbjhU+Hm9HKdC3UBdnC2cEZqjrGkOoYwz0mmeZ8spmOn7qApZ9sRsesxShvmoCE/Cp4x+Uiq7CS/AaEUHxKDuXmlVKoiy2fYy3kO/2F/J4EEX9nmJD/sUrAX60U8ltyRHx7qPDnZCPB7r76/iYymSzf2NCITxuag7TsQmQNK4O9swc+238Mn65YTRERCTQ4oxSVjZPRNnYqnPt5kERBiQyMzMjBw4/sfYLIxtmNLO2dyM4njEILy6l6wQJM2bABSS1t5J+cTlaegTBxcIOlmy8cfUJg5uIDqZ4FBEb2lNU8EQtXbkRZ42T4Dq2EZWgelm8/Rrev3iB7GycKi0mimPAYzlhD5S1joiGMiZLM5IKp4brCa/P9RfybKgFxY4XEzxbxz+fLep8y/2OUlJVUetzdvfjMvBIKjoiFo7MHXbt+lziOo01rNyM0LA7BkQnQ1jEkDU1dsu/nSQ4e/qRr7UiKFg6kEBRL2q1TyXbvCfK9+wjNbzksIg5Jz17B7osrUJ27ipRyayB1DSQ1U3tYuAXAzi8KOhZOYEpacIjLgHvBeLjnd+Dg6asgcHT2i/Pk4tSfPH0CycvVjVdTlB7vY7dMJhJMaHAQcNQsBDoE4D4SoE+fvw+ZTDZFX0+Pj4xOgI1DP0pIGEpHT1+kM19dx8s3HC5dvoHIsHBiTEJmNs6wdHCDqp4JZM6+pJhSQvL6yaRS0w7lYRWkkVlEhmkF0M8ohMaQfCgOLYC0uB6yigkky20mqf9gkps7k5a5I3Rd/CEzciCmYE3RzR/izpNf8I7rvd5NLF25iZKTM8ncxIwsDA14FSV5dV+7GWNxlY5C7u00EdcrHhvYP+YAxpipXK7wwtLaltczNKOGxg9o0brd6FiwGg+++xEPfvgF3z99gTFjxkNVXRdKKprQdfKCVvRQUgqJI7GdC0n0zUhiYEliM0eSuPiT1D8aYkdvkpg7QWxoDaGRLYncgkghPIs0glJJbOFKTN2KmHMSjf70MDiOw9s3b/GOOCxbuRHN7Z0oLakmbSVFXltV+bVMJjP/jb36TjI2u8NfQD91iDhuvZhwVAF0We8fdoC1hqbmC//AEE5X14A65yympo55KGuehkMnv8aLV+/w/dOXvX8J7Nm1G45OrqSgbQZlcwdItQwhMbAimZ0HFL0jSR6WTIqpw0m9rBkKqUWQhAwmifMAkli7k1DPgoT6NiRxCCBmPAA6A6ux+XLP+/Ny9O69E+7e60F10yRUj5qE1rYOmBmZcoZ6+u9kMlGkHmNKMYbCDyYHCR53Nwl5fq2I5zZKQPuUQJ9rALes/jEHyGSytSHh0fyA4HCyt3ehj5ZvQEXrVDRMnIfOj9fjwXc/AODw9u1/GNl9r5tSh2SBCVUhNHaAzGkAZAEJpJRfR8q140i5fSbpL1lLKpMWkGL9BFLMrSFJYBKJ7PyJ6TsRU3TGgKoPcfa7X/DTk5/R3fMYPz9/BdA7fLJ6I6pHTUZ5/ThMmfYh+rt5w9bOiVdXVz9kJmeD0y2Er5dECfgD6UL+boWQo8kC0BwGWstAX4n+IQe4GJmYcelZhZyugQlSkzJo5fo9aJw0D+NnLcGcpRuwff8JPH78BK9fv8ODR0/f/yV+eslh+pyPILPxB+sfS5LEYhJlVJOoop1knctJe/0+Ek5ZDHHFOJIUNJAsu56Yawwx2wQqXbAPPc9e4cKl2zhx9jou3XyAnodPsHPnfkzt/BCjJ3ehrm0qOmYuRkJ8MlnZOMDZzp5XELKMXxdpAQYiNmOovvCXB3UCjlvNQPuE4M4o/88dIJVKP/EfEMoPjE8lJWV1TJk0HR+v2YHJc1ega+kGLF+/B1v2HsPxM5fom7sP8OjH57jR8xTX7z/DG46j3lWfS1wRWFAesdYuUt53mjy6H6P4+Rty6/mBFHefJFY9hVhEIWkOrMT8/efx47Ofcfv2PRz74irOXbuPG9/04OChY7Rw8WrMnrcMU2YvRtvE2Rg/dT7qymtIR0eXgry9eV0V+bnf2j5YT/Dg6VQhz+0VgDsjxs+TJfTb438PnsrKyq+ioxM4Z1cvMjc2w/bt+zB/2QZ0LVmHpet2Yeve4zjy+Xm63f2IuhYswZQZC/D46Ut8++QNbj96gRcchx+ev0bx9NXExq0g2ZnrZHqthwbceUw2V7tJ5dwtYnM3U//SKdh65Dy+OHsRR06ew6Wrt/Hto2f46usrKMzOp7179mHf/iNYuXoz5n/0CaZ0LkLHrI/x8dwFsDPUo0BPTziZGfU+55N6DTdnwsq9GQKeO8jAXZLQLwtF/GQb9ne9BxgwxgqNLax3+YVE/BIZE89HRsaTgaEJxQ/wo88Pn8S6rfuxav0ubNtzFMdPncfVG910t/s+JaemITEpG2PHTkP3wx/x0xsOd394hUcv8T42rNh/jrSWHKLgH37BxxxH+a/ektrhC5SyYDtt2HIAy1ZuwZJV27B++0FcvtWDL09/gbTYQeRq44B1a9ah+85dHD5wGJs3bcfijz55/zTYveoTinEyIxdrS4r2duNcrYxf2SlLd8/0Yz9xOwXg7qoRv0HGT3MTfO+hwn43Q/6Aqqp6mY9/4E/Dqhv4urEdfGPbRD49Zzh5ePtDS1OL2ouyadnsebR7zyEcPX4WJ059javXvsHrN++wfu16cnHpj5EjapGbOQx11a04f/EGfn73H07o/ukNiONw7eFThO+7DOvbP5DFubvUvPEg5s9fgaaxMzFhxkfonLcKh06ex+4t25E9MAYZEZEU5+eH3KxcvH7+DDcuXsDJw0exa8tu2rtjH+a1NWF08gB4GGlQdlB/ak0I5FcNlPJvNynw3I9+xG3V5hZ6C17KGfMM0Gc1fTX/DnV1rdN5xeX8sLIaRMYkwss3GD4DwsjNw5cstNXooxFJtLJrIU2ZOJ1OHj+Db3se4enTn8BxQGn+MDg69sPohmaMq2+h8txCVBVW4PiRU3hBHLqfvMbN71/i6RsOz1+8RtuJa2hYtA5N1W3IL21EWW07qlunY+O2g9iwZAmKYqOoPGEgdRYPRW50IOysHOjG5Yt4+fMT3LtxHRdPn8HM0a2YUV2KPU3RFGKiQMP7G9HeREbcIWPi3haA22HCfezDYCgUpvXqC9CV9AbJv4qinoFBd2j0IN4nIJyCwgdSQHAEfP2D4dDPk4Lt9WhFSSx9sf8ArflkI61YsoauXLn5fmqf/+IMRXp7QV9Xj3R19NA5bjwWTZ6E1opKtIyoxq4N2/Dkl3e4++QNrj98ge/fcPTkwUPkZRYhZWghsvIrkFvWjOWrtuKTmdNRGR+BDzKTaEtLIdUkeEJTRZmsrexp6qTJ798Jnj1+QLsWz8OcplocWLGILo4JpFp7Rsdz2Dvu6zDiMBZYb0Lb4xS4EMP3kd+xr9i/hJWlheWrQYlpfEBwRG9mhgKCwigwMAROTm40Kt6O9jRl0J5PVtHFr67Qxcs36cbNOwDeYWprMyK8PUlNVYMYE5KWnhE6RrfRptnTaX5bC2Y0NGLT8tX4/skL9DwjdD99R9dv3aPUIXlISMp6n1P4cOEKrJw4GqPT4jCnYAiOTSnDqOxgCIUCkogk5O/hSYnhEfT9/XvoOX+MPt+6Gmf3bcG13cvx3ThnfD+REfddPXGvptLLxVpYHCTHYFcruJrq8CpSNrCv2L+Et7WlFT8oMZkLCougoNAICg+PRHhoONyszLG+2InOzmzC9DHjseLDZfRDzwM8uHcPJw4cQFZcDDy8AomJZCSSqxITKZJM04TGjx5NX66eT1tmjMWy9iZsXjAXD3se4Nk7jm7dvU8JSZkUm5xPH85egBUt1ejMTcK6kVm4MK8C9blhYCIpCRVUiIkVKMDVCSHubrR77XJwrx7g5bNu/HjhEB7ODAY2WYF7MxXctyXoaWKYE6BGQz0sKdbbFW5WJrxcypL7iv1LhDjYWPI56alIiIulmOhoxEZGICooGCluhngwL4bOzGnD6MqRVFZSg/axHVi2eCW6pnTSoIgYMrd1JSZRJomaLkm0TIgp6xFTNkJjfR16dn2Es4vHYu+cMdj94Qw8+OYW3b3/mFIzh2NR52ysaanEshEZODCmAN+urKeqrDBiIjkJNAxJomUEJlclNytjSh7gjdktlbh5ZDt69i3Gq1UBoDNR4J63gvZ50MEUhtr+ukhyt6RYDwfE+3v13jxeKnqfSf6bhLnamvPjS4agJHkg5SdEUs6gSCT6e2FiohW4/Y20fnQ1cpKSkZVThPT8coxsbEddVQNioxOhoW1ITFmHpHrmJDbvD+GAHLB+0WBKxqisrsGb00vo8faJdHHVRDqxbBrdPneC1i9ciOV1JVhfPwxfdpbj0ZYWFKdHEVPQJOYcQiIbH5Ia20CqqUsm2ipUEtKPJmTF4dasLHq20hbc/Qxwd9LArTKm0+lqlGiihIFuloh0d6SA/q4YFB6GfrbWvQ5I6Cv2D4jFLMjJ0phfVBvDrW4eSF0lkdQ2NAqZnvbYWe8G7ngHJhTlIzk+kZJTMhE/OB3VtW3IKRwJz6BYEihqkEjbjGSmjiS28YMweyrkB+4Q6xdJTMuasmtb8Pb6Rrw7M52+OziXvvtyJw4umIxNY0bg8oI6+nH3GBSkRIApaJGkoIUkXTshsAmEzNqVNA2NoCFXxJhgI5xr1AX3pSe47xPB7XJD93hr7GhIoqVDfSjaUpU87G0oyNsHoUEhNDAkmLc0MuDFYrHnrzIV+sj+L9TUmIaWqtIJKz01PjvAmJ9T6EorqoJRN8CcvlkYSD1bxlNJUhJSEpIoZfAQJCUMQWNNCyLTS0i/nx8JlLRIYmBNEs9IEnomEotqg8t9QLljDTETN2KGLoipasXz706D69mH199+gS/XzMWdDR347sAsDEkIB9M0BLMOJb1j35Dyh1tJ5BJGOl4DyNlID6N8hHi0XAvcIxdwp5zxdLY1dpX6oWVILKoz0mhTbT5lOOuSnYUl+Tg7c44WZry2uuobZWXFWb/ZbMnpI/sPiMViYbmKRHxbV0mBXIzVqdpPk17tzaADM5upYFAssgcnI3twKsqz8tBc20zeAzNIzdACInV9iE2dIIvJIcW6GcS8R8J483XE3HkGFtdAAhsfYibu8B/xAT18cg/c20f46dw2XDuxlgIGxZNA14SYUzApV80lk+5fiKWPJO2AOKoaFo5zHWrgbhmD+9oYl5sVsSnXGZ15yagYHIOixHhU5ebRrglNNDXaFiYaqtBQlJGyTLxWSSLp3Zz5TwRS2e/XCv8dmnKx4I6VioybnGBC3MlazBtZjOLEOJSnpaIiLQ1zmurRWFYG5wHRJFZUh0TDABJzZ0gDkiEbs5wE4eUQ5CyksIdvYLL9LLGIMmLOgcQcgmBXOR0Pfn6By5fOwiwlD8zcmQTeMSTO+4Csb78kwdz15B/ihZ3jTcBdMQN30ww3Jiij3k2ANCcDpIX4ojItBbnx8RiWkoLKzCxsnDgWu8uC4Kwj5+UySe+OVF9iAkLi/661gKqNmnB7oqkYxhJGKxoD6O2BiZgyLBN1GckYk5+BScOysWFKO0amp8DRqR8J5aok1dDvzeyQ0MoTwrgiCJLLwLzSIBuzAW6vONgcvU6CtGZi/ilgflmwmrEVxvUzwXxiweILiY2aQ3ZXniBm5w7Ma7UH95kquMuauDtfHeMGSOCtLoa6RExeViYU4uuFEfn5KEgdgorMTLTk52Hd5PG4OzODS7aX94oM7iuKCaR75y/d+DcdoOulIzw120/Me+uIeTNFMV1bMxT3t07CtII0TCzMwNyKfGxuq8TuznZUxoXCTF+XFFS1SUnXhCTaxpAY2ULkGgzRpCUQD2sHC8iHuHoB3K59R+Y9P5P93nOk0rkKbNqnYDNXQenjLdA8ep3CLl2k5QdG4vkOxfdL13vrHNCZaoYgEw2YaqpBW12F1JXkZGliAg9Pn/ezr214McYWF6Kzogybpo3D008bMT1ah5cwVtBHl5utZxj37Je3/60DNPx1heeODxLw2VYingnEW5OcNJ+/u9jAfbW0DXNKs7CopghbWobT420z8NnUWlSEe0BZUQmq2oakbWYPRS0DkutbkMzKhaRxhZCuOkaivAZi/ROJpTRBad1RDHz4hIpfAxNecKh6yiHj5nlsPl4J7rgmuMMMtyZL0Vg7EI7FNdC3ticzA20y1FInDV19qGhoUe+izMfLnybU1WLdpHZ0VY/AitZaHOgai2cH5uN4oztvp8jW/FaYQKS8rGPZNv7i/Ud/NSEi6acmOHolR8B3+Qp5kUA0vTcX0JJoAe7xHO7zrmasrMvHgY5qurVxFj6eUI+JGaHIC7AhoViBNHUMyMjBA9qWztTrBGUzO1Kx6UfKcdmkMH4JiTtWQDi4hFjCCGIN80i2bA9qD6/FnkNDgANK4HYwnJ2kjNLBLtCrHguVlpnQ8/SHmpEZqekZkpq2HnRMbaCmbUAKCnIaFBqJ1OgYzG8fjcPzptD+aaNwfuUEPP9yHX5cm84PspZ09+7p9ApTZMxAzcrjRUDnRl6UNekvzwAjqeCjU3lC/kGhgLdTEl3pbdNkrHp9ewzPfb+Gzs2tp6urxtHZT2dQXX4mBTg5kJ2RAWmrqpCKsur7vQB9czuy8Y8hXTt3UtU2IF0bR6hZOpCCfxxJmmeTxoqD5LHkU6qYkEqnV1iA28aAtQwbx9th0JAoaKWVQ9w6D/IJc6AaMhCqxpakom9Cihq60HXsDwM7N9LQ1icFuRJpqavD1swMHo7OmFJTiju7FuGHA/Px/OIucBfGcQ0Rmr1CvXt1aCkoj1JIqOJZ5gc8c4r8owNEjKXODhXyXKeQa+8v6O0Q29vupCDcenH7JJ778TCeHF9MG2aNoaGhgeRtY0FGWuoQCwUw1jckRxsHUtPUIW09Y7L1CYPX8CZYhkaTmpYBSXQsYWhiibQAE6yZ60c440DcYWVwR/rjzIlJGHrkMFS2fQ7Zwo2k0bGQ1HPKSM3GCRoOrlC26Qe5lglp+w+EWdhg6Jnbvb+GqpoWqatrQi6TwdrYCD4OdhiZmYhbB1eBe3ET3ItdWFXnzCv9WrOgoWl0VWbg9KNA0WC+mIn/UHegmGgouP1mioB/0yLgkwwEN35tl0RZa915+egM/+z+ZeqoKqKBLg7kYmpASjIJ5BIxtNVUoK+pgYSYeHJxdCMDfSOytLAjt5RCRJY2IDXcHV1ZctzpEoPbJwK3ToAjDcpUVZlAEau2ofDSfYSfukhWC1eQTkkNaQwIJ3UrR1IzsYaSliHk/YOhM30RzNtmQd8jEHq9M0LLkNx9AuHi4g4VJWXIpBJoq6rA08YcGcE+2L9yHjjuGS5vLuZd5GxnrxC5qqqnEmN6v5f9KxqMZaxJFfLcWgFejhbyyQaC99O/t3StPiWUnty+wNemJJKvtRkZqCqRkkRIplpqZKKlDjNdbZgZGsHVzpma8oZRrKsThvtoYUmOInV/qEHcNhG4LQq42KGOiREyBNsYQNfWDSp+0aQZkwqVtEKoRaeQhnsAqTu4k4qVI6kaWZCKvhmp9POHetMMOH1+iVyHV5GxrTtUDSzJ2ScYqbnDYWRsDhNj0978A9RVVUhdrgB7YwM+vr8T1k4Zh7d31/GDnVQfMcaUf6tXlDiyt3jjv/BRFq240y7iuZ0C4hYLuI0JQr4/Y6N7S16mFGXwozLSyFBDjSRCUW82laRCGTnoaFGgsRZiLLVQ6qNLs5PV6eokHeLW64Bbw8AtZXSjTURzEjWoOH4AuXoFkIaTL2m4+UHHzQsa9v2g7OYLlcgEqPmEoFe8qo0zadi7k5aTN2n7RJB+UjFpJBeRduBAMolKJ3XPUPINT8TocTPg6uYNB8d+sLVzIGsbe7I2MyUNJTmvIBLwptpqfIi1Cb95xihuYl7YH94HRCm1i3/7mwWoibc9nijkueMiwiEJcVsZrjUyflEY4yf7ySnZmNEgA0aZtkIqchFSW4iQNhVL6fZ0OV4ul4DbJAC3juHpbAF9VinDjhpflHqYkaOWBpmaWJGRuQ0Zu3uTVVwaOQyrhkvrFHKZv5zCNu9GycmvMWDjDvLqnEue1c1wyy2HbXgSabsHkoaLD9Ts+kPR0o2kTv40uLEdk2fOh/+AcDg4ucPL2x/e3n7k5eZGelqavW9+25UVFIIVJII5qgqS1z4Wxnx5pCtvoqU27neC+2IiFJZtShHx3D4Rx91SI+5bO+K+9eb4uyE8d9oW3Alj4j7XJ+6kHsefVOW5EzJwOxXweJEcR0bKMX2gIjIdNSjMwhCexoYIc+2HxqIiCguOeB+xdcxsyNTRlZydXeDh5we/9AIkdi1G+5mz+OzhQzSePkXDuuZQbM4weAdHwNbNG3q2/aBp5QKZoTW0nbwpo24MdUyfRxFRg+DlHwz/oDB4+wYgNCwSFsZGvFwmPdG7g/2fmpSlUnsFiWi2ua7GS3MD3UO/V/xHxL6qghUfDxLzD+Yo8O/2G/H81348fymWf3eiP//zFmP+zhx1/lCtIr9siPinEf2ElGihSsEWxrDSN4apoSlsrG3h7+qEKB83RAUGIiYihprqm2h4aQV5+AaSqakFRbvY0ihvTawcLMaydB3srnDBha5EbKvyxMfpeliRqoAyN0242TuQnpkNGTv1h+/gdORVN1NsUgY5uHhSeHQsogYmIDQyBkEh4YiMjoeLSz9eKhat7CvqPVKpja6upm/f5r+IJmNRCZqCaSMd2ZY2T7b3g/5sR5UtW5quwcbFSFieFmOejAlzNJSUuFAXW7i79CNPTy/yCwhCRGQUYuMGYVBiCpKHZGJwWjalDM2lhlHj0LVgKdXUjUJGfDwmRprStVYh/bRagncnY8Ddmgx8EYtXWxXQPY5hQrAuIgKCkZSaRZmFZRSZkEYurj7k5OpJvgEhCI+OQ2RMPCKi4xAdOwix8YlISEjm9XR1X77fB/lnoyQVr4gL8OUzh6QhMCTiv4wYnIL0zBykZ2Yjp6CYaupaqW1sB9onzED9qDGor29GS00TFkzowOopHTjYOQqXPirDo70NuLOmBmdnlWLN6GrMGtOG6mEFiB44CP29/OHu6UfB4bEUHhWPmLjB7+9+3KBkxCemUHxCMmJiB6G4qBQxEVG8TCLq7Gvv/zpqSrJ2WwtzPn1oJp+TV0wJg9OQlp6NrKx85BUUo7GpmSZP7KCggGAkD07hpk3rxIRJ01BeUYvU1Cxkp2ViVEUVutrHYHXXTNqxcjkWTu/EpKZGjCwsxJDUdMRHRiEmPAq9AsPCo+Ds7Ias7GFUMqKaklLTkZqWicysXKSlZ6GgsAQZQzN4W3NzXklJqa6vvf8UxELhB/q6unzy4BS+srKB8gvKkF9QRmPbJ9HU8eMpwMePV5TLealUxpubW/OREdF8ako6CgvLkJdXjJKiEpSXlKG6tBz1I+tQWlyGwmHFKCgoRkHRCGRk5lN4cATn5u7J6+rqvT+XlbUDX11Vg7Fj2ik3rxAFhcWoGllDQ9LSeQMDfV4sFrb1tfOfikQoTFdVVn4WFhbJt7aN4+bO/ZBam0bB2d6BV1JShkQiGi8UCjOkUukeuVzxrVyuyPdzdUN17SgML63EiPJqVFRUo7KqBmVlFRgxohLlFdUoGT6CtLW0eRUVFV5RUfGCglTaIJdJxsvlcjI0MORLh5dS1+wutLa0ISYqmtdQV30mFArT+9r3L0EiYc5SqeRof3d3flhuLm9ibNpbtnpaLP5Dja+9SCRYqq2lw1dX16NxVBtqahtQNbIW1SPrUFVVg5rqBoz9YDwNTU3nJGLJi9465N9WgIvFYn8FBdkpHW1dPjUllffy9OJlUumx3uXK7y/1r0cgFgtHyaTSM4oKCk2MMWHfDr+iLpPKfs7Jzudnz+rqjRWobxiFuvom1NU1YvTosZg1s4u8PH14sVi0vO/gXxEpKiq2yGSyM2KxsLnvwf/nEYkEi318fPltW3Zg3vyFmDt3ARZ8uBBdXfOwbNlydHbO5nS0dXrT172f0vz70ZuX19PT41OTkviS4hK+srySr64ayRcOK+KHpqXzAf4DeDUVldN9x/1boaysXCoUCrdKJNLTMonsskQiuyaVyr4SCsWfScXihbq66r0fU/1/Q2+Q+6dVd//Jn/zJn/w1/g8uJtfIUQhaDwAAAABJRU5ErkJggg==';
var LoadingScreen = /** @class */ (function () {
    function LoadingScreen(options) {
        var _this = this;
        this.options = options;
        this.restorePosition = '';
        this.remaining = 0;
        this.listening = false;
        this.clock = function () {
            var _a, _b;
            var now = performance.now();
            if (_this.visibleSince !== undefined)
                _this.remaining = Math.max(0, _this.remaining - (now - _this.visibleSince));
            _this.visibleSince = document.hidden ? undefined : now;
            clearTimeout(_this.timer);
            if (!_this.remaining) {
                (_a = _this.update) === null || _a === void 0 ? void 0 : _a.call(_this);
                (_b = _this.release) === null || _b === void 0 ? void 0 : _b.call(_this);
                _this.release = undefined;
                _this.stopClock();
            }
            else if (!document.hidden)
                _this.timer = setTimeout(_this.clock, Math.ceil(_this.remaining));
        };
    }
    LoadingScreen.prototype.stopClock = function () {
        if (this.listening)
            document.removeEventListener('visibilitychange', this.clock);
        this.listening = false;
        if (this.frame !== undefined)
            cancelAnimationFrame(this.frame);
        this.frame = undefined;
        this.visibleSince = undefined;
        clearTimeout(this.timer);
    };
    LoadingScreen.prototype.start = function (boot, retry, back) {
        var _this = this;
        var _a, _b, _c, _d;
        var parent = this.options.target;
        if (!parent || typeof document === 'undefined')
            return Promise.resolve();
        this.parent = parent;
        (_a = this.release) === null || _a === void 0 ? void 0 : _a.call(this);
        this.release = undefined;
        if (!boot)
            clearTimeout(this.timer);
        var shell = parent.querySelector(':scope > [data-maverick-loading]');
        var started = Number(shell === null || shell === void 0 ? void 0 : shell.dataset.started);
        var original = ((_b = shell === null || shell === void 0 ? void 0 : shell.querySelector('img')) === null || _b === void 0 ? void 0 : _b.src) || ((_d = (_c = shell === null || shell === void 0 ? void 0 : shell.shadowRoot) === null || _c === void 0 ? void 0 : _c.querySelector('img')) === null || _d === void 0 ? void 0 : _d.src) || mark;
        if (!this.root) {
            this.restorePosition = parent.style.position;
            if (getComputedStyle(parent).position === 'static')
                parent.style.position = 'relative';
        }
        var root = this.root = shell || document.createElement('div');
        root.dataset.maverickLoading = '';
        if (!shell)
            parent.appendChild(root);
        root.style.cssText = 'position:absolute;inset:0;z-index:2147483646;overflow:hidden;display:grid;place-items:center;color:#edfaff;font:14px system-ui;text-align:center;pointer-events:auto';
        root.style.background = 'radial-gradient(ellipse,#162f42,#050811 70%)';
        if (this.options.background && CSS.supports('color', this.options.background)) {
            root.style.backgroundColor = this.options.background;
            root.style.backgroundImage = 'none';
        }
        var accent = this.options.accent;
        root.style.setProperty('--accent', accent && CSS.supports('color', accent) ? accent : '#29e5ff');
        var shadow = root.shadowRoot || root.attachShadow({ mode: 'open' });
        shadow.innerHTML = "<style>\n      section{width:min(72%,440px);position:relative}\n      section:before,section:after{content:\"\";position:absolute;top:-70vh;bottom:-70vh;width:3px;transform:skew(-24deg);background:var(--accent);left:-15%;box-shadow:-14px 0 0 9px #24c5ff22}\n      section:after{left:115%;background:#ff9137;box-shadow:14px 0 0 9px #ff913722}\n      img{max-width:100%;max-height:30vh;object-fit:contain}\n      strong{font:italic 900 clamp(20px,4vw,42px) system-ui;letter-spacing:.08em}\n      p{font:700 14px monospace;text-transform:uppercase;letter-spacing:.28em;overflow-wrap:anywhere}\n      aside{height:5px;overflow:hidden;transform:skew(-24deg);background:#344653;margin-bottom:10px}\n      i{display:block;width:35%;height:100%;background:linear-gradient(90deg,var(--accent),white,#ff9336);animation:slide 1.25s ease-in-out infinite alternate}\n      @keyframes slide{to{transform:translateX(185%)}}\n      @media(prefers-reduced-motion:reduce){i{animation:none;width:100%}}\n      button{font:inherit;padding:9px 18px;margin:4px;color:white;background:#162b43;border:1px solid var(--accent);cursor:pointer}\n    </style><section><img alt=\"Maverick\"><strong hidden>MAVERICK</strong><p role=\"status\"></p><aside><i></i></aside><span></span><div><button>Retry</button><button>Back</button></div></section>";
        var img = shadow.querySelector('img');
        var text = shadow.querySelector('p');
        var buttons = shadow.querySelectorAll('button');
        var controls = shadow.querySelector('div');
        controls.hidden = true;
        root.replaceChildren();
        buttons[0].onclick = retry;
        buttons[1].onclick = back;
        var lateLogo = function () {
            if (_this.options.logo) {
                img.hidden = false;
                shadow.querySelector('strong').hidden = true;
                img.alt = _this.options.logoAlt || 'Game logo';
                img.src = _this.options.logo;
            }
        };
        img.onerror = function () {
            if (img.src !== mark) {
                img.src = mark;
                img.alt = 'Maverick';
            }
            else {
                img.hidden = true;
                shadow.querySelector('strong').hidden = false;
            }
        };
        img.src = original;
        root.style.visibility = boot ? 'visible' : 'hidden';
        if (!boot)
            this.timer = setTimeout(function () { root.style.visibility = 'visible'; }, 150);
        this.update = function () {
            var _a, _b, _c;
            if (!_this.remaining && _this.options.logo && img.getAttribute('src') === original)
                lateLogo();
            var state = _this.current;
            var failed = (state === null || state === void 0 ? void 0 : state.phase) === 'failed';
            controls.hidden = !failed;
            buttons[1].hidden = boot || ((_a = state === null || state === void 0 ? void 0 : state.error) === null || _a === void 0 ? void 0 : _a.stage) === 'commit';
            if (failed) {
                root.style.visibility = 'visible';
                buttons[0].textContent = ((_b = state === null || state === void 0 ? void 0 : state.error) === null || _b === void 0 ? void 0 : _b.stage) === 'commit' ? 'Restart' : 'Retry';
            }
            text.textContent = failed ? 'Unable to load' : _this.options.label || 'Loading';
            shadow.querySelector('aside').hidden = failed;
            shadow.querySelector('span').textContent = failed ? ((_c = state === null || state === void 0 ? void 0 : state.error) === null || _c === void 0 ? void 0 : _c.assetId) || 'Please try again' :
                (state === null || state === void 0 ? void 0 : state.total) && state.completed < state.total ? state.completed + ' / ' + state.total : (state === null || state === void 0 ? void 0 : state.phase) === 'preparing' ? 'Preparing' : '';
        };
        if (boot && !this.options.quickPlay && !this.remaining && !this.current) {
            this.remaining = 5000;
            if (Number.isFinite(started) && started >= 0 && started <= performance.now() && !document.hidden)
                this.visibleSince = started;
            this.frame = requestAnimationFrame(function () {
                _this.listening = true;
                document.addEventListener('visibilitychange', _this.clock);
                _this.clock();
            });
        }
        this.update();
        return this.remaining ? new Promise(function (resolve) { _this.release = resolve; }) : Promise.resolve();
    };
    LoadingScreen.prototype.attach = function (target) { this.options.target = target; };
    LoadingScreen.prototype.hide = function () {
        clearTimeout(this.timer);
        if (this.root)
            this.root.style.visibility = 'hidden';
    };
    LoadingScreen.prototype.show = function (state) { var _a; this.current = state; (_a = this.update) === null || _a === void 0 ? void 0 : _a.call(this); };
    LoadingScreen.prototype.close = function () {
        var _a, _b;
        this.stopClock();
        (_a = this.release) === null || _a === void 0 ? void 0 : _a.call(this);
        this.release = undefined;
        this.remaining = 0;
        (_b = this.root) === null || _b === void 0 ? void 0 : _b.remove();
        if (this.parent)
            this.parent.style.position = this.restorePosition;
        this.root = this.parent = this.update = undefined;
    };
    return LoadingScreen;
}());

var LoadingError = /** @class */ (function (_super) {
    __extends(LoadingError, _super);
    function LoadingError(stage, assetId, reason) {
        var _this = _super.call(this, 'Loading ' + stage + (assetId ? ' (' + assetId + ')' : '')) || this;
        _this.stage = stage;
        _this.assetId = assetId;
        _this.reason = reason;
        _this.name = 'LoadingError';
        Object.setPrototypeOf(_this, LoadingError.prototype);
        return _this;
    }
    return LoadingError;
}(Error));
var LoadingBatch = /** @class */ (function () {
    /** @internal */
    function LoadingBatch(add, scope) {
        this.add = add;
        this.scope = scope;
    }
    LoadingBatch.prototype.image = function (id, url, optional) {
        if (optional === void 0) { optional = false; }
        this.add({ id: id, url: url, optional: optional, kind: 'image', scope: this.scope });
    };
    LoadingBatch.prototype.audio = function (id, url, optional) {
        if (optional === void 0) { optional = false; }
        this.add({ id: id, url: url, optional: optional, kind: 'audio', scope: this.scope });
    };
    LoadingBatch.prototype.json = function (id, url, optional) {
        if (optional === void 0) { optional = false; }
        this.add({ id: id, url: url, optional: optional, kind: 'json', scope: this.scope });
    };
    LoadingBatch.prototype.font = function (id, url, optional) {
        if (optional === void 0) { optional = false; }
        this.add({ id: id, url: url, optional: optional, kind: 'font', scope: this.scope });
    };
    LoadingBatch.prototype.task = function (id, task, optional, dispose) {
        if (optional === void 0) { optional = false; }
        this.add({ id: id, url: '', kind: 'task', task: task, optional: optional, dispose: dispose, scope: this.scope });
    };
    LoadingBatch.prototype.manifest = function (data) {
        var versioned = function (url) {
            if (!data.version || /^(data|blob):/.test(url))
                return url;
            var _a = url.split('#'), path = _a[0], hash = _a[1];
            return path + (path.includes('?') ? '&' : '?') + encodeURIComponent(data.cacheBustParam || 'v') + '=' + encodeURIComponent(data.version) + (hash ? '#' + hash : '');
        };
        for (var _i = 0, _a = Object.keys(data.images || {}); _i < _a.length; _i++) {
            var id = _a[_i];
            this.image(id, versioned(data.images[id]));
        }
        for (var _b = 0, _c = Object.keys(data.sounds || {}); _b < _c.length; _b++) {
            var id = _c[_b];
            this.audio(id, versioned(data.sounds[id]));
        }
    };
    return LoadingBatch;
}());
var empty = { phase: 'idle', target: '', stage: '', completed: 0, total: 0, requestId: 0, warnings: [] };
var shared = '';
/** Standalone managed launch for custom hosts, also used by Game.launch. */
var LoadingSession = /** @class */ (function () {
    function LoadingSession(options, adapter) {
        if (options === void 0) { options = {}; }
        var _a, _b;
        this.options = options;
        this.adapter = adapter;
        this.state = empty;
        this.listeners = new Set();
        this.entries = new Map();
        this.next = 0;
        this.boot = true;
        this.disposed = false;
        this.committed = false;
        this.limit = (_a = options.concurrency) !== null && _a !== void 0 ? _a : 4;
        this.timeout = (_b = options.timeoutMs) !== null && _b !== void 0 ? _b : 30000;
        if (!Number.isInteger(this.limit) || this.limit < 1 || this.limit > 64 || !Number.isFinite(this.timeout) || this.timeout <= 0)
            throw new RangeError('Invalid loading budget');
        this.screen = new LoadingScreen(options);
    }
    /** @internal */
    LoadingSession.prototype.attach = function (target) { this.screen.attach(target); };
    /** @internal */
    LoadingSession.prototype.revealTransition = function () { this.screen.hide(); };
    Object.defineProperty(LoadingSession.prototype, "snapshot", {
        get: function () { return this.state; },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(LoadingSession.prototype, "busy", {
        get: function () { return !!this.pending; },
        enumerable: false,
        configurable: true
    });
    LoadingSession.prototype.has = function (id) { return this.entries.has(id); };
    LoadingSession.prototype.get = function (id) {
        var entry = this.entries.get(id);
        if (!entry)
            throw new Error('Asset unavailable: ' + id);
        return entry.value;
    };
    LoadingSession.prototype.subscribe = function (listener) {
        var _this = this;
        this.listeners.add(listener);
        listener(this.state);
        return function () { _this.listeners.delete(listener); };
    };
    LoadingSession.prototype.emit = function (change) {
        var _this = this;
        var state = this.state = Object.freeze(__assign(__assign({}, this.state), change));
        this.screen.show(state);
        this.listeners.forEach(function (listener) {
            if (_this.state === state) {
                try {
                    listener(state);
                }
                catch (error) {
                    console.error(error);
                }
            }
        });
    };
    LoadingSession.prototype.release = function (item, value) {
        var _a;
        if (item.kind === 'task')
            (_a = item.dispose) === null || _a === void 0 ? void 0 : _a.call(item, value);
        else if (this.adapter)
            this.adapter.release(item.kind, item.id, value);
        else if (item.kind === 'font')
            document.fonts.delete(value);
    };
    LoadingSession.prototype.drop = function (id, entry) {
        this.entries.delete(id);
        try {
            this.release(entry.item, entry.value);
        }
        catch (error) {
            console.error(error);
        }
    };
    /** Release a scene after its exit hooks have finished. */
    LoadingSession.prototype.releaseScene = function (id) {
        var _this = this;
        if (!id)
            return;
        this.entries.forEach(function (entry, key) {
            if (entry.scopes.delete(id) && !entry.scopes.size)
                _this.drop(key, entry);
        });
    };
    LoadingSession.prototype.load = function (item, signal, pulse) {
        return __awaiter(this, void 0, void 0, function () {
            var font, image, response;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (item.task)
                            return [2 /*return*/, item.task(signal, pulse)];
                        if (this.adapter)
                            return [2 /*return*/, this.adapter.load(item.kind, item.id, item.url, signal, pulse)];
                        if (!(item.kind === 'font')) return [3 /*break*/, 2];
                        return [4 /*yield*/, new FontFace(item.id, 'url(' + JSON.stringify(item.url) + ')').load()];
                    case 1:
                        font = _a.sent();
                        if (!signal.aborted)
                            document.fonts.add(font);
                        return [2 /*return*/, font];
                    case 2:
                        if (!(item.kind === 'image')) return [3 /*break*/, 4];
                        image = new Image();
                        image.src = item.url;
                        return [4 /*yield*/, image.decode()];
                    case 3:
                        _a.sent();
                        return [2 /*return*/, image];
                    case 4: return [4 /*yield*/, fetch(item.url, { signal: signal })];
                    case 5:
                        response = _a.sent();
                        if (!response.ok)
                            throw Error('HTTP ' + response.status);
                        return [2 /*return*/, item.kind === 'json' ? response.json() : response.arrayBuffer()];
                }
            });
        });
    };
    LoadingSession.prototype.run = function (target, declare, commit, common) {
        var _this = this;
        var _a, _b;
        if (commit === void 0) { commit = function () { }; }
        if (this.disposed || !target || this.committed || this.state.phase === "ready" || ((_a = this.state.error) === null || _a === void 0 ? void 0 : _a.stage) === "commit")
            throw Error('Invalid loading request');
        var boot = this.boot;
        var previous = this.abandon;
        (_b = this.pending) === null || _b === void 0 ? void 0 : _b.abort();
        previous === null || previous === void 0 ? void 0 : previous();
        var controller = this.pending = new AbortController();
        var signal = controller.signal;
        var requestId = ++this.next;
        var valid = function () { return !signal.aborted && _this.pending === controller; };
        var check = function () { if (!valid())
            throw new LoadingError('cancelled'); };
        var fresh = new Set();
        this.entries.forEach(function (entry, id) { if (!entry.scopes.size)
            fresh.add(id); });
        var rejectStale = function () { return fresh.forEach(function (id) {
            var entry = _this.entries.get(id);
            if (entry && !entry.scopes.size)
                _this.drop(id, entry);
        }); };
        this.abandon = rejectStale;
        var cancel = function () {
            var _a;
            if (!valid() || _this.committed || _this.state.phase === 'ready' || ((_a = _this.state.error) === null || _a === void 0 ? void 0 : _a.stage) === 'commit')
                return;
            controller.abort();
            rejectStale();
            _this.pending = _this.abandon = undefined;
            _this.screen.close();
            _this.emit({ phase: 'cancelled', stage: 'cancelled' });
        };
        var retry = function () {
            var _a;
            if (!valid() || _this.state.phase !== 'failed' || ((_a = _this.state.error) === null || _a === void 0 ? void 0 : _a.stage) === 'commit')
                throw Error('Request cannot retry');
            _this.abandon = undefined;
            return _this.run(target, declare, commit, common);
        };
        var gate = this.screen.start(boot, function () { var _a; if (((_a = _this.state.error) === null || _a === void 0 ? void 0 : _a.stage) === 'commit')
            location.reload();
        else
            retry(); }, cancel);
        var items = new Map();
        var owners = new Map();
        var sealed = false;
        var add = function (item) {
            var _a;
            if (sealed || !item.id || (!item.task && !item.url))
                throw new LoadingError('declaration', item.id);
            if (item.url && (_this.options.baseURL || typeof document !== 'undefined'))
                item.url = new URL(item.url, _this.options.baseURL || document.baseURI).href;
            var prior = items.get(item.id) || ((_a = _this.entries.get(item.id)) === null || _a === void 0 ? void 0 : _a.item);
            if (prior && (prior.kind !== item.kind || prior.url !== item.url || (item.task && prior.scope !== item.scope)))
                throw new LoadingError('conflict', item.id);
            if (!owners.has(item.id))
                owners.set(item.id, new Set());
            owners.get(item.id).add(item.scope);
            if (!items.has(item.id) || !item.optional)
                items.set(item.id, item);
        };
        this.emit(__assign(__assign({}, empty), { target: target, requestId: requestId, phase: 'loading', stage: 'declaration' }));
        var perform = function () { return __awaiter(_this, void 0, void 0, function () {
            var _i, _a, _b, hook, scope, result, groups, list, cursor, worker, results, failure, error_1;
            var _this = this;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        check();
                        for (_i = 0, _a = [[common, shared], [declare, target]]; _i < _a.length; _i++) {
                            _b = _a[_i], hook = _b[0], scope = _b[1];
                            result = hook === null || hook === void 0 ? void 0 : hook(new LoadingBatch(add, scope));
                            if (result && typeof result.then === 'function') {
                                sealed = true;
                                void Promise.resolve(result).catch(function () { });
                                throw new LoadingError('asynchronous declaration');
                            }
                        }
                        sealed = true;
                        groups = new Map();
                        items.forEach(function (item) {
                            var key = item.kind + ':' + (item.kind === 'task' || item.kind === 'font' ? item.id : item.url);
                            if (!groups.has(key))
                                groups.set(key, []);
                            groups.get(key).push(item);
                        });
                        list = Array.from(groups.values());
                        this.emit({ total: list.length, stage: 'assets' });
                        cursor = 0;
                        worker = function () { return __awaiter(_this, void 0, void 0, function () {
                            var _loop_1, this_1;
                            var _this = this;
                            var _a, _b;
                            return __generator(this, function (_c) {
                                switch (_c.label) {
                                    case 0:
                                        _loop_1 = function () {
                                            var group, item, cached, value, task_1, timer_1, finished_1, abort_1, value, error_2, source, _i, group_1, alias, value;
                                            return __generator(this, function (_d) {
                                                switch (_d.label) {
                                                    case 0:
                                                        check();
                                                        group = list[cursor++];
                                                        item = group.find(function (it) { return !it.optional; }) || group[0];
                                                        if (item.url && item.kind !== 'font' && !this_1.entries.has(item.id)) {
                                                            cached = Array.from(this_1.entries.values()).find(function (e) { return e.item.kind === item.kind && e.item.url === item.url; });
                                                            if (cached) {
                                                                value = ((_a = this_1.adapter) === null || _a === void 0 ? void 0 : _a.alias) ? this_1.adapter.alias(item.kind, cached.item.id, item.id, cached.value) : cached.value;
                                                                this_1.entries.set(item.id, { item: item, value: value, scopes: new Set() });
                                                                fresh.add(item.id);
                                                            }
                                                        }
                                                        if (!!this_1.entries.has(item.id)) return [3 /*break*/, 5];
                                                        task_1 = new AbortController();
                                                        finished_1 = false;
                                                        abort_1 = function () { return task_1.abort(); };
                                                        signal.addEventListener('abort', abort_1);
                                                        _d.label = 1;
                                                    case 1:
                                                        _d.trys.push([1, 3, 4, 5]);
                                                        return [4 /*yield*/, new Promise(function (resolve, reject) {
                                                                task_1.signal.addEventListener('abort', function () { return reject(new LoadingError(signal.aborted ? 'cancelled' : 'timeout', item.id)); }, { once: true });
                                                                var pulse = function () {
                                                                    clearTimeout(timer_1);
                                                                    if (!finished_1 && !task_1.signal.aborted)
                                                                        timer_1 = setTimeout(abort_1, _this.timeout);
                                                                };
                                                                pulse();
                                                                _this.load(item, task_1.signal, pulse).then(function (result) {
                                                                    if (task_1.signal.aborted)
                                                                        _this.release(item, result);
                                                                    else
                                                                        resolve(result);
                                                                }, reject);
                                                            })];
                                                    case 2:
                                                        value = _d.sent();
                                                        if (!valid()) {
                                                            this_1.release(item, value);
                                                            check();
                                                        }
                                                        this_1.entries.set(item.id, { item: item, value: value, scopes: new Set() });
                                                        fresh.add(item.id);
                                                        return [3 /*break*/, 5];
                                                    case 3:
                                                        error_2 = _d.sent();
                                                        check();
                                                        if (!item.optional)
                                                            throw error_2 instanceof LoadingError ? error_2 : new LoadingError('asset', item.id, error_2);
                                                        this_1.emit({ warnings: __spreadArray(__spreadArray([], this_1.state.warnings, true), [item.id], false) });
                                                        return [3 /*break*/, 5];
                                                    case 4:
                                                        finished_1 = true;
                                                        clearTimeout(timer_1);
                                                        signal.removeEventListener('abort', abort_1);
                                                        return [7 /*endfinally*/];
                                                    case 5:
                                                        check();
                                                        source = this_1.entries.get(item.id);
                                                        for (_i = 0, group_1 = group; _i < group_1.length; _i++) {
                                                            alias = group_1[_i];
                                                            if (!source || this_1.entries.has(alias.id))
                                                                continue;
                                                            value = ((_b = this_1.adapter) === null || _b === void 0 ? void 0 : _b.alias) ? this_1.adapter.alias(alias.kind, item.id, alias.id, source.value) : source.value;
                                                            this_1.entries.set(alias.id, { item: alias, value: value, scopes: new Set() });
                                                            fresh.add(alias.id);
                                                        }
                                                        this_1.emit({ completed: this_1.state.completed + 1 });
                                                        return [2 /*return*/];
                                                }
                                            });
                                        };
                                        this_1 = this;
                                        _c.label = 1;
                                    case 1:
                                        if (!(cursor < list.length)) return [3 /*break*/, 3];
                                        return [5 /*yield**/, _loop_1()];
                                    case 2:
                                        _c.sent();
                                        return [3 /*break*/, 1];
                                    case 3: return [2 /*return*/];
                                }
                            });
                        }); };
                        return [4 /*yield*/, Promise.all(Array.from({ length: Math.min(list.length, this.limit) }, function () { return worker().then(function () { return undefined; }, function (error) { return error; }); }))];
                    case 1:
                        results = _c.sent();
                        check();
                        failure = results.find(Boolean);
                        if (failure)
                            throw failure;
                        this.emit({ phase: 'preparing', stage: 'commit' });
                        check();
                        this.committed = true;
                        _c.label = 2;
                    case 2:
                        _c.trys.push([2, 4, 5, 6]);
                        return [4 /*yield*/, commit(signal)];
                    case 3:
                        _c.sent();
                        return [3 /*break*/, 6];
                    case 4:
                        error_1 = _c.sent();
                        throw new LoadingError('commit', undefined, error_1);
                    case 5:
                        this.committed = false;
                        return [7 /*endfinally*/];
                    case 6:
                        check();
                        owners.forEach(function (scopes, id) { return scopes.forEach(function (scope) { var _a; return (_a = _this.entries.get(id)) === null || _a === void 0 ? void 0 : _a.scopes.add(scope); }); });
                        this.emit({ phase: 'ready', stage: 'presentation' });
                        return [4 /*yield*/, gate];
                    case 7:
                        _c.sent();
                        check();
                        this.boot = false;
                        this.pending = this.abandon = undefined;
                        this.screen.close();
                        this.emit({ phase: 'active', stage: 'active' });
                        return [2 /*return*/];
                }
            });
        }); };
        var ready = Promise.resolve().then(perform).catch(function (error) {
            check();
            _this.entries.forEach(function (entry, id) { if (!entry.scopes.size)
                fresh.add(id); });
            var failure = error instanceof LoadingError ? error : new LoadingError('declaration', undefined, error);
            _this.emit({ phase: 'failed', stage: failure.stage, error: failure });
            throw failure;
        });
        // The presenter can own retry even when a caller only observes snapshots.
        void ready.catch(function () { });
        return { ready: ready, cancel: cancel, retry: retry };
    };
    LoadingSession.prototype.dispose = function () {
        var _this = this;
        var _a;
        if (this.disposed)
            return;
        this.disposed = true;
        (_a = this.pending) === null || _a === void 0 ? void 0 : _a.abort();
        if (this.pending)
            this.emit({ phase: 'cancelled', stage: 'cancelled' });
        this.pending = this.abandon = undefined;
        this.screen.close();
        this.entries.forEach(function (entry, id) { return _this.drop(id, entry); });
        this.listeners.clear();
    };
    return LoadingSession;
}());

/**
 * Appends or replaces a cache-busting query parameter on an asset or endpoint URL.
 * Special URIs (`data:`, `blob:`, `about:`, `javascript:`) are returned unchanged,
 * and URL hash fragments (`#...`) are preserved.
 *
 * @param url - Relative or absolute asset/endpoint URL.
 * @param token - Cache-busting version/build token (if omitted or empty, returns `url` unchanged).
 * @param paramName - Query parameter name (default `'v'`).
 */
function appendCacheBust(url, token, paramName) {
    if (paramName === void 0) { paramName = 'v'; }
    if (!token)
        return url;
    if (/^(data|blob|about|javascript):/i.test(url))
        return url;
    var hashIndex = url.indexOf('#');
    var base = hashIndex >= 0 ? url.slice(0, hashIndex) : url;
    var hash = hashIndex >= 0 ? url.slice(hashIndex) : '';
    var queryIndex = base.indexOf('?');
    var pathPart = queryIndex >= 0 ? base.slice(0, queryIndex) : base;
    var queryPart = queryIndex >= 0 ? base.slice(queryIndex + 1) : '';
    var encodedKey = encodeURIComponent(paramName);
    var encodedVal = encodeURIComponent(token);
    if (!queryPart) {
        return "".concat(pathPart, "?").concat(encodedKey, "=").concat(encodedVal).concat(hash);
    }
    var pairs = queryPart.split('&').filter(function (p) { return p.length > 0; });
    var replaced = false;
    var updated = pairs.map(function (pair) {
        var eq = pair.indexOf('=');
        var key = eq >= 0 ? pair.slice(0, eq) : pair;
        if (key === encodedKey || decodeURIComponent(key) === paramName) {
            replaced = true;
            return "".concat(encodedKey, "=").concat(encodedVal);
        }
        return pair;
    });
    if (!replaced) {
        updated.push("".concat(encodedKey, "=").concat(encodedVal));
    }
    return "".concat(pathPart, "?").concat(updated.join('&')).concat(hash);
}

/** 2D world camera supporting pan, zoom, rotation, bounds clamping, target follow, shake, and frustum culling. */
var Camera2D = /** @class */ (function () {
    /**
     * Creates a 2D camera.
     * @param config - Viewport size and initial camera transform settings.
     */
    function Camera2D(config) {
        var _a, _b, _c, _d, _e;
        this._shakeIntensity = 0;
        this._shakeRemaining = 0;
        this._shakeOffset = { x: 0, y: 0 };
        this.viewportWidth = config.viewportWidth;
        this.viewportHeight = config.viewportHeight;
        this.x = (_a = config.x) !== null && _a !== void 0 ? _a : config.viewportWidth / 2;
        this.y = (_b = config.y) !== null && _b !== void 0 ? _b : config.viewportHeight / 2;
        this.zoom = Math.max(0.01, (_c = config.zoom) !== null && _c !== void 0 ? _c : 1);
        this.rotation = (_d = config.rotation) !== null && _d !== void 0 ? _d : 0;
        this.bounds = config.bounds;
        this.followLerp = Math.min(1, Math.max(0, (_e = config.followLerp) !== null && _e !== void 0 ? _e : 1));
        this.clampToBounds();
    }
    Object.defineProperty(Camera2D.prototype, "ShakeOffset", {
        /** Current screen-shake offset in world pixels. */
        get: function () {
            return this._shakeOffset;
        },
        enumerable: false,
        configurable: true
    });
    /**
     * Triggers a timed camera shake effect.
     * @param intensity - Maximum shake amplitude in world pixels.
     * @param durationSeconds - Shake duration in seconds.
     */
    Camera2D.prototype.shake = function (intensity, durationSeconds) {
        this._shakeIntensity = Math.max(0, intensity);
        this._shakeRemaining = Math.max(0, durationSeconds);
    };
    /**
     * Updates target-following, bounds clamping, and active shake timers.
     * @param timeDelta - Simulation step duration in seconds.
     */
    Camera2D.prototype.update = function (timeDelta) {
        var _a, _b, _c, _d;
        if (this.followTarget) {
            var targetX = (_b = (_a = this.followTarget.Config.pos) === null || _a === void 0 ? void 0 : _a.x) !== null && _b !== void 0 ? _b : 0;
            var targetY = (_d = (_c = this.followTarget.Config.pos) === null || _c === void 0 ? void 0 : _c.y) !== null && _d !== void 0 ? _d : 0;
            var t = this.followLerp >= 1 ? 1 : 1 - Math.pow(1 - this.followLerp, Math.max(1, timeDelta * 60));
            this.x += (targetX - this.x) * t;
            this.y += (targetY - this.y) * t;
        }
        this.clampToBounds();
        if (this._shakeRemaining > 0) {
            this._shakeRemaining = Math.max(0, this._shakeRemaining - timeDelta);
            if (this._shakeRemaining === 0) {
                this._shakeOffset = { x: 0, y: 0 };
            }
            else {
                this._shakeOffset = {
                    x: (Math.random() * 2 - 1) * this._shakeIntensity,
                    y: (Math.random() * 2 - 1) * this._shakeIntensity,
                };
            }
        }
    };
    /** Clamps camera center so the visible view stays inside `bounds` (when configured). */
    Camera2D.prototype.clampToBounds = function () {
        if (!this.bounds) {
            return;
        }
        var halfW = this.viewportWidth / (2 * this.zoom);
        var halfH = this.viewportHeight / (2 * this.zoom);
        var minX = this.bounds.x + halfW;
        var maxX = this.bounds.x + this.bounds.width - halfW;
        var minY = this.bounds.y + halfH;
        var maxY = this.bounds.y + this.bounds.height - halfH;
        if (minX <= maxX) {
            this.x = Math.min(maxX, Math.max(minX, this.x));
        }
        else {
            this.x = this.bounds.x + this.bounds.width / 2;
        }
        if (minY <= maxY) {
            this.y = Math.min(maxY, Math.max(minY, this.y));
        }
        else {
            this.y = this.bounds.y + this.bounds.height / 2;
        }
    };
    /**
     * Converts a world-space coordinate into logical screen/canvas pixels.
     * @param world - World-space coordinate.
     */
    Camera2D.prototype.worldToScreen = function (world) {
        var dx = world.x - (this.x + this._shakeOffset.x);
        var dy = world.y - (this.y + this._shakeOffset.y);
        var cos = Math.cos(this.rotation);
        var sin = Math.sin(this.rotation);
        var rx = dx * cos - dy * sin;
        var ry = dx * sin + dy * cos;
        return {
            x: rx * this.zoom + this.viewportWidth / 2,
            y: ry * this.zoom + this.viewportHeight / 2,
        };
    };
    /**
     * Converts a logical screen/canvas pixel coordinate into world space.
     * @param screen - Screen-space coordinate in logical pixels.
     */
    Camera2D.prototype.screenToWorld = function (screen) {
        var sx = (screen.x - this.viewportWidth / 2) / this.zoom;
        var sy = (screen.y - this.viewportHeight / 2) / this.zoom;
        var cos = Math.cos(-this.rotation);
        var sin = Math.sin(-this.rotation);
        return {
            x: sx * cos - sy * sin + (this.x + this._shakeOffset.x),
            y: sx * sin + sy * cos + (this.y + this._shakeOffset.y),
        };
    };
    /**
     * Returns `true` if a world-space rectangle overlaps the camera's visible axis-aligned view.
     * @param rect - World-space bounding rectangle.
     */
    Camera2D.prototype.isVisible = function (rect) {
        var halfW = this.viewportWidth / (2 * this.zoom);
        var halfH = this.viewportHeight / (2 * this.zoom);
        var absCos = Math.abs(Math.cos(this.rotation));
        var absSin = Math.abs(Math.sin(this.rotation));
        var boundHalfW = halfW * absCos + halfH * absSin;
        var boundHalfH = halfW * absSin + halfH * absCos;
        var cx = this.x + this._shakeOffset.x;
        var cy = this.y + this._shakeOffset.y;
        var viewLeft = cx - boundHalfW;
        var viewRight = cx + boundHalfW;
        var viewTop = cy - boundHalfH;
        var viewBottom = cy + boundHalfH;
        return (rect.x <= viewRight &&
            rect.x + rect.width >= viewLeft &&
            rect.y <= viewBottom &&
            rect.y + rect.height >= viewTop);
    };
    return Camera2D;
}());

var DEFAULT_CONFIG$5 = {
    xOffset: 0,
    yOffset: 0,
    width: 10,
    height: 10,
    color: '#0f0',
};
/** Axis-aligned bounding box whose world coordinates track its owning `GameElement`. */
var CollisionBox = /** @class */ (function () {
    /**
     * Creates a collision box bound to a `GameElement`.
     * @param element - Owning element.
     * @param config - Box offsets, dimensions, and debug color.
     */
    function CollisionBox(element, config) {
        this.element = element;
        this.config = __assign(__assign({}, DEFAULT_CONFIG$5), config);
    }
    Object.defineProperty(CollisionBox.prototype, "XOffset", {
        /** Horizontal offset from the element's origin in logical pixels. */
        get: function () {
            return this.config.xOffset;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(CollisionBox.prototype, "Color", {
        /** Debug outline stroke color. */
        get: function () {
            return this.config.color;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(CollisionBox.prototype, "YOffset", {
        /** Vertical offset from the element's origin in logical pixels. */
        get: function () {
            return this.config.yOffset;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(CollisionBox.prototype, "Height", {
        /** Box height in logical pixels. */
        get: function () {
            return this.config.height;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(CollisionBox.prototype, "Width", {
        /** Box width in logical pixels. */
        get: function () {
            return this.config.width;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(CollisionBox.prototype, "XPos", {
        /** Left edge X coordinate in world/canvas space. */
        get: function () {
            return this.element.getWorldPosition().x + this.config.xOffset;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(CollisionBox.prototype, "X2Pos", {
        /** Right edge X coordinate in world/canvas space. */
        get: function () {
            return this.element.getWorldPosition().x + this.config.xOffset + this.config.width;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(CollisionBox.prototype, "YPos", {
        /** Top edge Y coordinate in world/canvas space. */
        get: function () {
            return this.element.getWorldPosition().y + this.config.yOffset;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(CollisionBox.prototype, "Y2Pos", {
        /** Bottom edge Y coordinate in world/canvas space. */
        get: function () {
            return this.element.getWorldPosition().y + this.config.yOffset + this.config.height;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(CollisionBox.prototype, "OneWay", {
        /** Whether this box acts as a top-only one-way platform. */
        get: function () {
            return Boolean(this.config.oneWay);
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(CollisionBox.prototype, "Slope", {
        /** Optional slope direction (`'left' | 'right'`). */
        get: function () {
            return this.config.slope;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(CollisionBox.prototype, "Radius", {
        /** Optional circle collider radius in logical pixels. */
        get: function () {
            return this.config.radius;
        },
        enumerable: false,
        configurable: true
    });
    return CollisionBox;
}());

function boxesOverlap(a, b) {
    var ra = a.Radius;
    var rb = b.Radius;
    if (ra !== undefined && rb !== undefined) {
        var ax = a.XPos + a.Width / 2;
        var ay = a.YPos + a.Height / 2;
        var bx = b.XPos + b.Width / 2;
        var by = b.YPos + b.Height / 2;
        var dx = ax - bx;
        var dy = ay - by;
        var rSum = ra + rb;
        return dx * dx + dy * dy <= rSum * rSum;
    }
    if (ra !== undefined) {
        return circleIntersectsAABB(a.XPos + a.Width / 2, a.YPos + a.Height / 2, ra, b);
    }
    if (rb !== undefined) {
        return circleIntersectsAABB(b.XPos + b.Width / 2, b.YPos + b.Height / 2, rb, a);
    }
    return (a.XPos <= b.X2Pos &&
        a.X2Pos >= b.XPos &&
        a.YPos <= b.Y2Pos &&
        a.Y2Pos >= b.YPos);
}
function circleIntersectsAABB(cx, cy, r, box) {
    var closestX = Math.max(box.XPos, Math.min(cx, box.X2Pos));
    var closestY = Math.max(box.YPos, Math.min(cy, box.Y2Pos));
    var dx = cx - closestX;
    var dy = cy - closestY;
    return dx * dx + dy * dy <= r * r;
}
/** Collection of `CollisionBox` instances attached to a `GameElement` with bitmask layer/mask filtering. */
var CollisionSets = /** @class */ (function () {
    /** Creates an inactive, empty collision set on layer `1` matching all layers. */
    function CollisionSets(layer, mask) {
        if (layer === void 0) { layer = 1; }
        if (mask === void 0) { mask = 0xffffffff; }
        this.ownedBoxes = new Map();
        this.boxes = [];
        this.isActive = false;
        this.layer = layer;
        this.mask = mask;
    }
    Object.defineProperty(CollisionSets.prototype, "Active", {
        /** Whether this collision set participates in collision checks. */
        get: function () {
            return this.isActive;
        },
        /** Enables or disables collision checks for this set. */
        set: function (val) {
            this.isActive = val;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(CollisionSets.prototype, "Boxes", {
        /** Registered `CollisionBox` instances in this set. */
        get: function () {
            return this.boxes;
        },
        enumerable: false,
        configurable: true
    });
    /**
     * Appends a `CollisionBox` to this collision set.
     * @param cbox - Collision box to add.
     */
    CollisionSets.prototype.addBox = function (cbox) {
        this.boxes.push(cbox);
    };
    /** Replaces only boxes installed by `owner`, preserving script boxes, other owners and callbacks. */
    CollisionSets.prototype.replaceOwnedBoxes = function (owner, next) {
        var _a;
        var _b;
        var previous = (_b = this.ownedBoxes.get(owner)) !== null && _b !== void 0 ? _b : [];
        for (var _i = 0, next_1 = next; _i < next_1.length; _i++) {
            var box = next_1[_i];
            if (this.boxes.includes(box) && !previous.includes(box))
                throw new Error('Collision box is already owned by another source.');
        }
        for (var _c = 0, previous_1 = previous; _c < previous_1.length; _c++) {
            var box = previous_1[_c];
            var index = this.boxes.indexOf(box);
            if (index >= 0)
                this.boxes.splice(index, 1);
        }
        (_a = this.boxes).push.apply(_a, next);
        if (next.length)
            this.ownedBoxes.set(owner, __spreadArray([], next, true));
        else
            this.ownedBoxes.delete(owner);
    };
    /** Returns `true` if `this` and `other` have compatible `layer`/`mask` bitmasks. */
    CollisionSets.prototype.canCollideWith = function (other) {
        return (this.layer & other.mask) !== 0 && (other.layer & this.mask) !== 0;
    };
    /**
     * Checks whether any box in this set overlaps any box on `element2` using AABB intersection
     * and bitmask filtering. Returns `false` if either set has `Active === false`.
     * @param element2 - Target element to test against.
     */
    CollisionSets.prototype.collidesWithElement = function (element2) {
        var other = element2.Config.collisions;
        if (!this.isActive || !(other === null || other === void 0 ? void 0 : other.Active) || !this.canCollideWith(other)) {
            return false;
        }
        var otherBoxes = other.Boxes;
        for (var i = 0; i < this.boxes.length; i++) {
            for (var j = 0; j < otherBoxes.length; j++) {
                if (boxesOverlap(this.boxes[i], otherBoxes[j])) {
                    return true;
                }
            }
        }
        return false;
    };
    return CollisionSets;
}());

/** Uniform-grid spatial hash for fast broad-phase AABB queries. */
var SpatialHash = /** @class */ (function () {
    /**
     * Creates a spatial hash with uniform square cells.
     * @param cellSize - Cell width/height in logical pixels (default `64`).
     */
    function SpatialHash(cellSize) {
        if (cellSize === void 0) { cellSize = 64; }
        this._cells = new Map();
        this._cellSize = Math.max(8, cellSize);
    }
    SpatialHash.prototype.clear = function () {
        this._cells.clear();
    };
    /** Inserts an element's active `CollisionBox` bounds into overlapping grid cells. */
    SpatialHash.prototype.insert = function (element) {
        var col = element.Config.collisions;
        if (!(col === null || col === void 0 ? void 0 : col.Active))
            return;
        for (var i = 0; i < col.Boxes.length; i += 1) {
            var b = col.Boxes[i];
            var minX = Math.floor(b.XPos / this._cellSize);
            var maxX = Math.floor(b.X2Pos / this._cellSize);
            var minY = Math.floor(b.YPos / this._cellSize);
            var maxY = Math.floor(b.Y2Pos / this._cellSize);
            for (var cy = minY; cy <= maxY; cy += 1) {
                for (var cx = minX; cx <= maxX; cx += 1) {
                    var key = "".concat(cx, ",").concat(cy);
                    var bucket = this._cells.get(key);
                    if (!bucket) {
                        bucket = new Set();
                        this._cells.set(key, bucket);
                    }
                    bucket.add(element);
                }
            }
        }
    };
    /** Returns unique candidate elements intersecting `rect`. */
    SpatialHash.prototype.queryRect = function (rect) {
        var minX = Math.floor(rect.x / this._cellSize);
        var maxX = Math.floor((rect.x + rect.width) / this._cellSize);
        var minY = Math.floor(rect.y / this._cellSize);
        var maxY = Math.floor((rect.y + rect.height) / this._cellSize);
        var result = new Set();
        for (var cy = minY; cy <= maxY; cy += 1) {
            for (var cx = minX; cx <= maxX; cx += 1) {
                var bucket = this._cells.get("".concat(cx, ",").concat(cy));
                if (bucket) {
                    var items = Array.from(bucket);
                    for (var i = 0; i < items.length; i += 1) {
                        result.add(items[i]);
                    }
                }
            }
        }
        return Array.from(result);
    };
    return SpatialHash;
}());
/** Broad-phase + narrow-phase collision system dispatching `enter`, `stay`, and `exit` events. */
var CollisionSystem = /** @class */ (function () {
    function CollisionSystem(cellSize) {
        if (cellSize === void 0) { cellSize = 64; }
        this._activePairs = new Map();
        this._instanceIds = new WeakMap();
        this._nextId = 1;
        this._spatial = new SpatialHash(cellSize);
    }
    CollisionSystem.prototype.getElementId = function (el) {
        var id = this._instanceIds.get(el);
        if (id === undefined) {
            id = this._nextId++;
            this._instanceIds.set(el, id);
        }
        return id;
    };
    CollisionSystem.prototype.pairKey = function (a, b) {
        var idA = this.getElementId(a);
        var idB = this.getElementId(b);
        return idA < idB ? "".concat(idA, "\0").concat(idB) : "".concat(idB, "\0").concat(idA);
    };
    /**
     * Evaluates all active `elements` and dispatches `onCollisionEnter`, `onCollisionStay`,
     * and `onCollisionExit` callbacks.
     */
    CollisionSystem.prototype.step = function (elements) {
        var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m;
        this._spatial.clear();
        for (var i = 0; i < elements.length; i += 1) {
            this._spatial.insert(elements[i]);
        }
        var nextPairs = new Map();
        var checked = new Set();
        for (var i = 0; i < elements.length; i += 1) {
            var a = elements[i];
            var colA = a.Config.collisions;
            if (!(colA === null || colA === void 0 ? void 0 : colA.Active) || colA.Boxes.length === 0)
                continue;
            for (var bIdx = 0; bIdx < colA.Boxes.length; bIdx += 1) {
                var bx = colA.Boxes[bIdx];
                var candidates = this._spatial.queryRect({
                    x: bx.XPos,
                    y: bx.YPos,
                    width: bx.Width,
                    height: bx.Height,
                });
                for (var c = 0; c < candidates.length; c += 1) {
                    var b = candidates[c];
                    if (a === b)
                        continue;
                    var key = this.pairKey(a, b);
                    if (checked.has(key))
                        continue;
                    checked.add(key);
                    if (colA.collidesWithElement(b)) {
                        nextPairs.set(key, [a, b]);
                        if (this._activePairs.has(key)) {
                            (_b = (_a = a.Config.collisions) === null || _a === void 0 ? void 0 : _a.onCollisionStay) === null || _b === void 0 ? void 0 : _b.call(_a, b);
                            (_d = (_c = b.Config.collisions) === null || _c === void 0 ? void 0 : _c.onCollisionStay) === null || _d === void 0 ? void 0 : _d.call(_c, a);
                        }
                        else {
                            (_f = (_e = a.Config.collisions) === null || _e === void 0 ? void 0 : _e.onCollisionEnter) === null || _f === void 0 ? void 0 : _f.call(_e, b);
                            (_h = (_g = b.Config.collisions) === null || _g === void 0 ? void 0 : _g.onCollisionEnter) === null || _h === void 0 ? void 0 : _h.call(_g, a);
                        }
                    }
                }
            }
        }
        var prevKeys = Array.from(this._activePairs.keys());
        for (var i = 0; i < prevKeys.length; i += 1) {
            var key = prevKeys[i];
            if (!nextPairs.has(key)) {
                var pair = this._activePairs.get(key);
                (_k = (_j = pair[0].Config.collisions) === null || _j === void 0 ? void 0 : _j.onCollisionExit) === null || _k === void 0 ? void 0 : _k.call(_j, pair[1]);
                (_m = (_l = pair[1].Config.collisions) === null || _l === void 0 ? void 0 : _l.onCollisionExit) === null || _m === void 0 ? void 0 : _m.call(_l, pair[0]);
            }
        }
        this._activePairs = nextPairs;
    };
    /** Returns all active elements whose boxes contain point `(x, y)` matching `mask`. */
    CollisionSystem.prototype.queryPoint = function (elements, x, y, mask) {
        if (mask === void 0) { mask = 0xffffffff; }
        var hits = [];
        for (var i = 0; i < elements.length; i += 1) {
            var el = elements[i];
            var col = el.Config.collisions;
            if (!(col === null || col === void 0 ? void 0 : col.Active) || (col.layer & mask) === 0)
                continue;
            for (var j = 0; j < col.Boxes.length; j += 1) {
                var b = col.Boxes[j];
                if (x >= b.XPos && x <= b.X2Pos && y >= b.YPos && y <= b.Y2Pos) {
                    hits.push(el);
                    break;
                }
            }
        }
        return hits;
    };
    /** Returns all active elements whose boxes overlap `rect` matching `mask`. */
    CollisionSystem.prototype.queryRect = function (elements, rect, mask) {
        if (mask === void 0) { mask = 0xffffffff; }
        var hits = [];
        var rx2 = rect.x + rect.width;
        var ry2 = rect.y + rect.height;
        for (var i = 0; i < elements.length; i += 1) {
            var el = elements[i];
            var col = el.Config.collisions;
            if (!(col === null || col === void 0 ? void 0 : col.Active) || (col.layer & mask) === 0)
                continue;
            for (var j = 0; j < col.Boxes.length; j += 1) {
                var b = col.Boxes[j];
                if (b.XPos <= rx2 && b.X2Pos >= rect.x && b.YPos <= ry2 && b.Y2Pos >= rect.y) {
                    hits.push(el);
                    break;
                }
            }
        }
        return hits;
    };
    /** Casts a ray from `(originX, originY)` along `(dirX, dirY)` up to `maxDistance` and returns the closest hit. */
    CollisionSystem.prototype.raycast = function (elements, originX, originY, dirX, dirY, maxDistance, mask) {
        if (mask === void 0) { mask = 0xffffffff; }
        var len = Math.hypot(dirX, dirY);
        if (len === 0)
            return null;
        var dx = dirX / len;
        var dy = dirY / len;
        var closest = null;
        for (var i = 0; i < elements.length; i += 1) {
            var el = elements[i];
            var col = el.Config.collisions;
            if (!(col === null || col === void 0 ? void 0 : col.Active) || (col.layer & mask) === 0)
                continue;
            for (var j = 0; j < col.Boxes.length; j += 1) {
                var b = col.Boxes[j];
                var t = this.rayIntersectsAABB(originX, originY, dx, dy, b.XPos, b.YPos, b.X2Pos, b.Y2Pos);
                if (t !== null && t >= 0 && t <= maxDistance) {
                    if (!closest || t < closest.distance) {
                        closest = {
                            element: el,
                            distance: t,
                            x: originX + dx * t,
                            y: originY + dy * t,
                        };
                    }
                }
            }
        }
        return closest;
    };
    CollisionSystem.prototype.rayIntersectsAABB = function (ox, oy, dx, dy, minX, minY, maxX, maxY) {
        var tmin = -Infinity;
        var tmax = Infinity;
        if (dx !== 0) {
            var tx1 = (minX - ox) / dx;
            var tx2 = (maxX - ox) / dx;
            tmin = Math.max(tmin, Math.min(tx1, tx2));
            tmax = Math.min(tmax, Math.max(tx1, tx2));
        }
        else if (ox < minX || ox > maxX) {
            return null;
        }
        if (dy !== 0) {
            var ty1 = (minY - oy) / dy;
            var ty2 = (maxY - oy) / dy;
            tmin = Math.max(tmin, Math.min(ty1, ty2));
            tmax = Math.min(tmax, Math.max(ty1, ty2));
        }
        else if (oy < minY || oy > maxY) {
            return null;
        }
        if (tmax >= Math.max(0, tmin)) {
            return tmin >= 0 ? tmin : 0;
        }
        return null;
    };
    /**
     * Moves `actor` by `(dx, dy)` pixels and resolves solid AABB collisions with wall/floor sliding.
     * Uses strict interior overlap so flush-standing actors do not snag on tile seams.
     */
    CollisionSystem.prototype.moveAndSlide = function (actor, solids, dx, dy, options) {
        var _a, _b, _c, _d, _e, _f, _g;
        if (options === void 0) { options = {}; }
        var pos = (_a = actor.Config.pos) !== null && _a !== void 0 ? _a : (actor.Config.pos = { x: 0, y: 0 });
        var actorCol = actor.Config.collisions;
        var vx = (_c = (_b = options.velocity) === null || _b === void 0 ? void 0 : _b.vx) !== null && _c !== void 0 ? _c : 0;
        var vy = (_e = (_d = options.velocity) === null || _d === void 0 ? void 0 : _d.vy) !== null && _e !== void 0 ? _e : 0;
        var bounce = Math.max(0, Math.min(1, (_f = options.bounce) !== null && _f !== void 0 ? _f : 0));
        var result = {
            x: pos.x,
            y: pos.y,
            vx: vx,
            vy: vy,
            onFloor: false,
            onCeiling: false,
            onWallLeft: false,
            onWallRight: false,
            colliders: [],
        };
        if (!(actorCol === null || actorCol === void 0 ? void 0 : actorCol.Active) || actorCol.Boxes.length === 0) {
            pos.x += dx;
            pos.y += dy;
            result.x = pos.x;
            result.y = pos.y;
            return result;
        }
        var mask = (_g = options.solidMask) !== null && _g !== void 0 ? _g : actorCol.mask;
        var activeSolids = [];
        for (var i = 0; i < solids.length; i += 1) {
            var s = solids[i];
            if (s === actor)
                continue;
            var sc = s.Config.collisions;
            if ((sc === null || sc === void 0 ? void 0 : sc.Active) && sc.Boxes.length > 0 && (sc.layer & mask) !== 0) {
                activeSolids.push(s);
            }
        }
        var minDim = Infinity;
        for (var i = 0; i < actorCol.Boxes.length; i += 1) {
            var b = actorCol.Boxes[i];
            if (b.Width > 0)
                minDim = Math.min(minDim, b.Width);
            if (b.Height > 0)
                minDim = Math.min(minDim, b.Height);
        }
        var maxStep = Number.isFinite(minDim) ? Math.max(1, minDim * 0.5) : Math.max(Math.abs(dx), Math.abs(dy), 1);
        var substeps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / maxStep));
        var stepX = dx / substeps;
        var stepY = dy / substeps;
        var seenColliders = new Set();
        var recordCollider = function (el) {
            if (!seenColliders.has(el)) {
                seenColliders.add(el);
                result.colliders.push(el);
            }
        };
        for (var sIdx = 0; sIdx < substeps; sIdx += 1) {
            if (stepX !== 0) {
                pos.x += stepX;
                var slopeX = this.resolveSlopes(actorCol.Boxes, activeSolids, pos, recordCollider, 'x', stepX);
                if (slopeX.snapped)
                    result.onFloor = true;
                var hit = this.resolveAxis(actorCol.Boxes, activeSolids, pos, 'x', stepX, recordCollider) || slopeX.wall;
                if (hit) {
                    if (stepX > 0)
                        result.onWallRight = true;
                    else
                        result.onWallLeft = true;
                    vx = bounce > 0 ? -vx * bounce : 0;
                    stepX = bounce > 0 ? -stepX * bounce : 0;
                }
            }
            if (stepY !== 0) {
                pos.y += stepY;
                var slopeSnap = stepY > 0 && this.resolveSlopes(actorCol.Boxes, activeSolids, pos, recordCollider, 'y', stepY).snapped;
                if (slopeSnap) {
                    result.onFloor = true;
                    vy = 0;
                    stepY = 0;
                }
                else {
                    var hit = this.resolveAxis(actorCol.Boxes, activeSolids, pos, 'y', stepY, recordCollider);
                    if (hit) {
                        if (stepY > 0)
                            result.onFloor = true;
                        else
                            result.onCeiling = true;
                        vy = bounce > 0 ? -vy * bounce : 0;
                        stepY = bounce > 0 ? -stepY * bounce : 0;
                    }
                }
            }
        }
        // Keep grounded actors glued to ramps when walking downhill instead of floating off.
        if (!result.onFloor && !result.onCeiling && dy >= 0 && dx !== 0) {
            var snapDist = Math.abs(dx) + 2;
            if (this.snapDownToSlope(actorCol.Boxes, activeSolids, pos, snapDist, recordCollider)) {
                result.onFloor = true;
                vy = 0;
            }
        }
        if (options.velocity) {
            options.velocity.vx = vx;
            options.velocity.vy = vy;
        }
        result.x = pos.x;
        result.y = pos.y;
        result.vx = vx;
        result.vy = vy;
        return result;
    };
    CollisionSystem.prototype.resolveAxis = function (actorBoxes, solids, pos, axis, delta, onHit) {
        var collided = false;
        for (var i = 0; i < solids.length; i += 1) {
            var solid = solids[i];
            var solidBoxes = solid.Config.collisions.Boxes;
            for (var aIdx = 0; aIdx < actorBoxes.length; aIdx += 1) {
                var ab = actorBoxes[aIdx];
                for (var sIdx = 0; sIdx < solidBoxes.length; sIdx += 1) {
                    var sb = solidBoxes[sIdx];
                    if (sb.Slope)
                        continue;
                    if (sb.OneWay) {
                        if (axis !== 'y' || delta <= 0)
                            continue;
                        var prevBottom = ab.Y2Pos - delta;
                        if (prevBottom > sb.YPos + 0.5)
                            continue;
                    }
                    if (ab.XPos < sb.X2Pos &&
                        ab.X2Pos > sb.XPos &&
                        ab.YPos < sb.Y2Pos &&
                        ab.Y2Pos > sb.YPos) {
                        collided = true;
                        onHit(solid);
                        if (axis === 'x') {
                            pos.x += delta > 0 ? sb.XPos - ab.X2Pos : sb.X2Pos - ab.XPos;
                        }
                        else {
                            pos.y += delta > 0 ? sb.YPos - ab.Y2Pos : sb.Y2Pos - ab.YPos;
                        }
                    }
                }
            }
        }
        return collided;
    };
    /**
     * Resolves ramp (`slope`) colliders as true right-triangles (only the hypotenuse surface is solid
     * from above; the tall vertical side acts as a wall).
     * @returns `snapped` when the actor was lifted onto the ramp surface, `wall` when blocked by the tall side.
     */
    CollisionSystem.prototype.resolveSlopes = function (actorBoxes, solids, pos, onHit, axis, delta) {
        if (axis === void 0) { axis = 'y'; }
        if (delta === void 0) { delta = 0; }
        var snapped = false;
        var wall = false;
        var STEP_TOLERANCE = 4;
        for (var i = 0; i < solids.length; i += 1) {
            var solid = solids[i];
            var solidBoxes = solid.Config.collisions.Boxes;
            for (var aIdx = 0; aIdx < actorBoxes.length; aIdx += 1) {
                var ab = actorBoxes[aIdx];
                for (var sIdx = 0; sIdx < solidBoxes.length; sIdx += 1) {
                    var sb = solidBoxes[sIdx];
                    if (!sb.Slope || sb.Width <= 0)
                        continue;
                    if (ab.X2Pos <= sb.XPos || ab.XPos >= sb.X2Pos || ab.Y2Pos <= sb.YPos || ab.YPos >= sb.Y2Pos) {
                        continue;
                    }
                    var surfaceY = this.slopeSurfaceY(sb, ab.XPos, ab.X2Pos);
                    var penetration = ab.Y2Pos - surfaceY;
                    if (penetration <= 0)
                        continue;
                    if (axis === 'x') {
                        var maxRise = Math.abs(delta) * (sb.Height / sb.Width) + STEP_TOLERANCE;
                        if (penetration > maxRise) {
                            // Hit the tall vertical side of the triangle: block like a wall.
                            wall = true;
                            onHit(solid);
                            if (sb.Slope === 'right') {
                                pos.x += sb.X2Pos - ab.XPos;
                            }
                            else {
                                pos.x += sb.XPos - ab.X2Pos;
                            }
                            continue;
                        }
                    }
                    pos.y -= penetration;
                    snapped = true;
                    onHit(solid);
                }
            }
        }
        return { snapped: snapped, wall: wall };
    };
    /** Highest ramp surface Y under the horizontal span `[left, right]` of an actor. */
    CollisionSystem.prototype.slopeSurfaceY = function (sb, left, right) {
        var footX = sb.Slope === 'right' ? Math.min(right, sb.X2Pos) : Math.max(left, sb.XPos);
        var rawT = (footX - sb.XPos) / sb.Width;
        var t = Math.min(1, Math.max(0, sb.Slope === 'right' ? rawT : 1 - rawT));
        return sb.Y2Pos - t * sb.Height;
    };
    /**
     * Snaps a grounded actor down onto a ramp surface within `maxDistance` pixels so it walks
     * down slopes instead of floating off them.
     */
    CollisionSystem.prototype.snapDownToSlope = function (actorBoxes, solids, pos, maxDistance, onHit) {
        var best = Infinity;
        var bestSolid = null;
        for (var i = 0; i < solids.length; i += 1) {
            var solid = solids[i];
            var solidBoxes = solid.Config.collisions.Boxes;
            for (var aIdx = 0; aIdx < actorBoxes.length; aIdx += 1) {
                var ab = actorBoxes[aIdx];
                for (var sIdx = 0; sIdx < solidBoxes.length; sIdx += 1) {
                    var sb = solidBoxes[sIdx];
                    if (!sb.Slope || sb.Width <= 0)
                        continue;
                    if (ab.X2Pos <= sb.XPos || ab.XPos >= sb.X2Pos)
                        continue;
                    var gap = this.slopeSurfaceY(sb, ab.XPos, ab.X2Pos) - ab.Y2Pos;
                    if (gap >= 0 && gap <= maxDistance && gap < best) {
                        best = gap;
                        bestSolid = solid;
                    }
                }
            }
        }
        if (bestSolid && best > 0) {
            pos.y += best;
        }
        if (bestSolid)
            onHit(bestSolid);
        return bestSolid !== null;
    };
    return CollisionSystem;
}());
/** Opt-in 2D kinematic body supporting velocity, gravity, friction, bounce, and `moveAndSlide`. */
var KinematicBody = /** @class */ (function () {
    function KinematicBody(config) {
        if (config === void 0) { config = {}; }
        var _a, _b, _c, _d, _e, _f, _g;
        /** Instantaneous knockback/recoil X velocity (decays via `impulseDamping`). */
        this.impulseVx = 0;
        /** Instantaneous knockback/recoil Y velocity (decays via `impulseDamping`). */
        this.impulseVy = 0;
        /** Exponential damping rate for knockback impulses (`1/s`, default `10`). */
        this.impulseDamping = 10;
        this.vx = (_a = config.vx) !== null && _a !== void 0 ? _a : 0;
        this.vy = (_b = config.vy) !== null && _b !== void 0 ? _b : 0;
        this.gravityX = (_c = config.gravityX) !== null && _c !== void 0 ? _c : 0;
        this.gravityY = (_d = config.gravityY) !== null && _d !== void 0 ? _d : 0;
        this.frictionX = (_e = config.frictionX) !== null && _e !== void 0 ? _e : 0;
        this.frictionY = (_f = config.frictionY) !== null && _f !== void 0 ? _f : 0;
        this.bounce = (_g = config.bounce) !== null && _g !== void 0 ? _g : 0;
        this.maxSpeedX = config.maxSpeedX;
        this.maxSpeedY = config.maxSpeedY;
        this.solidMask = config.solidMask;
    }
    /**
     * Advances velocity by `dt` seconds (gravity, friction, speed clamp) and moves `actor`
     * against `solids` using `CollisionSystem.moveAndSlide`.
     */
    KinematicBody.prototype.step = function (actor, solids, dt, system) {
        if (system === void 0) { system = new CollisionSystem(); }
        this.vx += this.gravityX * dt;
        this.vy += this.gravityY * dt;
        if (this.frictionX > 0 && this.vx !== 0) {
            var decel = this.frictionX * dt;
            this.vx = Math.abs(this.vx) <= decel ? 0 : this.vx - Math.sign(this.vx) * decel;
        }
        if (this.frictionY > 0 && this.vy !== 0) {
            var decel = this.frictionY * dt;
            this.vy = Math.abs(this.vy) <= decel ? 0 : this.vy - Math.sign(this.vy) * decel;
        }
        if (this.maxSpeedX !== undefined) {
            this.vx = Math.max(-this.maxSpeedX, Math.min(this.maxSpeedX, this.vx));
        }
        if (this.maxSpeedY !== undefined) {
            this.vy = Math.max(-this.maxSpeedY, Math.min(this.maxSpeedY, this.vy));
        }
        var result = system.moveAndSlide(actor, solids, (this.vx + this.impulseVx) * dt, (this.vy + this.impulseVy) * dt, {
            solidMask: this.solidMask,
            bounce: this.bounce,
            velocity: this,
        });
        this.decayImpulse(dt);
        return result;
    };
    /**
     * Applies an instant knockback or recoil impulse `(vx, vy)` that decays smoothly over time.
     */
    KinematicBody.prototype.applyImpulse = function (vx, vy) {
        this.impulseVx += vx;
        this.impulseVy += vy;
    };
    /**
     * Decays active knockback/recoil impulses by `dt` seconds.
     */
    KinematicBody.prototype.decayImpulse = function (dt) {
        var factor = Math.exp(-Math.max(0, this.impulseDamping) * dt);
        this.impulseVx = Math.abs(this.impulseVx * factor) < 0.5 ? 0 : this.impulseVx * factor;
        this.impulseVy = Math.abs(this.impulseVy * factor) < 0.5 ? 0 : this.impulseVy * factor;
    };
    /**
     * Moves `actor` in top-down 2D space (no gravity) with smooth wall sliding and active knockback impulses.
     */
    KinematicBody.prototype.stepTopDown = function (actor, solids, dt, inputVx, inputVy, system) {
        if (system === void 0) { system = new CollisionSystem(); }
        this.vx = inputVx;
        this.vy = inputVy;
        var dx = (this.vx + this.impulseVx) * dt;
        var dy = (this.vy + this.impulseVy) * dt;
        var result = system.moveAndSlide(actor, solids, dx, dy, {
            solidMask: this.solidMask,
            bounce: this.bounce,
        });
        this.decayImpulse(dt);
        return result;
    };
    return KinematicBody;
}());

/** @internal Game registrations live for exactly as long as their last scene lease. */
function gameAssets(game) {
    return {
        load: function (kind, id, url, signal, pulse) {
            var _a, _b;
            return __awaiter(this, void 0, void 0, function () {
                var source, abandon, error_1, registration_1, abandon, error_2, face, response;
                return __generator(this, function (_c) {
                    switch (_c.label) {
                        case 0:
                            if (!(kind === 'image')) return [3 /*break*/, 6];
                            if (game.Sprites.hasSource(id))
                                throw Error('Duplicate sprite source');
                            source = game.Sprites.addSource(id, url);
                            abandon = function () {
                                if (game.Sprites.hasSource(id))
                                    game.Sprites.unload(id);
                            };
                            signal.addEventListener('abort', abandon);
                            _c.label = 1;
                        case 1:
                            _c.trys.push([1, 4, 5, 6]);
                            return [4 /*yield*/, game.Sprites.preload(id)];
                        case 2:
                            _c.sent();
                            pulse();
                            return [4 /*yield*/, ((_b = (_a = source.image) === null || _a === void 0 ? void 0 : _a.decode) === null || _b === void 0 ? void 0 : _b.call(_a))];
                        case 3:
                            _c.sent();
                            return [2 /*return*/, source.image];
                        case 4:
                            error_1 = _c.sent();
                            if (!signal.aborted)
                                abandon();
                            throw error_1;
                        case 5:
                            signal.removeEventListener('abort', abandon);
                            return [7 /*endfinally*/];
                        case 6:
                            if (!(kind === 'audio')) return [3 /*break*/, 11];
                            if (game.Sounds.getSourceRegistration(id))
                                throw Error('Duplicate sound source');
                            game.Sounds.addSource(id, url);
                            registration_1 = game.Sounds.getSourceRegistration(id);
                            abandon = function () { if (registration_1 === game.Sounds.getSourceRegistration(id))
                                game.Sounds.unload(id); };
                            signal.addEventListener('abort', abandon);
                            _c.label = 7;
                        case 7:
                            _c.trys.push([7, 9, 10, 11]);
                            return [4 /*yield*/, game.Sounds.preload(id, signal)];
                        case 8:
                            _c.sent();
                            return [2 /*return*/, registration_1];
                        case 9:
                            error_2 = _c.sent();
                            abandon();
                            throw error_2;
                        case 10:
                            signal.removeEventListener('abort', abandon);
                            return [7 /*endfinally*/];
                        case 11:
                            if (!(kind === 'font')) return [3 /*break*/, 13];
                            if (game.Fonts.has(id))
                                throw Error('Duplicate font');
                            return [4 /*yield*/, new FontFace(id, 'url(' + JSON.stringify(url) + ')').load()];
                        case 12:
                            face = _c.sent();
                            if (!signal.aborted) {
                                document.fonts.add(face);
                                game.Fonts.add(id, { family: id });
                            }
                            return [2 /*return*/, face];
                        case 13: return [4 /*yield*/, fetch(url, { signal: signal })];
                        case 14:
                            response = _c.sent();
                            if (!response.ok)
                                throw Error('HTTP ' + response.status);
                            pulse();
                            return [2 /*return*/, response.json()];
                    }
                });
            });
        },
        alias: function (kind, from, id, value) {
            if (kind === 'audio')
                return game.Sounds.aliasLoaded(from, id);
            if (kind === 'image')
                game.Sprites.aliasLoaded(from, id);
            return value;
        },
        release: function (kind, id, value) {
            if (kind === 'image' && game.Sprites.hasSource(id) && game.Sprites.getSource(id) === value)
                game.Sprites.unload(id);
            if (kind === 'audio' && game.Sounds.getSourceRegistration(id) === value)
                game.Sounds.unload(id);
            if (kind === 'font' && document.fonts.delete(value))
                game.Fonts.remove(id);
        }
    };
}

var VS_SOURCE = "#version 300 es\nprecision mediump float;\nlayout(location = 0) in vec2 a_pos;\nlayout(location = 1) in vec2 a_uv;\nlayout(location = 2) in vec4 a_color;\nuniform vec2 u_resolution;\nout vec2 v_uv;\nout vec4 v_color;\nvoid main() {\n  vec2 clip = (a_pos / u_resolution) * 2.0 - 1.0;\n  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);\n  v_uv = a_uv;\n  v_color = a_color;\n}";
var FS_SOURCE = "#version 300 es\nprecision mediump float;\nin vec2 v_uv;\nin vec4 v_color;\nuniform sampler2D u_tex;\nuniform float u_useTex;\nout vec4 outColor;\nvoid main() {\n  vec4 texColor = u_useTex > 0.5 ? texture(u_tex, v_uv) : vec4(1.0);\n  outColor = texColor * v_color;\n}";
var FLOATS_PER_VERTEX = 8; // x, y, u, v, r, g, b, a
var VERTICES_PER_QUAD = 6;
/** Parses CSS hex (`#rgb` / `#rrggbb`) or returns white `[1,1,1,1]`. */
function parseCssColorRgba(color, alpha) {
    if (alpha === void 0) { alpha = 1; }
    if (typeof color === 'string' && color.startsWith('#')) {
        var hex = color.slice(1);
        if (hex.length === 3) {
            var r = parseInt(hex[0] + hex[0], 16) / 255;
            var g = parseInt(hex[1] + hex[1], 16) / 255;
            var b = parseInt(hex[2] + hex[2], 16) / 255;
            return [r, g, b, alpha];
        }
        if (hex.length === 6) {
            var r = parseInt(hex.slice(0, 2), 16) / 255;
            var g = parseInt(hex.slice(2, 4), 16) / 255;
            var b = parseInt(hex.slice(4, 6), 16) / 255;
            return [r, g, b, alpha];
        }
    }
    return [1, 1, 1, alpha];
}
/**
 * Lightweight zero-dependency WebGL2 2D batched quad renderer.
 */
var WebGL2Renderer = /** @class */ (function () {
    function WebGL2Renderer(gl, logicalWidth, logicalHeight, maxQuads) {
        if (maxQuads === void 0) { maxQuads = 2048; }
        var _a;
        this._quadCount = 0;
        this._currentTexture = null;
        this._currentUseTex = false;
        this._currentBlend = 'normal';
        this._textures = new Map();
        this._postProcess = { vignette: 0, glow: 0, tint: '#ffffff' };
        this._gl = gl;
        this._maxQuads = maxQuads;
        this._width = logicalWidth;
        this._height = logicalHeight;
        this._buffer = new Float32Array(maxQuads * VERTICES_PER_QUAD * FLOATS_PER_VERTEX);
        var vs = this.compileShader(gl.VERTEX_SHADER, VS_SOURCE);
        var fs = this.compileShader(gl.FRAGMENT_SHADER, FS_SOURCE);
        var prog = gl.createProgram();
        if (!prog)
            throw new Error('Failed to create WebGL2 program.');
        gl.attachShader(prog, vs);
        gl.attachShader(prog, fs);
        gl.linkProgram(prog);
        if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
            throw new Error("WebGL2 link error: ".concat((_a = gl.getProgramInfoLog(prog)) !== null && _a !== void 0 ? _a : 'unknown'));
        }
        gl.deleteShader(vs);
        gl.deleteShader(fs);
        this._program = prog;
        this._uResolution = gl.getUniformLocation(prog, 'u_resolution');
        this._uTex = gl.getUniformLocation(prog, 'u_tex');
        this._uUseTex = gl.getUniformLocation(prog, 'u_useTex');
        var vao = gl.createVertexArray();
        var vbo = gl.createBuffer();
        if (!vao || !vbo)
            throw new Error('Failed to allocate WebGL2 buffers.');
        this._vao = vao;
        this._vbo = vbo;
        gl.bindVertexArray(vao);
        gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
        gl.bufferData(gl.ARRAY_BUFFER, this._buffer.byteLength, gl.DYNAMIC_DRAW);
        var stride = FLOATS_PER_VERTEX * 4;
        gl.enableVertexAttribArray(0);
        gl.vertexAttribPointer(0, 2, gl.FLOAT, false, stride, 0);
        gl.enableVertexAttribArray(1);
        gl.vertexAttribPointer(1, 2, gl.FLOAT, false, stride, 8);
        gl.enableVertexAttribArray(2);
        gl.vertexAttribPointer(2, 4, gl.FLOAT, false, stride, 16);
        gl.enable(gl.BLEND);
        this.applyBlendMode('normal');
    }
    /** Attempts to create a `WebGL2Renderer` for `canvas`; returns `null` if WebGL2 is unavailable. */
    WebGL2Renderer.tryCreate = function (canvas, logicalWidth, logicalHeight) {
        try {
            var gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: false });
            if (!gl || typeof gl.createProgram !== 'function')
                return null;
            return new WebGL2Renderer(gl, logicalWidth, logicalHeight);
        }
        catch (_a) {
            return null;
        }
    };
    WebGL2Renderer.prototype.compileShader = function (type, source) {
        var _a;
        var shader = this._gl.createShader(type);
        if (!shader)
            throw new Error('Failed to create WebGL2 shader.');
        this._gl.shaderSource(shader, source);
        this._gl.compileShader(shader);
        if (!this._gl.getShaderParameter(shader, this._gl.COMPILE_STATUS)) {
            throw new Error("WebGL2 shader error: ".concat((_a = this._gl.getShaderInfoLog(shader)) !== null && _a !== void 0 ? _a : 'unknown'));
        }
        return shader;
    };
    WebGL2Renderer.prototype.resize = function (logicalWidth, logicalHeight) {
        this._width = logicalWidth;
        this._height = logicalHeight;
    };
    WebGL2Renderer.prototype.clear = function (color) {
        if (color === void 0) { color = '#000000'; }
        var _a = parseCssColorRgba(color, 1), r = _a[0], g = _a[1], b = _a[2], a = _a[3];
        this._gl.viewport(0, 0, this._gl.drawingBufferWidth, this._gl.drawingBufferHeight);
        this._gl.clearColor(r, g, b, a);
        this._gl.clear(this._gl.COLOR_BUFFER_BIT);
    };
    WebGL2Renderer.prototype.setBlendMode = function (mode) {
        if (mode !== this._currentBlend) {
            this.flush();
            this._currentBlend = mode;
            this.applyBlendMode(mode);
        }
    };
    WebGL2Renderer.prototype.applyBlendMode = function (mode) {
        var gl = this._gl;
        if (mode === 'additive') {
            gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
        }
        else if (mode === 'multiply') {
            gl.blendFunc(gl.DST_COLOR, gl.ONE_MINUS_SRC_ALPHA);
        }
        else {
            gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        }
    };
    WebGL2Renderer.prototype.drawRect = function (x, y, w, h, color, alpha) {
        if (alpha === void 0) { alpha = 1; }
        if (this._currentUseTex || this._quadCount >= this._maxQuads) {
            this.flush();
        }
        this._currentUseTex = false;
        this._currentTexture = null;
        var _a = parseCssColorRgba(color, alpha), r = _a[0], g = _a[1], b = _a[2], a = _a[3];
        this.pushQuad(x, y, x + w, y + h, 0, 0, 0, 0, r, g, b, a);
    };
    WebGL2Renderer.prototype.drawImageQuad = function (source, sx, sy, sw, sh, dx, dy, dw, dh, alpha, tint) {
        if (alpha === void 0) { alpha = 1; }
        if (tint === void 0) { tint = '#ffffff'; }
        var tex = this.getOrCreateTexture(source);
        if (!this._currentUseTex || this._currentTexture !== tex || this._quadCount >= this._maxQuads) {
            this.flush();
        }
        this._currentUseTex = true;
        this._currentTexture = tex;
        var iw = Math.max(1, source.width);
        var ih = Math.max(1, source.height);
        var u0 = sx / iw;
        var v0 = sy / ih;
        var u1 = (sx + sw) / iw;
        var v1 = (sy + sh) / ih;
        var _a = parseCssColorRgba(tint, alpha), r = _a[0], g = _a[1], b = _a[2], a = _a[3];
        this.pushQuad(dx, dy, dx + dw, dy + dh, u0, v0, u1, v1, r, g, b, a);
    };
    WebGL2Renderer.prototype.uploadTexture = function (source) {
        var tex = this.getOrCreateTexture(source);
        this._gl.bindTexture(this._gl.TEXTURE_2D, tex);
        this._gl.texImage2D(this._gl.TEXTURE_2D, 0, this._gl.RGBA, this._gl.RGBA, this._gl.UNSIGNED_BYTE, source);
    };
    WebGL2Renderer.prototype.getOrCreateTexture = function (source) {
        var tex = this._textures.get(source);
        if (tex)
            return tex;
        var gl = this._gl;
        tex = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
        this._textures.set(source, tex);
        return tex;
    };
    WebGL2Renderer.prototype.pushQuad = function (x0, y0, x1, y1, u0, v0, u1, v1, r, g, b, a) {
        var off = this._quadCount * VERTICES_PER_QUAD * FLOATS_PER_VERTEX;
        var buf = this._buffer;
        // Tri 1: TL, TR, BR
        buf[off++] = x0;
        buf[off++] = y0;
        buf[off++] = u0;
        buf[off++] = v0;
        buf[off++] = r;
        buf[off++] = g;
        buf[off++] = b;
        buf[off++] = a;
        buf[off++] = x1;
        buf[off++] = y0;
        buf[off++] = u1;
        buf[off++] = v0;
        buf[off++] = r;
        buf[off++] = g;
        buf[off++] = b;
        buf[off++] = a;
        buf[off++] = x1;
        buf[off++] = y1;
        buf[off++] = u1;
        buf[off++] = v1;
        buf[off++] = r;
        buf[off++] = g;
        buf[off++] = b;
        buf[off++] = a;
        // Tri 2: TL, BR, BL
        buf[off++] = x0;
        buf[off++] = y0;
        buf[off++] = u0;
        buf[off++] = v0;
        buf[off++] = r;
        buf[off++] = g;
        buf[off++] = b;
        buf[off++] = a;
        buf[off++] = x1;
        buf[off++] = y1;
        buf[off++] = u1;
        buf[off++] = v1;
        buf[off++] = r;
        buf[off++] = g;
        buf[off++] = b;
        buf[off++] = a;
        buf[off++] = x0;
        buf[off++] = y1;
        buf[off++] = u0;
        buf[off++] = v1;
        buf[off++] = r;
        buf[off++] = g;
        buf[off++] = b;
        buf[off++] = a;
        this._quadCount += 1;
    };
    WebGL2Renderer.prototype.flush = function () {
        if (this._quadCount === 0)
            return;
        var gl = this._gl;
        gl.useProgram(this._program);
        gl.uniform2f(this._uResolution, this._width, this._height);
        gl.uniform1f(this._uUseTex, this._currentUseTex ? 1.0 : 0.0);
        if (this._currentUseTex && this._currentTexture) {
            gl.activeTexture(gl.TEXTURE0);
            gl.bindTexture(gl.TEXTURE_2D, this._currentTexture);
            gl.uniform1i(this._uTex, 0);
        }
        gl.bindVertexArray(this._vao);
        gl.bindBuffer(gl.ARRAY_BUFFER, this._vbo);
        var count = this._quadCount * VERTICES_PER_QUAD;
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, this._buffer.subarray(0, count * FLOATS_PER_VERTEX));
        gl.drawArrays(gl.TRIANGLES, 0, count);
        this._quadCount = 0;
    };
    /** Configures post-processing parameters (`vignette`, `glow`, `tint`) clamped to valid ranges. */
    WebGL2Renderer.prototype.setPostProcess = function (config) {
        var _a, _b, _c;
        this._postProcess = {
            vignette: Math.min(1, Math.max(0, (_a = config.vignette) !== null && _a !== void 0 ? _a : 0)),
            glow: Math.min(1, Math.max(0, (_b = config.glow) !== null && _b !== void 0 ? _b : 0)),
            tint: (_c = config.tint) !== null && _c !== void 0 ? _c : '#ffffff',
        };
    };
    Object.defineProperty(WebGL2Renderer.prototype, "PostProcess", {
        /** Current resolved post-processing configuration. */
        get: function () {
            return __assign({}, this._postProcess);
        },
        enumerable: false,
        configurable: true
    });
    WebGL2Renderer.prototype.dispose = function () {
        var gl = this._gl;
        var textures = Array.from(this._textures.values());
        for (var i = 0; i < textures.length; i += 1) {
            gl.deleteTexture(textures[i]);
        }
        this._textures.clear();
        gl.deleteBuffer(this._vbo);
        gl.deleteVertexArray(this._vao);
        gl.deleteProgram(this._program);
    };
    return WebGL2Renderer;
}());

var DEFAULT_CONFIG$4 = {
    showCollisions: false,
    showPerfStats: false,
    fps: 60,
    width: 360,
    height: 270,
};
/** Converts 2D/2.5D world grid coordinates to isometric screen coordinates. */
function worldToIso(x, y, z, tile) {
    if (z === void 0) { z = 0; }
    if (tile === void 0) { tile = { tileWidth: 64, tileHeight: 32 }; }
    return {
        x: (x - y) * (tile.tileWidth / 2),
        y: (x + y) * (tile.tileHeight / 2) - z,
    };
}
/** Converts isometric screen coordinates back to 2D world grid coordinates (at z = 0). */
function isoToWorld(screenX, screenY, tile) {
    if (tile === void 0) { tile = { tileWidth: 64, tileHeight: 32 }; }
    var halfW = tile.tileWidth / 2;
    var halfH = tile.tileHeight / 2;
    return {
        x: (screenX / halfW + screenY / halfH) / 2,
        y: (screenY / halfH - screenX / halfW) / 2,
    };
}
/** Manages the HTML `<canvas>` 2D rendering context, DPR scaling, coordinate mapping, and drawing primitives. */
var GameViewport = /** @class */ (function () {
    /**
     * Creates a viewport bound to a `SpriteManager` and configuration.
     * @param sprites - Sprite manager used by `drawElement`.
     * @param logger - Game logger instance.
     * @param config - Logical dimensions, FPS, DPR, background color, and debug flags.
     */
    function GameViewport(sprites, logger, config) {
        if (config === void 0) { config = DEFAULT_CONFIG$4; }
        var _a;
        this._native = null;
        this._overlayCanvas = null;
        this._glRenderer = null;
        this._activeRenderer = 'canvas2d';
        this._postProcess = { vignette: 0, glow: 0, tint: '#ffffff' };
        this._resizeParticipants = new Set();
        this._id = Math.round(Math.random() * 1000);
        this._config = __assign(__assign({}, DEFAULT_CONFIG$4), config);
        this._canvas = null;
        this._canvas2DCtx = null;
        this._logger = logger;
        this._sprites = sprites;
        this._dpr = (_a = this._config.dpr) !== null && _a !== void 0 ? _a : (typeof window !== 'undefined' && window.devicePixelRatio ? window.devicePixelRatio : 1);
        this._logger.debug("GameViewport id#".concat(this._id, " created"));
    }
    Object.defineProperty(GameViewport.prototype, "NativeSurface", {
        get: function () { return this._native; },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(GameViewport.prototype, "Config", {
        /** Viewport configuration (logical dimensions, FPS, DPR, debug flags). */
        get: function () {
            return this._config;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(GameViewport.prototype, "DevicePixelRatio", {
        /** Active device pixel ratio applied to the canvas backing store. */
        get: function () {
            return this._dpr;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(GameViewport.prototype, "Canvas", {
        /** Currently attached `<canvas>` element, or `null` when detached. */
        get: function () {
            return this._canvas;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(GameViewport.prototype, "ActiveRenderer", {
        /** Active rendering backend (`'canvas2d'` or `'webgl2'`, or `'external'` for a caller-managed rendering surface). */
        get: function () {
            return this._activeRenderer;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(GameViewport.prototype, "WebGL2", {
        /** Underlying `WebGL2Renderer` when `ActiveRenderer === 'webgl2'`, otherwise `null`. */
        get: function () {
            return this._glRenderer;
        },
        enumerable: false,
        configurable: true
    });
    /** Register a validation/commit pair for logical viewport changes. */
    GameViewport.prototype.onResize = function (prepare) {
        var _this = this;
        this._resizeParticipants.add(prepare);
        return function () { return _this._resizeParticipants.delete(prepare); };
    };
    /** Adjust resolution without changing scene layout or pointer coordinates. */
    GameViewport.prototype.setRenderScale = function (scale) {
        var _a, _b, _c;
        if (!Number.isFinite(scale) || scale <= 0 || scale > 1)
            throw RangeError('Invalid render scale');
        var base = (_a = this._config.dpr) !== null && _a !== void 0 ? _a : (typeof window !== 'undefined' && window.devicePixelRatio || 1);
        if (this._dpr === base * scale)
            return;
        this._dpr = base * scale;
        this.sizeBuffers((_b = this._config.width) !== null && _b !== void 0 ? _b : 360, (_c = this._config.height) !== null && _c !== void 0 ? _c : 270);
    };
    /** Resize logical pixels and attached backing stores after all subscribers validate. */
    GameViewport.prototype.resize = function (width, height) {
        if (![width, height].every(Number.isFinite) || width <= 0 || height <= 0)
            throw new Error('Viewport dimensions must be positive finite numbers.');
        var commits = Array.from(this._resizeParticipants, function (prepare) { return prepare({ width: width, height: height }); });
        this._config.width = width;
        this._config.height = height;
        this.sizeBuffers(width, height);
        for (var _i = 0, commits_1 = commits; _i < commits_1.length; _i++) {
            var commit = commits_1[_i];
            commit();
        }
    };
    GameViewport.prototype.sizeBuffers = function (width, height) {
        var _a, _b, _c, _d;
        if (this._canvas && this._activeRenderer !== 'external') {
            this._canvas.width = Math.round(width * this._dpr);
            this._canvas.height = Math.round(height * this._dpr);
        }
        if (this._overlayCanvas) {
            this._overlayCanvas.width = Math.round(width * this._dpr);
            this._overlayCanvas.height = Math.round(height * this._dpr);
        }
        (_a = this._native) === null || _a === void 0 ? void 0 : _a.resize(width, height, this._dpr);
        (_b = this._glRenderer) === null || _b === void 0 ? void 0 : _b.resize(width, height);
        (_d = (_c = this._canvas2DCtx) === null || _c === void 0 ? void 0 : _c.setTransform) === null || _d === void 0 ? void 0 : _d.call(_c, this._dpr, 0, 0, this._dpr, 0, 0);
    };
    /**
     * Attaches a `<canvas>` element, sizes its backing store for DPR, and configures the rendering backend.
     * @param canvas - Target HTML canvas element.
     */
    GameViewport.prototype.attachCanvas = function (canvas) {
        var _a, _b, _c, _d, _e, _f, _g, _h;
        this._dpr = (_a = this._config.dpr) !== null && _a !== void 0 ? _a : (typeof window !== 'undefined' && window.devicePixelRatio || 1);
        if (this._config.renderer === 'external') {
            // Keep input mapping in logical pixels. The renderer owns the backing store.
            this.detachCanvas();
            this._canvas = canvas;
            this._activeRenderer = 'external';
            if (this._config.native2D) {
                if (this._config.present2D)
                    throw new Error('Choose one external presenter.');
                this._native = this._config.native2D(canvas);
                this._native.resize((_b = this._config.width) !== null && _b !== void 0 ? _b : 360, (_c = this._config.height) !== null && _c !== void 0 ? _c : 270, this._dpr);
                this._canvas2DCtx = this._native.context;
            }
            else if (this._config.present2D) {
                var source = canvas.ownerDocument.createElement('canvas');
                source.width = Math.round(((_d = this._config.width) !== null && _d !== void 0 ? _d : 360) * this._dpr);
                source.height = Math.round(((_e = this._config.height) !== null && _e !== void 0 ? _e : 270) * this._dpr);
                var ctx = source.getContext('2d');
                if (!ctx)
                    throw new Error('Cannot create compatibility drawing context.');
                ctx.setTransform(this._dpr, 0, 0, this._dpr, 0, 0);
                this._overlayCanvas = source;
                this._canvas2DCtx = ctx;
            }
            return;
        }
        this._canvas = canvas;
        var logicalWidth = (_f = this._config.width) !== null && _f !== void 0 ? _f : (canvas.width || 360);
        var logicalHeight = (_g = this._config.height) !== null && _g !== void 0 ? _g : (canvas.height || 270);
        canvas.width = Math.round(logicalWidth * this._dpr);
        canvas.height = Math.round(logicalHeight * this._dpr);
        (_h = this._glRenderer) === null || _h === void 0 ? void 0 : _h.dispose();
        this._glRenderer = null;
        this._overlayCanvas = null;
        this._activeRenderer = 'canvas2d';
        if (this._config.renderer === 'webgl2') {
            var glr = WebGL2Renderer.tryCreate(canvas, logicalWidth, logicalHeight);
            if (glr) {
                this._glRenderer = glr;
                this._activeRenderer = 'webgl2';
                if (typeof document !== 'undefined') {
                    var ov = document.createElement('canvas');
                    ov.width = canvas.width;
                    ov.height = canvas.height;
                    this._overlayCanvas = ov;
                    this._canvas2DCtx = ov.getContext('2d');
                }
            }
            else {
                this._logger.warn('WebGL2 requested but unavailable; falling back to Canvas 2D.');
            }
        }
        if (this._activeRenderer === 'canvas2d') {
            this._canvas2DCtx = canvas.getContext('2d');
        }
        if (this._canvas2DCtx && typeof this._canvas2DCtx.setTransform === 'function') {
            this._canvas2DCtx.setTransform(this._dpr, 0, 0, this._dpr, 0, 0);
        }
        this._logger.debug("Canvas attached to GameViewport id#".concat(this._id, " (").concat(this._activeRenderer, ")"));
    };
    /** Detaches the current `<canvas>` and releases renderer resources. */
    GameViewport.prototype.detachCanvas = function () {
        var _a, _b;
        (_a = this._native) === null || _a === void 0 ? void 0 : _a.dispose();
        this._native = null;
        (_b = this._glRenderer) === null || _b === void 0 ? void 0 : _b.dispose();
        this._glRenderer = null;
        this._overlayCanvas = null;
        this._activeRenderer = 'canvas2d';
        this._canvas = null;
        this._canvas2DCtx = null;
        this._logger.debug("Canvas detached from GameViewport id#".concat(this._id));
    };
    Object.defineProperty(GameViewport.prototype, "Canvas2DContext", {
        /**
         * Returns the active `CanvasRenderingContext2D`.
         * @throws Error if no canvas is attached or 2D context acquisition fails.
         */
        get: function () {
            if (this._activeRenderer === 'external' && !this._canvas2DCtx)
                throw new Error('External renderer owns the canvas context.');
            if (this._canvas && !this._canvas2DCtx) {
                this._canvas2DCtx = this._canvas.getContext('2d');
            }
            if (!this._canvas2DCtx) {
                throw new Error('Canvas context being accessed but is not available.');
            }
            return this._canvas2DCtx;
        },
        enumerable: false,
        configurable: true
    });
    /** Clears the logical viewport and fills it with `Config.bgColor`. */
    GameViewport.prototype.clear = function () {
        var width = this._config.width || 0;
        var height = this._config.height || 0;
        if (this._glRenderer) {
            var bg = typeof this._config.bgColor === 'string' ? this._config.bgColor : '#000000';
            this._glRenderer.clear(bg);
            if (this._canvas2DCtx) {
                if (typeof this._canvas2DCtx.setTransform === 'function') {
                    this._canvas2DCtx.setTransform(this._dpr, 0, 0, this._dpr, 0, 0);
                }
                this._canvas2DCtx.clearRect(0, 0, width, height);
            }
            return;
        }
        var ctx = this.Canvas2DContext;
        if (typeof ctx.setTransform === 'function') {
            ctx.setTransform(this._dpr, 0, 0, this._dpr, 0, 0);
        }
        ctx.clearRect(0, 0, width, height);
        ctx.fillStyle = this._config.bgColor || 'blue';
        ctx.fillRect(0, 0, width, height);
    };
    /** Sets the active blend mode (`'normal'`, `'additive'`, or `'multiply'`). */
    GameViewport.prototype.setBlendMode = function (mode) {
        if (this._glRenderer) {
            this._glRenderer.setBlendMode(mode);
            return;
        }
        var ctx = this.Canvas2DContext;
        if (mode === 'additive')
            ctx.globalCompositeOperation = 'lighter';
        else if (mode === 'multiply')
            ctx.globalCompositeOperation = 'multiply';
        else
            ctx.globalCompositeOperation = 'source-over';
    };
    /** Draws a filled (and optionally stroked) rectangle in logical pixels. */
    GameViewport.prototype.drawRect = function (x, y, width, height, color, strokeColor, lineWidth) {
        if (lineWidth === void 0) { lineWidth = 1; }
        if (this._glRenderer) {
            this._glRenderer.drawRect(x, y, width, height, color);
            if (strokeColor && this._canvas2DCtx) {
                this._canvas2DCtx.strokeStyle = strokeColor;
                this._canvas2DCtx.lineWidth = lineWidth;
                this._canvas2DCtx.strokeRect(x, y, width, height);
            }
            return;
        }
        var ctx = this.Canvas2DContext;
        ctx.fillStyle = color;
        ctx.fillRect(x, y, width, height);
        if (strokeColor) {
            ctx.strokeStyle = strokeColor;
            ctx.lineWidth = lineWidth;
            ctx.strokeRect(x, y, width, height);
        }
    };
    /** Draws a filled (and optionally stroked) circle in logical pixels. */
    GameViewport.prototype.drawCircle = function (x, y, radius, color, strokeColor, lineWidth) {
        if (lineWidth === void 0) { lineWidth = 1; }
        var ctx = this.Canvas2DContext;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
        if (strokeColor) {
            ctx.strokeStyle = strokeColor;
            ctx.lineWidth = lineWidth;
            ctx.stroke();
        }
    };
    /** Draws a line segment between `(x1, y1)` and `(x2, y2)` in logical pixels. */
    GameViewport.prototype.drawLine = function (x1, y1, x2, y2, color, lineWidth) {
        if (lineWidth === void 0) { lineWidth = 1; }
        var ctx = this.Canvas2DContext;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.strokeStyle = color;
        ctx.lineWidth = lineWidth;
        ctx.stroke();
    };
    /** Configures screen-space post-processing (`vignette`, `glow`, `tint`). */
    GameViewport.prototype.setPostProcess = function (config) {
        var _a, _b, _c, _d;
        this._postProcess = {
            vignette: Math.min(1, Math.max(0, (_a = config.vignette) !== null && _a !== void 0 ? _a : 0)),
            glow: Math.min(1, Math.max(0, (_b = config.glow) !== null && _b !== void 0 ? _b : 0)),
            tint: (_c = config.tint) !== null && _c !== void 0 ? _c : '#ffffff',
        };
        (_d = this._glRenderer) === null || _d === void 0 ? void 0 : _d.setPostProcess(this._postProcess);
    };
    Object.defineProperty(GameViewport.prototype, "PostProcess", {
        /** Active post-processing settings. */
        get: function () {
            return __assign({}, this._postProcess);
        },
        enumerable: false,
        configurable: true
    });
    /** Flushes batched WebGL2 draw calls and applies post-processing / 2D UI overlay. */
    GameViewport.prototype.flush = function () {
        var _a, _b;
        if (this._native) {
            this._native.flush(this.PostProcess);
            return;
        }
        if (!this._glRenderer) {
            if (this._postProcess.vignette > 0 && this._canvas2DCtx && typeof this._canvas2DCtx.createRadialGradient === 'function') {
                var w = this._config.width || 360;
                var h = this._config.height || 270;
                var ctx = this._canvas2DCtx;
                ctx.save();
                var grad = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.25, w / 2, h / 2, Math.max(w, h) * 0.72);
                grad.addColorStop(0, 'rgba(0,0,0,0)');
                grad.addColorStop(1, "rgba(0,0,0,".concat(this._postProcess.vignette * 0.85, ")"));
                ctx.fillStyle = grad;
                ctx.fillRect(0, 0, w, h);
                ctx.restore();
            }
            if (this._activeRenderer === 'external' && this._overlayCanvas && this._canvas)
                (_b = (_a = this._config).present2D) === null || _b === void 0 ? void 0 : _b.call(_a, this._overlayCanvas, this._canvas);
            return;
        }
        this._glRenderer.flush();
        if (this._overlayCanvas) {
            var w = this._config.width || 360;
            var h = this._config.height || 270;
            this._glRenderer.setBlendMode('normal');
            this._glRenderer.uploadTexture(this._overlayCanvas);
            this._glRenderer.drawImageQuad(this._overlayCanvas, 0, 0, this._overlayCanvas.width, this._overlayCanvas.height, 0, 0, w, h);
            this._glRenderer.flush();
        }
    };
    /**
     * Pushes a `Camera2D` world-to-screen transform onto the 2D context stack.
     * Pair with `endCamera()` after drawing world-space entities.
     * @param camera - Active `Camera2D` instance.
     */
    GameViewport.prototype.beginCamera = function (camera) {
        var ctx = this.Canvas2DContext;
        ctx.save();
        ctx.translate(camera.viewportWidth / 2, camera.viewportHeight / 2);
        ctx.scale(camera.zoom, camera.zoom);
        if (camera.rotation !== 0) {
            ctx.rotate(camera.rotation);
        }
        ctx.translate(-(camera.x + camera.ShakeOffset.x), -(camera.y + camera.ShakeOffset.y));
    };
    /** Restores the 2D context state pushed by `beginCamera()`. */
    GameViewport.prototype.endCamera = function () {
        this.Canvas2DContext.restore();
    };
    Object.defineProperty(GameViewport.prototype, "PagePosition", {
        /** Bounding client rect origin and CSS dimensions of the attached canvas. */
        get: function () {
            var _a;
            var rect = (_a = this._canvas) === null || _a === void 0 ? void 0 : _a.getBoundingClientRect();
            return {
                left: (rect === null || rect === void 0 ? void 0 : rect.left) || 0,
                top: (rect === null || rect === void 0 ? void 0 : rect.top) || 0,
                width: (rect === null || rect === void 0 ? void 0 : rect.width) || this._config.width || 0,
                height: (rect === null || rect === void 0 ? void 0 : rect.height) || this._config.height || 0,
            };
        },
        enumerable: false,
        configurable: true
    });
    /** Converts client viewport coordinates (e.g. MouseEvent.clientX/Y) into logical canvas coordinates. */
    GameViewport.prototype.clientToLogical = function (clientX, clientY) {
        var page = this.PagePosition;
        var logicalWidth = this._config.width || 1;
        var logicalHeight = this._config.height || 1;
        var scaleX = page.width > 0 ? logicalWidth / page.width : 1;
        var scaleY = page.height > 0 ? logicalHeight / page.height : 1;
        return {
            x: (clientX - page.left) * scaleX,
            y: (clientY - page.top) * scaleY,
        };
    };
    /**
     * Draws a `GameElement` using its registered `SpriteConfig` (crop, offset, scale) or raw image source.
     * Outlines active `CollisionBox` bounds when `Config.showCollisions` is true.
     * @param element - Element to render.
     * @param pos - Optional position override in logical canvas pixels.
     */
    GameViewport.prototype.drawElement = function (element, pos) {
        var _a, _b, _c, _d, _e, _f, _g;
        var ctx = this.Canvas2DContext;
        var drawPos = pos !== null && pos !== void 0 ? pos : element.getWorldPosition();
        var rotation = (_a = element.Config.rotation) !== null && _a !== void 0 ? _a : 0;
        var flipX = (_b = element.Config.flipX) !== null && _b !== void 0 ? _b : false;
        var flipY = (_c = element.Config.flipY) !== null && _c !== void 0 ? _c : false;
        var alpha = (_d = element.Config.alpha) !== null && _d !== void 0 ? _d : 1;
        var hasTransform = rotation !== 0 || flipX || flipY || alpha !== 1;
        var spriteKey = element.Config.sprite;
        if (spriteKey) {
            if (hasTransform && typeof ctx.save === 'function') {
                ctx.save();
                ctx.globalAlpha *= alpha;
                ctx.translate(drawPos.x, drawPos.y);
                if (rotation !== 0) {
                    ctx.rotate(rotation);
                }
                if (flipX || flipY) {
                    ctx.scale(flipX ? -1 : 1, flipY ? -1 : 1);
                }
            }
            var targetX = hasTransform ? 0 : drawPos.x;
            var targetY = hasTransform ? 0 : drawPos.y;
            if (this._sprites.hasSprite(spriteKey)) {
                var sprite = this._sprites.getSprite(spriteKey);
                var image = this._sprites.getSource(sprite.source);
                if (image) {
                    var _h = sprite.spriteCoordinates, sx = _h.x, sy = _h.y, sw = _h.width, sh = _h.height;
                    var spriteScale = (_e = element.Config.spriteScale) !== null && _e !== void 0 ? _e : 1;
                    var scale = ((_f = sprite.scale) !== null && _f !== void 0 ? _f : 1) * spriteScale;
                    var dx = targetX + sprite.renderOffset.x * spriteScale;
                    var dy = targetY + sprite.renderOffset.y * spriteScale;
                    ctx.drawImage(image, sx, sy, sw, sh, dx, dy, sw * scale, sh * scale);
                }
            }
            else {
                var image = this._sprites.getSource(spriteKey);
                if (image) {
                    ctx.drawImage(image, targetX, targetY);
                }
            }
            if (hasTransform && typeof ctx.restore === 'function') {
                ctx.restore();
            }
        }
        if (this._config.showCollisions && ((_g = element.Config.collisions) === null || _g === void 0 ? void 0 : _g.Active)) {
            for (var _i = 0, _j = element.Config.collisions.Boxes; _i < _j.length; _i++) {
                var bx = _j[_i];
                ctx.beginPath();
                ctx.strokeStyle = bx.Color;
                ctx.rect(bx.XPos, bx.YPos, bx.Width, bx.Height);
                ctx.stroke();
            }
        }
    };
    /**
     * Draws text at `pos` using `GameFontConfig` (`style`, `variant`, `weight`, `size`, `family`, `color`, and optional stroke).
     * @param text - String to render.
     * @param pos - Top-left position in logical canvas pixels.
     * @param font - Font styling configuration.
     */
    GameViewport.prototype.drawText = function (text, pos, font) {
        var ctx = this.Canvas2DContext;
        pos = pos || { x: 0, y: 0 };
        var style = font.style || 'normal';
        var variant = font.variant || 'normal';
        var weight = font.weight || 'normal';
        var size = font.size || '10px';
        var family = font.family || 'Arial';
        var color = font.color || '#000';
        ctx.font = "".concat(style, " ").concat(variant, " ").concat(weight, " ").concat(size, " ").concat(family);
        ctx.textBaseline = 'top';
        ctx.fillStyle = color;
        ctx.fillText(text, pos.x, pos.y);
        if (font.stroke_width) {
            ctx.strokeStyle = font.stroke_color || '#fff';
            ctx.lineWidth = font.stroke_width;
            ctx.strokeText(text, pos.x, pos.y);
        }
    };
    GameViewport.prototype.applyFontString = function (font) {
        var style = font.style || 'normal';
        var variant = font.variant || 'normal';
        var weight = font.weight || 'normal';
        var size = font.size || '10px';
        var family = font.family || 'Arial';
        if (this._canvas2DCtx) {
            this._canvas2DCtx.font = "".concat(style, " ").concat(variant, " ").concat(weight, " ").concat(size, " ").concat(family);
        }
        var parsed = parseFloat(size);
        return Number.isFinite(parsed) && parsed > 0 ? parsed : 10;
    };
    GameViewport.prototype.measureLineWidth = function (line, fontSizePx) {
        if (this._canvas2DCtx && typeof this._canvas2DCtx.measureText === 'function') {
            return this._canvas2DCtx.measureText(line).width;
        }
        return line.length * fontSizePx * 0.6;
    };
    /**
     * Measures and wraps `text` for a given `font` and optional `maxWidth`.
     * @param text - Input text (supports `\n` paragraphs).
     * @param font - Font styling configuration.
     * @param maxWidth - Maximum line width in logical pixels before wrapping.
     * @param options - Optional wrapping and line-height settings.
     */
    GameViewport.prototype.measureText = function (text, font, maxWidth, options) {
        var _a;
        if (options === void 0) { options = {}; }
        var fontSizePx = this.applyFontString(font);
        var lineHeight = (_a = options.lineHeight) !== null && _a !== void 0 ? _a : Math.ceil(fontSizePx * 1.25);
        var wrap = options.wrap !== false && maxWidth !== undefined && maxWidth > 0;
        var rawParagraphs = text.split('\n');
        var lines = [];
        for (var _i = 0, rawParagraphs_1 = rawParagraphs; _i < rawParagraphs_1.length; _i++) {
            var para = rawParagraphs_1[_i];
            if (!wrap) {
                lines.push(para);
                continue;
            }
            if (para === '') {
                lines.push('');
                continue;
            }
            var words = para.split(/\s+/);
            var current = '';
            for (var _b = 0, words_1 = words; _b < words_1.length; _b++) {
                var word = words_1[_b];
                var candidate = current ? "".concat(current, " ").concat(word) : word;
                if (current && this.measureLineWidth(candidate, fontSizePx) > maxWidth) {
                    lines.push(current);
                    current = word;
                }
                else {
                    current = candidate;
                }
            }
            if (current) {
                lines.push(current);
            }
        }
        var width = 0;
        for (var _c = 0, lines_1 = lines; _c < lines_1.length; _c++) {
            var line = lines_1[_c];
            width = Math.max(width, this.measureLineWidth(line, fontSizePx));
        }
        return {
            width: width,
            height: lines.length * lineHeight,
            lines: lines,
            lineHeight: lineHeight,
        };
    };
    /**
     * Renders wrapped and aligned multi-line text inside `rect`.
     * @param text - Text content to render.
     * @param rect - Target bounding box in logical canvas pixels.
     * @param font - Font styling configuration.
     * @param options - Alignment, wrapping, and line-height options.
     */
    GameViewport.prototype.drawTextBlock = function (text, rect, font, options) {
        var _a, _b;
        if (options === void 0) { options = {}; }
        var ctx = this.Canvas2DContext;
        var metrics = this.measureText(text, font, rect.width, options);
        var fontSizePx = this.applyFontString(font);
        var align = (_a = options.align) !== null && _a !== void 0 ? _a : 'left';
        var valign = (_b = options.valign) !== null && _b !== void 0 ? _b : 'top';
        var startY = rect.y;
        if (valign === 'middle') {
            startY = rect.y + (rect.height - metrics.height) / 2;
        }
        else if (valign === 'bottom') {
            startY = rect.y + rect.height - metrics.height;
        }
        ctx.textBaseline = 'top';
        ctx.fillStyle = font.color || '#000';
        for (var i = 0; i < metrics.lines.length; i += 1) {
            var line = metrics.lines[i];
            var lineW = this.measureLineWidth(line, fontSizePx);
            var x = rect.x;
            if (align === 'center') {
                x = rect.x + (rect.width - lineW) / 2;
            }
            else if (align === 'right') {
                x = rect.x + rect.width - lineW;
            }
            var y = startY + i * metrics.lineHeight;
            ctx.fillText(line, x, y);
            if (font.stroke_width) {
                ctx.strokeStyle = font.stroke_color || '#fff';
                ctx.lineWidth = font.stroke_width;
                ctx.strokeText(line, x, y);
            }
        }
    };
    return GameViewport;
}());

var DEFAULT_CONFIG$3 = {
    source: '',
    spriteCoordinates: {
        x: 0,
        y: 0,
        width: 20,
        height: 20,
    },
    renderOffset: {
        x: 0,
        y: 0,
    },
    scale: 1,
};
/** Manages native `HTMLImageElement` loading and named `SpriteConfig` sub-rectangle definitions. */
var SpriteManager = /** @class */ (function () {
    function SpriteManager(logger) {
        this._cacheBustToken = null;
        this._cacheBustParam = 'v';
        this.sources = Object.create(null);
        this.sprites = Object.create(null);
        this._logger = logger;
        this._loadPromises = Object.create(null);
    }
    /**
     * Creates an empty sprite and image source manager.
     * @param logger - Game logger instance.
     */
    /** @internal */
    SpriteManager.prototype.aliasLoaded = function (from, id) {
        if (this.hasSource(id) || !this.getSource(from))
            throw Error('Invalid image alias');
        this.sources[id] = this.sources[from];
        this._loadPromises[id] = Promise.resolve();
    };
    /**
     * Configures a default cache-busting token appended to all subsequent `addSource()` URLs
     * (e.g., `?v=1.2.0`), preventing stale CDN/browser image caches across deployments.
     * Pass `null` to disable.
     */
    SpriteManager.prototype.setCacheBust = function (token, paramName) {
        if (paramName === void 0) { paramName = 'v'; }
        this._cacheBustToken = token;
        this._cacheBustParam = paramName;
    };
    /**
     * Registers and begins loading an image source using native `HTMLImageElement`.
     * @param id - Unique source identifier.
     * @param path - Image URL or relative asset path.
     * @param options - Optional per-source cache-busting overrides.
     * @returns The created `SpriteSource` entry.
     */
    SpriteManager.prototype.addSource = function (id, path, options) {
        var _this = this;
        var _a, _b;
        if (options === void 0) { options = {}; }
        var token = options.cacheBust === false ? null : ((_a = options.cacheBust) !== null && _a !== void 0 ? _a : this._cacheBustToken);
        var param = (_b = options.cacheBustParam) !== null && _b !== void 0 ? _b : this._cacheBustParam;
        var resolvedPath = appendCacheBust(path, token, param);
        if (typeof Image === 'undefined') {
            var source_1 = {
                path: resolvedPath,
                image: null,
                state: 'error',
                error: 'Image constructor is not available in this environment.',
            };
            this.sources[id] = source_1;
            this._loadPromises[id] = Promise.reject(new Error(source_1.error));
            this._logger.warn("Sprite source '".concat(id, "' could not load: Image API unavailable."));
            return source_1;
        }
        var image = new Image();
        var source = {
            path: resolvedPath,
            image: image,
            state: 'loading',
        };
        this.sources[id] = source;
        this._loadPromises[id] = new Promise(function (resolve, reject) {
            image.onload = function () {
                source.state = 'ready';
                _this._logger.debug("Sprite image source '".concat(id, "' is ready."));
                resolve();
            };
            image.onerror = function () {
                var message = "Failed to load sprite image source '".concat(id, "' from '").concat(resolvedPath, "'.");
                source.state = 'error';
                source.error = message;
                _this._logger.warn(message);
                reject(new Error(message));
            };
            image.src = resolvedPath;
            if (image.complete && image.naturalWidth > 0) {
                source.state = 'ready';
                resolve();
            }
        });
        this._logger.debug("Added Sprite image source '".concat(id, "'."));
        return source;
    };
    /**
     * Returns the loaded `HTMLImageElement` for `id`, or `null` if not found or not yet ready.
     * @param id - Registered source ID.
     */
    SpriteManager.prototype.getSource = function (id) {
        var source = this.sources[id];
        if (!source || !source.image) {
            return null;
        }
        if (source.state === 'ready' || (source.image.complete && source.image.naturalWidth > 0)) {
            return source.image;
        }
        return null;
    };
    /** Returns whether a source ID is registered, regardless of load state. */
    SpriteManager.prototype.hasSource = function (id) {
        return Boolean(this.sources[id]);
    };
    /**
     * Returns the current loading state (`'idle' | 'loading' | 'ready' | 'error'`) for `id`.
     * @param id - Registered source ID.
     * @throws Error if `id` is not registered.
     */
    SpriteManager.prototype.getSourceState = function (id) {
        if (!this.sources[id]) {
            throw new Error("Sprite source ID '".concat(id, "' does not exist."));
        }
        return this.sources[id].state;
    };
    /**
     * Awaits loading of a single source ID, or all registered sources when omitted.
     * @param id - Optional source ID to await.
     * @throws Error if `id` is provided and not registered, or if image loading fails.
     */
    SpriteManager.prototype.preload = function (id) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (id !== undefined) {
                            if (!this._loadPromises[id]) {
                                throw new Error("Sprite source ID '".concat(id, "' does not exist."));
                            }
                            return [2 /*return*/, this._loadPromises[id]];
                        }
                        return [4 /*yield*/, Promise.all(Object.values(this._loadPromises))];
                    case 1:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Registers a reusable `SpriteConfig` (crop rectangle, offset, scale) backed by `sourceId`.
     * @param id - Unique sprite identifier.
     * @param sourceId - Registered source image ID in `sources`.
     * @param config - Crop, offset, and scale configuration.
     * @throws Error if `sourceId` is not registered.
     */
    SpriteManager.prototype.addSprite = function (id, sourceId, config) {
        if (!this.sources[sourceId]) {
            throw new Error("Sprite source ID '".concat(sourceId, "' does not exist"));
        }
        this.sprites[id] = __assign(__assign({}, DEFAULT_CONFIG$3), config);
        this._logger.debug("Generated new Sprite ID#'".concat(id, "'."));
    };
    /**
     * Returns `true` if a named `SpriteConfig` is registered under `id`.
     * @param id - Sprite identifier.
     */
    SpriteManager.prototype.hasSprite = function (id) {
        return Boolean(this.sprites[id]);
    };
    /**
     * Retrieves a registered `SpriteConfig` by ID.
     * @param id - Registered sprite identifier.
     * @throws Error if `id` is not registered.
     */
    SpriteManager.prototype.getSprite = function (id) {
        if (!this.sprites[id]) {
            throw new Error("Sprite '".concat(id, "' does not exist."));
        }
        return this.sprites[id];
    };
    /** Removes a named sprite definition without unloading its shared source image. */
    SpriteManager.prototype.removeSprite = function (id) {
        if (!this.sprites[id])
            return false;
        delete this.sprites[id];
        return true;
    };
    /**
     * Unloads a registered image source and removes any sprites referencing it.
     * @returns `true` if `sourceId` existed and was unloaded.
     */
    SpriteManager.prototype.unload = function (sourceId) {
        if (!this.sources[sourceId]) {
            return false;
        }
        delete this.sources[sourceId];
        delete this._loadPromises[sourceId];
        var spriteKeys = Object.keys(this.sprites);
        for (var i = 0; i < spriteKeys.length; i += 1) {
            var k = spriteKeys[i];
            if (this.sprites[k].source === sourceId) {
                delete this.sprites[k];
            }
        }
        this._logger.debug("Unloaded Sprite source '".concat(sourceId, "'."));
        return true;
    };
    /** Unloads all registered image sources and sprite definitions. */
    SpriteManager.prototype.unloadAll = function () {
        this.sources = Object.create(null);
        this.sprites = Object.create(null);
        this._loadPromises = Object.create(null);
    };
    return SpriteManager;
}());

/** Manages named `GameElement` instances with insertion-order updates and optional depth-sorted drawing. */
var GameElementManager = /** @class */ (function () {
    /**
     * Creates an empty element registry.
     * @param logger - Game logger instance.
     */
    function GameElementManager(logger) {
        this._elements = Object.create(null);
        this._elementIndex = [];
        this._logger = logger;
    }
    /**
     * Registers a `GameElement` by its `Config.name`.
     * @param e - Element instance to add.
     * @throws Error if an element with the same name is already registered.
     */
    GameElementManager.prototype.add = function (e) {
        var _this = this;
        var name = e.Config.name;
        if (this._elements[name]) {
            throw new Error("Element '".concat(name, "' already exists"));
        }
        this._elements[name] = e;
        this._elementIndex.push(e);
        e.setWorldPositionResolver(function (el) { return _this.getWorldPosition(el); });
        this._logger.debug("Added GameElement '".concat(name, "' to manager."));
    };
    /**
     * Returns `true` if an element with `name` is registered.
     * @param name - Element name to check.
     */
    GameElementManager.prototype.has = function (name) {
        return Boolean(this._elements[name]);
    };
    /**
     * Retrieves a registered element by name.
     * @param name - Element name to look up.
     * @throws Error if `name` is not found.
     */
    GameElementManager.prototype.get = function (name) {
        if (!this._elements[name]) {
            throw new Error("Element ".concat(name, " not found"));
        }
        return this._elements[name];
    };
    /**
     * Removes a registered element by name.
     * @param name - Element name to remove.
     * @returns `true` if removed, `false` if not present.
     */
    GameElementManager.prototype.remove = function (name) {
        var existing = this._elements[name];
        if (!existing) {
            return false;
        }
        delete this._elements[name];
        this._elementIndex = this._elementIndex.filter(function (el) { return el !== existing; });
        existing.setWorldPositionResolver(null);
        this._logger.debug("Removed GameElement '".concat(name, "' from manager."));
        return true;
    };
    /** Removes all registered elements. */
    GameElementManager.prototype.clear = function () {
        for (var i = 0; i < this._elementIndex.length; i += 1) {
            this._elementIndex[i].setWorldPositionResolver(null);
        }
        this._elements = Object.create(null);
        this._elementIndex = [];
        this._logger.debug('Cleared all GameElements from manager.');
    };
    Object.defineProperty(GameElementManager.prototype, "All", {
        /** Read-only view of registered elements in insertion order. */
        get: function () {
            return this._elementIndex;
        },
        enumerable: false,
        configurable: true
    });
    /**
     * Resolves the world-space `(x, y)` position of an element by walking its `parent` chain.
     * @param elementOrName - `GameElement` instance or registered element name.
     * @throws Error if a cyclic `parent` chain or missing parent is encountered.
     */
    GameElementManager.prototype.getWorldPosition = function (elementOrName) {
        var _a, _b, _c, _d;
        var current = typeof elementOrName === 'string' ? this.get(elementOrName) : elementOrName;
        var x = 0;
        var y = 0;
        var visited = new Set();
        while (current) {
            var name_1 = current.Config.name;
            if (visited.has(name_1)) {
                throw new Error("Cyclic parent hierarchy detected at element '".concat(name_1, "'."));
            }
            visited.add(name_1);
            x += (_b = (_a = current.Config.pos) === null || _a === void 0 ? void 0 : _a.x) !== null && _b !== void 0 ? _b : 0;
            y += (_d = (_c = current.Config.pos) === null || _c === void 0 ? void 0 : _c.y) !== null && _d !== void 0 ? _d : 0;
            current = current.Config.parent ? this.get(current.Config.parent) : undefined;
        }
        return { x: x, y: y };
    };
    /**
     * Invokes `onUpdate(game, timeDelta)` on every registered element in insertion order.
     * @param game - Owning `Game` instance.
     * @param timeDelta - Simulation step duration in seconds.
     */
    GameElementManager.prototype.update = function (game, timeDelta) {
        for (var i = 0; i < this._elementIndex.length; i += 1) {
            if (this._elementIndex[i].onUpdate && typeof this._elementIndex[i].onUpdate === 'function') {
                this._elementIndex[i].onUpdate(game, timeDelta);
            }
        }
    };
    /**
     * Invokes `onDraw(game, timeDelta)` on every registered element in insertion order.
     * @param game - Owning `Game` instance.
     * @param timeDelta - Frame delta duration in seconds.
     */
    GameElementManager.prototype.redraw = function (game, timeDelta) {
        for (var i = 0; i < this._elementIndex.length; i += 1) {
            if (this._elementIndex[i].onDraw && typeof this._elementIndex[i].onDraw === 'function') {
                this._elementIndex[i].onDraw(game, timeDelta);
            }
        }
    };
    /**
     * Draws elements sorted by `zIndex` ascending, then `pos.y` ascending (for 2.5D/isometric depth).
     * @param game - Owning `Game` instance.
     * @param timeDelta - Frame delta duration in seconds.
     */
    GameElementManager.prototype.redrawSorted = function (game, timeDelta) {
        var sorted = __spreadArray([], this._elementIndex, true).sort(function (a, b) {
            var _a, _b, _c, _d, _e, _f;
            var zDiff = ((_a = a.Config.zIndex) !== null && _a !== void 0 ? _a : 0) - ((_b = b.Config.zIndex) !== null && _b !== void 0 ? _b : 0);
            if (zDiff !== 0)
                return zDiff;
            return ((_d = (_c = a.Config.pos) === null || _c === void 0 ? void 0 : _c.y) !== null && _d !== void 0 ? _d : 0) - ((_f = (_e = b.Config.pos) === null || _e === void 0 ? void 0 : _e.y) !== null && _f !== void 0 ? _f : 0);
        });
        for (var i = 0; i < sorted.length; i += 1) {
            if (sorted[i].onDraw && typeof sorted[i].onDraw === 'function') {
                sorted[i].onDraw(game, timeDelta);
            }
        }
    };
    return GameElementManager;
}());

var DEFAULT_CONFIG$2 = {
    family: 'Arial',
    size: '10px',
    color: 'black',
    style: 'normal',
    variant: 'normal',
    weight: 'normal',
};
/** Registry of named `GameFontConfig` definitions; includes `'default'` out of the box. */
var GameFontManager = /** @class */ (function () {
    /**
     * Creates a font manager pre-populated with a `'default'` font config.
     * @param logger - Game logger instance.
     */
    function GameFontManager(logger) {
        this._logger = logger;
        this._fonts = {};
        this.add('default');
    }
    /**
     * Registers a named font configuration, merging with default values.
     * @param id - Unique font identifier.
     * @param config - Partial font styling overrides.
     * @throws Error if `id` is already registered.
     */
    GameFontManager.prototype.add = function (id, config) {
        if (config === void 0) { config = {}; }
        if (this._fonts[id]) {
            throw new Error("Font '".concat(id, "' already set"));
        }
        this._fonts[id] = __assign(__assign({}, DEFAULT_CONFIG$2), config);
        this._logger.debug("Added font '".concat(id, "'"));
    };
    /**
     * Retrieves a registered font configuration by ID.
     * @param id - Registered font identifier.
     * @throws Error if `id` is not registered.
     */
    GameFontManager.prototype.get = function (id) {
        if (!this._fonts[id]) {
            throw new Error("Font '".concat(id, "' not set"));
        }
        return this._fonts[id];
    };
    /** Whether a named font configuration is registered. */
    GameFontManager.prototype.has = function (id) { return Boolean(this._fonts[id]); };
    /** Removes a named configuration; the built-in `default` font is retained. */
    GameFontManager.prototype.remove = function (id) {
        if (id === 'default')
            return false;
        var existed = this.has(id);
        delete this._fonts[id];
        return existed;
    };
    return GameFontManager;
}());

/** Single pooled `HTMLAudioElement` wrapper managed by `SoundMixer`. */
var SoundChannel = /** @class */ (function () {
    /** Creates a channel; guards `new Audio()` when running in non-DOM environments. */
    function SoundChannel() {
        var _this = this;
        this.status = 'ready';
        if (typeof Audio !== 'undefined') {
            this.audio = new Audio();
            this.audio.onplay = function () { _this.status = 'playing'; };
            this.audio.onplaying = function () { _this.status = 'playing'; };
            this.audio.onwaiting = function () { _this.status = 'ready'; };
            this.audio.onpause = function () {
                if (_this.status === 'playing') {
                    _this.status = 'paused';
                }
            };
            this.audio.onended = function () { _this.status = 'ready'; };
        }
        else {
            this.audio = null;
        }
    }
    /** @internal */
    SoundChannel.prototype.setVolume = function (value) { if (this.audio)
        this.audio.volume = Math.max(0, Math.min(1, value)); };
    Object.defineProperty(SoundChannel.prototype, "Status", {
        /** Current playback status (`'ready'`, `'playing'`, or `'paused'`). */
        get: function () {
            return this.status;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(SoundChannel.prototype, "Source", {
        /** Currently assigned audio source URL. */
        get: function () {
            var _a, _b;
            return (_b = (_a = this.audio) === null || _a === void 0 ? void 0 : _a.src) !== null && _b !== void 0 ? _b : '';
        },
        /** Assigns the audio source URL to play on this channel. */
        set: function (value) {
            if (this.audio) {
                this.audio.src = value;
            }
        },
        enumerable: false,
        configurable: true
    });
    /**
     * Attempts playback on this channel. Resets status to `'ready'` if playback fails or is blocked.
     * @returns `true` if playback started, `false` otherwise.
     */
    SoundChannel.prototype.play = function () {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        if (typeof window === 'undefined' || !this.audio) {
                            return [2 /*return*/, false];
                        }
                        _b.label = 1;
                    case 1:
                        _b.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, this.audio.play()];
                    case 2:
                        _b.sent();
                        this.status = 'playing';
                        return [2 /*return*/, true];
                    case 3:
                        _b.sent();
                        this.status = 'ready';
                        return [2 /*return*/, false];
                    case 4: return [2 /*return*/];
                }
            });
        });
    };
    /** Pauses playback without resetting the playback position. */
    SoundChannel.prototype.pause = function () {
        if (typeof window !== 'undefined' && this.audio) {
            this.audio.pause();
        }
    };
    /** Stops playback, resets `currentTime` to `0`, and marks the channel `'ready'`. */
    SoundChannel.prototype.stop = function () {
        if (typeof window !== 'undefined' && this.audio) {
            this.audio.pause();
            try {
                this.audio.currentTime = 0;
            }
            catch (_a) {
                // Ignore if media is not seekable yet.
            }
        }
        this.status = 'ready';
    };
    /** Mutes this audio channel. */
    SoundChannel.prototype.mute = function () {
        if (typeof window !== 'undefined' && this.audio) {
            this.audio.muted = true;
        }
    };
    /** Unmutes this audio channel. */
    SoundChannel.prototype.unmute = function () {
        if (typeof window !== 'undefined' && this.audio) {
            this.audio.muted = false;
        }
    };
    return SoundChannel;
}());

/**
 * Manages registered audio sources, Web Audio API buses (`master`, `sfx`, `music`),
 * `AudioBuffer` preloading, and pooled `SoundChannel` fallback playback.
 */
var SoundMixer = /** @class */ (function () {
    /**
     * Creates a new `SoundMixer` with `master`, `sfx`, and `music` buses plus fallback channels.
     * @param logger - Game logger instance.
     * @param channelCount - Number of fallback `SoundChannel` slots to reserve (default `10`).
     */
    function SoundMixer(logger, channelCount) {
        if (channelCount === void 0) { channelCount = 10; }
        this.routes = new Map();
        this.activeMusicGain = null;
        this.cacheBustToken = null;
        this.cacheBustParam = 'v';
        this.loading = false;
        this.logger = logger;
        this.sources = {};
        this.sourceRegistrations = {};
        this.sourceStates = {};
        this.buffers = {};
        this.channels = [];
        this.buses = {};
        this.activeWebSources = new Set();
        this.activeMusicSource = null;
        this.audioCtx = this.createAudioContext();
        this.initBus('master', 1);
        this.initBus('sfx', 1);
        this.initBus('music', 1);
        this.logger.info("Initiating ".concat(channelCount, " Audio Channels..."));
        for (var i = 0; i < channelCount; i += 1) {
            this.channels[i] = new SoundChannel();
            this.channels[i].mute();
        }
    }
    SoundMixer.prototype.createAudioContext = function () {
        var _a, _b;
        if (typeof window === 'undefined') {
            return null;
        }
        var Ctor = (_b = (_a = window.AudioContext) !== null && _a !== void 0 ? _a : window.webkitAudioContext) !== null && _b !== void 0 ? _b : globalThis.AudioContext;
        if (typeof Ctor !== 'function') {
            return null;
        }
        try {
            return new Ctor();
        }
        catch (_c) {
            return null;
        }
    };
    SoundMixer.prototype.initBus = function (name, volume) {
        var _a;
        var gainNode = null;
        if (this.audioCtx && typeof this.audioCtx.createGain === 'function') {
            gainNode = this.audioCtx.createGain();
            gainNode.gain.value = volume;
            if (name === 'master') {
                gainNode.connect(this.audioCtx.destination);
            }
            else {
                var master = (_a = this.buses['master']) === null || _a === void 0 ? void 0 : _a.gainNode;
                if (master) {
                    gainNode.connect(master);
                }
                else {
                    gainNode.connect(this.audioCtx.destination);
                }
            }
        }
        this.buses[name] = { volume: volume, muted: false, gainNode: gainNode };
    };
    /** @internal */
    SoundMixer.prototype.aliasLoaded = function (from, id) {
        if (this.sources[id] || this.sourceStates[from] !== 'ready')
            throw Error('Invalid sound alias');
        this.sources[id] = this.sources[from];
        this.sourceStates[id] = 'ready';
        if (this.buffers[from])
            this.buffers[id] = this.buffers[from];
        return this.sourceRegistrations[id] = {};
    };
    /** @internal */
    SoundMixer.prototype.setLoading = function (active) {
        this.loading = active;
        for (var _i = 0, _a = this.channels; _i < _a.length; _i++) {
            var channel = _a[_i];
            if (channel.Status === 'playing')
                active ? channel.mute() : channel.unmute();
        }
        for (var _b = 0, _c = Object.keys(this.buses); _b < _c.length; _b++) {
            var name_1 = _c[_b];
            this.applyBusGain(name_1);
        }
    };
    SoundMixer.prototype.applyBusGain = function (name) {
        var _this = this;
        this.routes.forEach(function (_a, channel) {
            var bus = _a.bus, gain = _a.gain;
            if (name !== 'master' && name !== bus)
                return;
            var muted = _this.isBusMuted('master') || _this.isBusMuted(bus);
            var master = bus === 'master' ? 1 : _this.getBusVolume('master');
            channel.setVolume(muted ? 0 : master * _this.getBusVolume(bus) * gain);
        });
        var bus = this.buses[name];
        if (!bus || !bus.gainNode)
            return;
        var target = this.loading || bus.muted ? 0 : bus.volume;
        bus.gainNode.gain.value = target;
        if (this.audioCtx && typeof bus.gainNode.gain.setValueAtTime === 'function') {
            bus.gainNode.gain.setValueAtTime(target, this.audioCtx.currentTime);
        }
    };
    /**
     * Resumes the underlying `AudioContext` if suspended (call on user gesture).
     */
    SoundMixer.prototype.unlock = function () {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        if (!(this.audioCtx && this.audioCtx.state === 'suspended' && typeof this.audioCtx.resume === 'function')) return [3 /*break*/, 4];
                        _b.label = 1;
                    case 1:
                        _b.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, this.audioCtx.resume()];
                    case 2:
                        _b.sent();
                        return [3 /*break*/, 4];
                    case 3:
                        _b.sent();
                        return [3 /*break*/, 4];
                    case 4: return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Sets the volume (`0..1`) of a named audio bus (creating it if needed).
     * @param bus - Bus name (e.g. `'master'`, `'sfx'`, `'music'`).
     * @param volume - Clamped gain in `0..1`.
     */
    SoundMixer.prototype.setBusVolume = function (bus, volume) {
        var clamped = Math.min(1, Math.max(0, volume));
        if (!this.buses[bus]) {
            this.initBus(bus, clamped);
        }
        else {
            this.buses[bus].volume = clamped;
            this.applyBusGain(bus);
        }
    };
    /** Returns the configured volume (`0..1`) for `bus` (defaults to `1`). */
    SoundMixer.prototype.getBusVolume = function (bus) {
        var _a, _b;
        return (_b = (_a = this.buses[bus]) === null || _a === void 0 ? void 0 : _a.volume) !== null && _b !== void 0 ? _b : 1;
    };
    /**
     * Mutes or unmutes a named audio bus.
     * @param bus - Bus name.
     * @param muted - Whether the bus should be muted.
     */
    SoundMixer.prototype.setBusMuted = function (bus, muted) {
        if (!this.buses[bus]) {
            this.initBus(bus, 1);
        }
        this.buses[bus].muted = muted;
        this.applyBusGain(bus);
    };
    /** Returns `true` if `bus` is muted. */
    SoundMixer.prototype.isBusMuted = function (bus) {
        var _a;
        return Boolean((_a = this.buses[bus]) === null || _a === void 0 ? void 0 : _a.muted);
    };
    /** Returns the preload state (`'idle' | 'loading' | 'ready' | 'error'`) for `id`. */
    SoundMixer.prototype.getSourceState = function (id) {
        var _a;
        if (!this.sources[id]) {
            throw new Error("Sound source '".concat(id, "' does not exist"));
        }
        return (_a = this.sourceStates[id]) !== null && _a !== void 0 ? _a : 'idle';
    };
    /** Stable identity of a registered source, or null if absent. Useful to reconcile generated registrations. */
    SoundMixer.prototype.getSourceRegistration = function (id) {
        var _a;
        return (_a = this.sourceRegistrations[id]) !== null && _a !== void 0 ? _a : null;
    };
    SoundMixer.prototype.getNextAvailableChannel = function () {
        var index = this.channels.findIndex(function (c) { return c.Status === 'ready'; });
        if (index < 0)
            throw new Error('Too much audio playing at once');
        return index;
    };
    /**
     * Configures a default cache-busting token for all subsequent `addSource()` URLs
     * and an optional `fetch()` cache mode (e.g., `'no-store'` or `'reload'`).
     * Pass `null` to disable URL cache busting.
     */
    SoundMixer.prototype.setCacheBust = function (token, paramName, fetchCache) {
        if (paramName === void 0) { paramName = 'v'; }
        this.cacheBustToken = token;
        this.cacheBustParam = paramName;
        this.fetchCacheMode = fetchCache;
    };
    /**
     * Registers an audio source URI under a unique identifier.
     * @param id - Unique sound identifier.
     * @param path - Audio file URL or relative path.
     * @param options - Optional per-source cache-busting overrides.
     * @throws Error if `id` is already registered.
     */
    SoundMixer.prototype.addSource = function (id, path, options) {
        var _a, _b;
        if (options === void 0) { options = {}; }
        if (this.sources[id]) {
            throw new Error("Sound source '".concat(id, "' already exists"));
        }
        var token = options.cacheBust === false ? null : ((_a = options.cacheBust) !== null && _a !== void 0 ? _a : this.cacheBustToken);
        var param = (_b = options.cacheBustParam) !== null && _b !== void 0 ? _b : this.cacheBustParam;
        var resolvedPath = appendCacheBust(path, token, param);
        this.sources[id] = resolvedPath;
        this.sourceRegistrations[id] = Object.freeze({ url: resolvedPath });
        this.sourceStates[id] = 'idle';
        this.logger.debug("Added sound '".concat(id, "' with source '").concat(resolvedPath, "'"));
    };
    /**
     * Fetches and decodes audio into `AudioBuffer` for low-latency Web Audio playback.
     * @param id - Optional sound ID; preloads all registered sources when omitted.
     */
    SoundMixer.prototype.preload = function (id, signal) {
        return __awaiter(this, void 0, void 0, function () {
            var ids, _i, ids_1, targetId, path, response, res, _a, _b, arrayBuf, decoded, err_1;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        ids = id !== undefined ? [id] : Object.keys(this.sources);
                        _i = 0, ids_1 = ids;
                        _c.label = 1;
                    case 1:
                        if (!(_i < ids_1.length)) return [3 /*break*/, 18];
                        targetId = ids_1[_i];
                        path = this.sources[targetId];
                        if (!path) {
                            throw new Error("Sound source '".concat(targetId, "' does not exist"));
                        }
                        if (this.buffers[targetId])
                            return [3 /*break*/, 17];
                        if (!(!this.audioCtx || typeof fetch !== 'function')) return [3 /*break*/, 5];
                        if (!(signal && typeof fetch === 'function')) return [3 /*break*/, 4];
                        return [4 /*yield*/, fetch(path, { signal: signal })];
                    case 2:
                        response = _c.sent();
                        if (!response.ok)
                            throw Error('Audio unavailable');
                        return [4 /*yield*/, response.arrayBuffer()];
                    case 3:
                        _c.sent();
                        if (signal.aborted)
                            return [2 /*return*/];
                        _c.label = 4;
                    case 4:
                        this.sourceStates[targetId] = 'ready';
                        return [3 /*break*/, 17];
                    case 5:
                        this.sourceStates[targetId] = 'loading';
                        _c.label = 6;
                    case 6:
                        _c.trys.push([6, 16, , 17]);
                        if (!signal) return [3 /*break*/, 8];
                        return [4 /*yield*/, fetch(path, { cache: this.fetchCacheMode, signal: signal })];
                    case 7:
                        _a = _c.sent();
                        return [3 /*break*/, 13];
                    case 8:
                        if (!this.fetchCacheMode) return [3 /*break*/, 10];
                        return [4 /*yield*/, fetch(path, { cache: this.fetchCacheMode })];
                    case 9:
                        _b = _c.sent();
                        return [3 /*break*/, 12];
                    case 10: return [4 /*yield*/, fetch(path)];
                    case 11:
                        _b = _c.sent();
                        _c.label = 12;
                    case 12:
                        _a = _b;
                        _c.label = 13;
                    case 13:
                        res = _a;
                        if (res.ok === false)
                            throw Error('Audio unavailable');
                        return [4 /*yield*/, res.arrayBuffer()];
                    case 14:
                        arrayBuf = _c.sent();
                        return [4 /*yield*/, this.audioCtx.decodeAudioData(arrayBuf)];
                    case 15:
                        decoded = _c.sent();
                        if (signal === null || signal === void 0 ? void 0 : signal.aborted)
                            return [2 /*return*/];
                        this.buffers[targetId] = decoded;
                        this.sourceStates[targetId] = 'ready';
                        return [3 /*break*/, 17];
                    case 16:
                        err_1 = _c.sent();
                        if (signal === null || signal === void 0 ? void 0 : signal.aborted)
                            return [2 /*return*/];
                        this.sourceStates[targetId] = 'error';
                        this.logger.warn("Failed to preload sound '".concat(targetId, "' from '").concat(path, "'."));
                        throw err_1;
                    case 17:
                        _i++;
                        return [3 /*break*/, 1];
                    case 18: return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Plays a registered sound using Web Audio (if preloaded) or fallback `SoundChannel`.
     * @param id - Registered sound identifier.
     * @param options - Optional bus, volume, loop, and playback rate settings.
     * @returns `true` if playback started, `false` if blocked or in a non-DOM environment.
     */
    SoundMixer.prototype.play = function (id, options) {
        var _a, _b, _c, _d, _e, _f, _g;
        if (options === void 0) { options = {}; }
        return __awaiter(this, void 0, void 0, function () {
            var busName, source_1, gain, busGain, dest, panner, sourceIndex, started;
            var _this = this;
            return __generator(this, function (_h) {
                switch (_h.label) {
                    case 0:
                        if (!this.sources[id]) {
                            throw new Error("Sound source '".concat(id, "' does not exist"));
                        }
                        if (typeof window === 'undefined') {
                            return [2 /*return*/, false];
                        }
                        if (this.loading)
                            return [2 /*return*/, false];
                        busName = (_a = options.bus) !== null && _a !== void 0 ? _a : 'sfx';
                        if (!this.buses[busName]) {
                            this.initBus(busName, 1);
                        }
                        if (((_b = this.buses['master']) === null || _b === void 0 ? void 0 : _b.muted) || ((_c = this.buses[busName]) === null || _c === void 0 ? void 0 : _c.muted)) {
                            return [2 /*return*/, false];
                        }
                        if (!(this.audioCtx && this.buffers[id])) return [3 /*break*/, 2];
                        return [4 /*yield*/, this.unlock()];
                    case 1:
                        _h.sent();
                        source_1 = this.audioCtx.createBufferSource();
                        source_1.buffer = this.buffers[id];
                        source_1.loop = Boolean(options.loop);
                        if (options.rate !== undefined) {
                            source_1.playbackRate.value = options.rate;
                        }
                        gain = this.audioCtx.createGain();
                        gain.gain.value = Math.min(1, Math.max(0, (_d = options.volume) !== null && _d !== void 0 ? _d : 1));
                        source_1.connect(gain);
                        busGain = this.buses[busName].gainNode;
                        dest = busGain !== null && busGain !== void 0 ? busGain : this.audioCtx.destination;
                        if (options.pan !== undefined && typeof this.audioCtx.createStereoPanner === 'function') {
                            panner = this.audioCtx.createStereoPanner();
                            panner.pan.value = Math.min(1, Math.max(-1, options.pan));
                            gain.connect(panner);
                            panner.connect(dest);
                        }
                        else {
                            gain.connect(dest);
                        }
                        this.activeWebSources.add(source_1);
                        source_1.onended = function () {
                            _this.activeWebSources.delete(source_1);
                        };
                        source_1.start(0);
                        return [2 /*return*/, true];
                    case 2:
                        if (((_e = this.buses['master']) === null || _e === void 0 ? void 0 : _e.muted) || ((_f = this.buses[busName]) === null || _f === void 0 ? void 0 : _f.muted)) {
                            return [2 /*return*/, false];
                        }
                        sourceIndex = this.getNextAvailableChannel();
                        this.logger.debug("Playing ".concat(id, " on channel#").concat(sourceIndex));
                        this.channels[sourceIndex].Source = this.sources[id];
                        this.routes.set(this.channels[sourceIndex], { bus: busName, gain: Math.min(1, Math.max(0, (_g = options.volume) !== null && _g !== void 0 ? _g : 1)) });
                        this.applyBusGain(busName);
                        this.channels[sourceIndex].unmute();
                        return [4 /*yield*/, this.channels[sourceIndex].play()];
                    case 3:
                        started = _h.sent();
                        if (!started) {
                            this.channels[sourceIndex].mute();
                            this.logger.warn("Failed to play sound '".concat(id, "' on channel#").concat(sourceIndex));
                        }
                        return [2 /*return*/, started];
                }
            });
        });
    };
    /**
     * Starts looping background music on the `'music'` bus, stopping any previous music track.
     * @param id - Registered sound identifier.
     * @param options - Optional volume/loop overrides (`loop` defaults to `true`).
     */
    SoundMixer.prototype.playMusic = function (id, options) {
        var _a, _b, _c;
        if (options === void 0) { options = {}; }
        return __awaiter(this, void 0, void 0, function () {
            var source_2, gain, musicBus;
            var _this = this;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        this.stopMusic();
                        if (typeof window === 'undefined') {
                            return [2 /*return*/, false];
                        }
                        if (!(this.audioCtx && this.buffers[id])) return [3 /*break*/, 2];
                        return [4 /*yield*/, this.unlock()];
                    case 1:
                        _d.sent();
                        source_2 = this.audioCtx.createBufferSource();
                        source_2.buffer = this.buffers[id];
                        source_2.loop = (_a = options.loop) !== null && _a !== void 0 ? _a : true;
                        gain = this.audioCtx.createGain();
                        gain.gain.value = Math.min(1, Math.max(0, (_b = options.volume) !== null && _b !== void 0 ? _b : 1));
                        source_2.connect(gain);
                        musicBus = (_c = this.buses['music']) === null || _c === void 0 ? void 0 : _c.gainNode;
                        if (musicBus) {
                            gain.connect(musicBus);
                        }
                        else {
                            gain.connect(this.audioCtx.destination);
                        }
                        this.activeMusicSource = source_2;
                        this.activeMusicGain = gain;
                        this.activeWebSources.add(source_2);
                        source_2.onended = function () {
                            _this.activeWebSources.delete(source_2);
                            if (_this.activeMusicSource === source_2) {
                                _this.activeMusicSource = null;
                            }
                        };
                        source_2.start(0);
                        return [2 /*return*/, true];
                    case 2: return [2 /*return*/, this.play(id, __assign(__assign({}, options), { bus: 'music' }))];
                }
            });
        });
    };
    /**
     * Computes 2D spatial `{ volume, pan }` from `sourcePos` relative to `listenerPos`.
     */
    SoundMixer.computeSpatialMix = function (sourcePos, listenerPos, maxDistance, baseVolume, panRange) {
        if (maxDistance === void 0) { maxDistance = 600; }
        if (baseVolume === void 0) { baseVolume = 1; }
        if (panRange === void 0) { panRange = maxDistance * 0.6; }
        var dx = sourcePos.x - listenerPos.x;
        var dy = sourcePos.y - listenerPos.y;
        var dist = Math.hypot(dx, dy);
        if (maxDistance <= 0 || dist >= maxDistance) {
            return { volume: 0, pan: 0 };
        }
        var attenuation = Math.max(0, 1 - dist / maxDistance);
        var panDenom = Math.max(1, panRange);
        var pan = Math.min(1, Math.max(-1, dx / panDenom));
        return {
            volume: Math.min(1, Math.max(0, baseVolume * attenuation)),
            pan: pan,
        };
    };
    /**
     * Plays a sound with automatic 2D stereo panning and distance volume attenuation.
     */
    SoundMixer.prototype.playSpatial = function (id, sourcePos, listenerPos, options) {
        var _a, _b, _c;
        if (options === void 0) { options = {}; }
        return __awaiter(this, void 0, void 0, function () {
            var maxDistance, mix;
            return __generator(this, function (_d) {
                if (!this.sources[id]) {
                    throw new Error("Sound source '".concat(id, "' does not exist"));
                }
                maxDistance = (_a = options.maxDistance) !== null && _a !== void 0 ? _a : 600;
                mix = SoundMixer.computeSpatialMix(sourcePos, listenerPos, maxDistance, (_b = options.volume) !== null && _b !== void 0 ? _b : 1, (_c = options.panRange) !== null && _c !== void 0 ? _c : maxDistance * 0.6);
                if (mix.volume <= 0)
                    return [2 /*return*/, false];
                return [2 /*return*/, this.play(id, __assign(__assign({}, options), { volume: mix.volume, pan: mix.pan }))];
            });
        });
    };
    /**
     * Smoothly crossfades from the active Web Audio music track to `id` over `durationSeconds`.
     */
    SoundMixer.prototype.crossfadeMusic = function (id, durationSeconds, options) {
        var _a, _b, _c;
        if (durationSeconds === void 0) { durationSeconds = 1; }
        if (options === void 0) { options = {}; }
        return __awaiter(this, void 0, void 0, function () {
            var now, fadeSec, oldSource, oldGain, source, targetVol, gain, musicBus;
            var _this = this;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        if (typeof window === 'undefined') {
                            return [2 /*return*/, false];
                        }
                        if (!this.audioCtx || !this.buffers[id] || durationSeconds <= 0) {
                            return [2 /*return*/, this.playMusic(id, options)];
                        }
                        return [4 /*yield*/, this.unlock()];
                    case 1:
                        _d.sent();
                        now = this.audioCtx.currentTime;
                        fadeSec = Math.max(0.02, durationSeconds);
                        oldSource = this.activeMusicSource;
                        oldGain = this.activeMusicGain;
                        if (oldSource && oldGain) {
                            try {
                                oldGain.gain.setValueAtTime(oldGain.gain.value, now);
                                oldGain.gain.linearRampToValueAtTime(0, now + fadeSec);
                                oldSource.stop(now + fadeSec + 0.02);
                            }
                            catch (_e) {
                                // Ignore if already stopped.
                            }
                        }
                        source = this.audioCtx.createBufferSource();
                        source.buffer = this.buffers[id];
                        source.loop = (_a = options.loop) !== null && _a !== void 0 ? _a : true;
                        targetVol = Math.min(1, Math.max(0, (_b = options.volume) !== null && _b !== void 0 ? _b : 1));
                        gain = this.audioCtx.createGain();
                        gain.gain.setValueAtTime(0, now);
                        gain.gain.linearRampToValueAtTime(targetVol, now + fadeSec);
                        source.connect(gain);
                        musicBus = (_c = this.buses['music']) === null || _c === void 0 ? void 0 : _c.gainNode;
                        gain.connect(musicBus !== null && musicBus !== void 0 ? musicBus : this.audioCtx.destination);
                        this.activeMusicSource = source;
                        this.activeMusicGain = gain;
                        this.activeWebSources.add(source);
                        source.onended = function () {
                            _this.activeWebSources.delete(source);
                            if (_this.activeMusicSource === source) {
                                _this.activeMusicSource = null;
                                _this.activeMusicGain = null;
                            }
                        };
                        source.start(0);
                        return [2 /*return*/, true];
                }
            });
        });
    };
    /** Stops the currently playing Web Audio music track, if any. */
    SoundMixer.prototype.stopMusic = function () {
        if (this.activeMusicSource) {
            try {
                this.activeMusicSource.stop();
            }
            catch (_a) {
                // Ignore if already stopped.
            }
            this.activeWebSources.delete(this.activeMusicSource);
            this.activeMusicSource = null;
            this.activeMusicGain = null;
        }
    };
    /** Stops all Web Audio sources and fallback channels, returning every channel to `'ready'`. */
    SoundMixer.prototype.stopAll = function () {
        this.logger.info('Stopping audio channels');
        this.stopMusic();
        var webSources = Array.from(this.activeWebSources);
        for (var i = 0; i < webSources.length; i += 1) {
            try {
                webSources[i].stop();
            }
            catch (_a) {
                // Ignore if already stopped.
            }
        }
        this.activeWebSources.clear();
        for (var _i = 0, _b = this.channels; _i < _b.length; _i++) {
            var c = _b[_i];
            c.stop();
            c.mute();
        }
        if (this.audioCtx && typeof this.audioCtx.suspend === 'function' && this.audioCtx.state === 'running') {
            void this.audioCtx.suspend().catch(function () { });
        }
    };
    /** Stops all audio and closes the underlying Web Audio `AudioContext`, if open. */
    SoundMixer.prototype.dispose = function () {
        this.stopAll();
        if (this.audioCtx && typeof this.audioCtx.close === 'function' && this.audioCtx.state !== 'closed') {
            void this.audioCtx.close().catch(function () { });
        }
        this.audioCtx = null;
    };
    /** Recreates the Web Audio context after disposal, preserving registered assets and bus settings. */
    SoundMixer.prototype.reopen = function () {
        if (this.audioCtx)
            return;
        var settings = Object.entries(this.buses).map(function (_a) {
            var id = _a[0], bus = _a[1];
            return ({ id: id, volume: bus.volume, muted: bus.muted });
        });
        this.audioCtx = this.createAudioContext();
        if (!this.audioCtx)
            return;
        this.buses = {};
        for (var _i = 0, _a = settings.sort(function (a, b) { return Number(b.id === 'master') - Number(a.id === 'master'); }); _i < _a.length; _i++) {
            var _b = _a[_i], id = _b.id, volume = _b.volume, muted = _b.muted;
            this.initBus(id, volume);
            this.setBusMuted(id, muted);
        }
    };
    /** Unloads a registered sound source and its decoded `AudioBuffer`. */
    SoundMixer.prototype.unload = function (id) {
        var existed = Boolean(this.sources[id]);
        delete this.sources[id];
        delete this.sourceRegistrations[id];
        delete this.sourceStates[id];
        delete this.buffers[id];
        return existed;
    };
    /** Unloads all registered sound sources and decoded `AudioBuffer`s. */
    SoundMixer.prototype.unloadAll = function () {
        this.stopAll();
        this.sources = {};
        this.sourceRegistrations = {};
        this.sourceStates = {};
        this.buffers = {};
    };
    return SoundMixer;
}());

/** Log severity threshold controlling which messages are emitted to the console. */
var GameLogLevels;
(function (GameLogLevels) {
    GameLogLevels[GameLogLevels["warn"] = 0] = "warn";
    GameLogLevels[GameLogLevels["info"] = 1] = "info";
    GameLogLevels[GameLogLevels["debug"] = 2] = "debug";
})(GameLogLevels || (GameLogLevels = {}));
/** Per-game-instance console logger prefixed with the game ID. */
var GameLog = /** @class */ (function () {
    /**
     * Creates a logger bound to a game instance ID.
     * @param gameId - Game instance identifier.
     * @param logLevel - Minimum severity level to emit.
     */
    function GameLog(gameId, logLevel) {
        this.logLevel = logLevel;
        this.gameId = gameId;
    }
    /**
     * Emits a debug message when `logLevel` is `GameLogLevels.debug`.
     * @param message - Message text to log.
     */
    GameLog.prototype.debug = function (message) {
        if (this.logLevel == GameLogLevels.debug) {
            console.log("[GID".concat(this.gameId, "][DEBUG] ").concat(message));
        }
    };
    /**
     * Emits an info message when `logLevel` is `info` or `debug`.
     * @param message - Message text to log.
     */
    GameLog.prototype.info = function (message) {
        if (this.logLevel >= GameLogLevels.info) {
            console.log("[GID".concat(this.gameId, "][INFO] ").concat(message));
        }
    };
    /**
     * Emits a warning message when `logLevel` is `warn` or higher.
     * @param message - Message text to log.
     */
    GameLog.prototype.warn = function (message) {
        if (this.logLevel >= GameLogLevels.warn) {
            console.log("[GID".concat(this.gameId, "][WARN] ").concat(message));
        }
    };
    return GameLog;
}());

/**
 * Action-mapped input state tracker supporting `isActionPressed`, `isActionJustPressed`,
 * and `isActionJustReleased` per fixed simulation step across keyboard, mouse, gamepad, and touch.
 */
var InputManager = /** @class */ (function () {
    function InputManager() {
        this._bindings = new Map();
        this._keysDown = new Set();
        this._mouseDown = new Set();
        this._gamepadDown = new Map();
        this._touches = new Map();
        this._prevActions = new Set();
        this._currActions = new Set();
        this._suppressed = false;
        this._blockedKeys = new Set();
        this._blockedMouse = new Set();
        this._blockedGamepad = new Set();
        this._blockedAxes = new Set();
        this._blockedTouches = new Set();
    }
    /** Whether a key must be released before it can become gameplay input again. */
    InputManager.prototype.isKeyBlocked = function (key) { return this._suppressed || this._blockedKeys.has(key); };
    /** Suppress gameplay input until modal ownership ends; held controls require release. */
    InputManager.prototype.setSuppressed = function (suppressed) {
        if (suppressed === this._suppressed)
            return;
        if (suppressed) {
            for (var _i = 0, _a = Array.from(this._keysDown); _i < _a.length; _i++) {
                var key = _a[_i];
                this._blockedKeys.add(key);
            }
            for (var _b = 0, _c = Array.from(this._mouseDown); _b < _c.length; _b++) {
                var button = _c[_b];
                this._blockedMouse.add(button);
            }
            for (var _d = 0, _e = Array.from(this._gamepadDown); _d < _e.length; _d++) {
                var _f = _e[_d], index = _f[0], buttons = _f[1];
                for (var _g = 0, _h = Array.from(buttons); _g < _h.length; _g++) {
                    var button = _h[_g];
                    this._blockedGamepad.add("".concat(index, ":").concat(button));
                }
            }
            for (var _j = 0, _k = Array.from(this._touches.keys()); _j < _k.length; _j++) {
                var id = _k[_j];
                this._blockedTouches.add(id);
            }
            this._keysDown.clear();
            this._mouseDown.clear();
            this._gamepadDown.clear();
            this._touches.clear();
            this._prevActions.clear();
            this._currActions.clear();
        }
        this._suppressed = suppressed;
    };
    /**
     * Binds a named gameplay action (e.g. `'jump'`, `'confirm'`) to one or more keys or mouse buttons.
     * @param action - Logical action name.
     * @param bindings - Array of keyboard key strings or `{ mouseButton }` descriptors.
     */
    InputManager.prototype.bindAction = function (action, bindings) {
        this._bindings.set(action, __spreadArray([], bindings, true));
    };
    /** Returns whether a named action has been bound before gameplay starts. */
    InputManager.prototype.hasAction = function (action) { return this._bindings.has(action); };
    /** Removes all bindings for `action`. */
    InputManager.prototype.unbindAction = function (action) {
        this._bindings.delete(action);
    };
    /** Updates raw keyboard state (called automatically by `Game`). */
    InputManager.prototype.setKeyState = function (key, pressed) {
        if (!pressed)
            this._blockedKeys.delete(key);
        if (pressed && this._suppressed)
            this._blockedKeys.add(key);
        if (pressed && (this._suppressed || this._blockedKeys.has(key)))
            return;
        if (pressed) {
            this._keysDown.add(key);
        }
        else {
            this._keysDown.delete(key);
        }
    };
    /** Updates raw mouse button state (called automatically by `Game`). */
    InputManager.prototype.setMouseButtonState = function (button, pressed) {
        if (!pressed)
            this._blockedMouse.delete(button);
        if (pressed && this._suppressed)
            this._blockedMouse.add(button);
        if (pressed && (this._suppressed || this._blockedMouse.has(button)))
            return;
        if (pressed) {
            this._mouseDown.add(button);
        }
        else {
            this._mouseDown.delete(button);
        }
    };
    /** Updates raw gamepad button state (called automatically by `pollGamepads()` or tests). */
    InputManager.prototype.setGamepadButtonState = function (button, pressed, gamepadIndex) {
        if (gamepadIndex === void 0) { gamepadIndex = 0; }
        var key = "".concat(gamepadIndex, ":").concat(button);
        if (!pressed)
            this._blockedGamepad.delete(key);
        if (pressed && this._suppressed)
            this._blockedGamepad.add(key);
        if (pressed && (this._suppressed || this._blockedGamepad.has(key)))
            return;
        var buttons = this._gamepadDown.get(gamepadIndex);
        if (!buttons) {
            buttons = new Set();
            this._gamepadDown.set(gamepadIndex, buttons);
        }
        if (pressed) {
            buttons.add(button);
        }
        else {
            buttons.delete(button);
        }
    };
    /** @internal Keep a layer-consumed button out of action bindings until release. */
    InputManager.prototype.captureGamepadButton = function (button, gamepadIndex) {
        var _a;
        if (gamepadIndex === void 0) { gamepadIndex = 0; }
        this._blockedGamepad.add("".concat(gamepadIndex, ":").concat(button));
        (_a = this._gamepadDown.get(gamepadIndex)) === null || _a === void 0 ? void 0 : _a.delete(button);
    };
    /** Polls connected browser gamepads via `navigator.getGamepads()` when available. */
    InputManager.prototype.pollGamepads = function () {
        var _a, _b, _c;
        if (typeof navigator === 'undefined' || typeof navigator.getGamepads !== 'function') {
            return;
        }
        var pads = navigator.getGamepads();
        if (!pads)
            return;
        for (var i = 0; i < pads.length; i += 1) {
            var pad = pads[i];
            if (!pad)
                continue;
            for (var b = 0; b < pad.buttons.length; b += 1) {
                this.setGamepadButtonState(b, Boolean((_a = pad.buttons[b]) === null || _a === void 0 ? void 0 : _a.pressed), (_b = pad.index) !== null && _b !== void 0 ? _b : i);
            }
            if (this._suppressed)
                for (var axis = 0; axis < pad.axes.length; axis++) {
                    if (Math.abs(pad.axes[axis]) >= 0.15)
                        this._blockedAxes.add("".concat((_c = pad.index) !== null && _c !== void 0 ? _c : i, ":").concat(axis));
                }
        }
    };
    /** Reads an analog stick axis in `[-1, 1]` with deadzone filtering (returns `0` if unavailable). */
    InputManager.prototype.getGamepadAxis = function (axisIndex, gamepadIndex, deadzone) {
        var _a, _b;
        if (gamepadIndex === void 0) { gamepadIndex = 0; }
        if (deadzone === void 0) { deadzone = 0.15; }
        if (typeof navigator === 'undefined' || typeof navigator.getGamepads !== 'function') {
            return 0;
        }
        var pads = navigator.getGamepads();
        var pad = pads === null || pads === void 0 ? void 0 : pads[gamepadIndex];
        var value = (_b = (_a = pad === null || pad === void 0 ? void 0 : pad.axes) === null || _a === void 0 ? void 0 : _a[axisIndex]) !== null && _b !== void 0 ? _b : 0;
        var key = "".concat(gamepadIndex, ":").concat(axisIndex);
        if (Math.abs(value) < deadzone)
            this._blockedAxes.delete(key);
        else if (this._suppressed)
            this._blockedAxes.add(key);
        if (this._suppressed || this._blockedAxes.has(key))
            return 0;
        return Math.abs(value) < deadzone ? 0 : value;
    };
    /** Updates or removes an active touch point in logical canvas coordinates. */
    InputManager.prototype.setTouchPoint = function (id, x, y, active) {
        if (!active)
            this._blockedTouches.delete(id);
        if (this._suppressed && active)
            this._blockedTouches.add(id);
        if (active && (this._suppressed || this._blockedTouches.has(id)))
            return;
        if (!active) {
            this._touches.delete(id);
            return;
        }
        var existing = this._touches.get(id);
        if (existing) {
            existing.x = x;
            existing.y = y;
        }
        else {
            this._touches.set(id, { id: id, x: x, y: y, startX: x, startY: y });
        }
    };
    Object.defineProperty(InputManager.prototype, "ActiveTouches", {
        /** Currently active touch points in logical canvas pixels. */
        get: function () {
            return Array.from(this._touches.values());
        },
        enumerable: false,
        configurable: true
    });
    /**
     * Computes a normalized virtual-joystick vector `[-1..1]` from any touch whose origin
     * started within `radius` of `(centerX, centerY)`.
     */
    InputManager.prototype.getVirtualStick = function (centerX, centerY, radius, deadzone) {
        if (deadzone === void 0) { deadzone = 0.15; }
        var r = Math.max(1, radius);
        var touches = Array.from(this._touches.values());
        for (var i = 0; i < touches.length; i += 1) {
            var t = touches[i];
            if (Math.hypot(t.startX - centerX, t.startY - centerY) <= r * 1.25) {
                var dx = t.x - centerX;
                var dy = t.y - centerY;
                var dist = Math.hypot(dx, dy);
                if (dist === 0)
                    return { x: 0, y: 0, active: true };
                var norm = Math.min(1, dist / r);
                if (norm < deadzone)
                    return { x: 0, y: 0, active: true };
                return { x: (dx / dist) * norm, y: (dy / dist) * norm, active: true };
            }
        }
        return { x: 0, y: 0, active: false };
    };
    /** Clears all held keys, mouse buttons, gamepad buttons, and touch points. */
    InputManager.prototype.clearAll = function () {
        this._keysDown.clear();
        this._mouseDown.clear();
        this._gamepadDown.clear();
        this._touches.clear();
        this._prevActions.clear();
        this._currActions.clear();
        this._blockedKeys.clear();
        this._blockedMouse.clear();
        this._blockedGamepad.clear();
        this._blockedAxes.clear();
        this._blockedTouches.clear();
    };
    InputManager.prototype.evaluateAction = function (action) {
        var _a, _b;
        var bindings = this._bindings.get(action);
        if (!bindings)
            return false;
        for (var i = 0; i < bindings.length; i += 1) {
            var b = bindings[i];
            if (typeof b === 'string') {
                if (this._keysDown.has(b))
                    return true;
            }
            else if ('mouseButton' in b) {
                if (this._mouseDown.has(b.mouseButton))
                    return true;
            }
            else if ('gamepadButton' in b) {
                var padIndex = (_a = b.gamepadIndex) !== null && _a !== void 0 ? _a : 0;
                if ((_b = this._gamepadDown.get(padIndex)) === null || _b === void 0 ? void 0 : _b.has(b.gamepadButton))
                    return true;
            }
            else {
                var _c = b.touchRect, x = _c.x, y = _c.y, width = _c.width, height = _c.height;
                var touches = Array.from(this._touches.values());
                for (var tIdx = 0; tIdx < touches.length; tIdx += 1) {
                    var t = touches[tIdx];
                    if (t.x >= x && t.x <= x + width && t.y >= y && t.y <= y + height) {
                        return true;
                    }
                }
            }
        }
        return false;
    };
    /**
     * Advances per-tick action edge detection (`justPressed` / `justReleased`).
     * Called once per fixed simulation step by `Game.step`.
     */
    InputManager.prototype.update = function () {
        if (this._suppressed) {
            this._prevActions.clear();
            this._currActions.clear();
            return;
        }
        this._prevActions = new Set(this._currActions);
        this._currActions.clear();
        var actions = Array.from(this._bindings.keys());
        for (var i = 0; i < actions.length; i += 1) {
            if (this.evaluateAction(actions[i])) {
                this._currActions.add(actions[i]);
            }
        }
    };
    /** Returns `true` while any binding for `action` is held down. */
    InputManager.prototype.isActionPressed = function (action) {
        return this._currActions.has(action);
    };
    /** Returns `true` only on the simulation tick `action` transitioned from up to down. */
    InputManager.prototype.isActionJustPressed = function (action) {
        return this._currActions.has(action) && !this._prevActions.has(action);
    };
    /** Returns `true` only on the simulation tick `action` transitioned from down to up. */
    InputManager.prototype.isActionJustReleased = function (action) {
        return !this._currActions.has(action) && this._prevActions.has(action);
    };
    /** Read-only state of every bound action after the latest fixed simulation step. */
    InputManager.prototype.getActionStates = function () {
        var _this = this;
        return Array.from(this._bindings.keys(), function (action) { return ({
            action: action,
            pressed: _this.isActionPressed(action),
            justPressed: _this.isActionJustPressed(action),
            justReleased: _this.isActionJustReleased(action),
        }); });
    };
    return InputManager;
}());

/** Manages registered scenes and handles transitions between active scenes. */
var SceneManager = /** @class */ (function () {
    /**
     * Creates an empty `SceneManager`.
     * @param logger - Game logger instance.
     */
    function SceneManager(logger) {
        this._scenes = Object.create(null);
        this._current = null;
        this._activeGame = null;
        this._transition = null;
        this.layers = [];
        this.pending = [];
        this.visiting = false;
        this.inputRevision = 0;
        this._logger = logger;
    }
    Object.defineProperty(SceneManager.prototype, "InputRevision", {
        /** @internal Identifies the routing policy that received a press. */
        get: function () { return this.inputRevision; },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(SceneManager.prototype, "LayerIds", {
        /** Insertion order including the base. Returned arrays are independent snapshots. */
        get: function () { return this.layers.map(function (layer) { return layer.scene.Id; }); },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(SceneManager.prototype, "HasModal", {
        get: function () { return this.layers.some(function (layer) { return !!layer.modal || !!layer.pauseBelow; }); },
        enumerable: false,
        configurable: true
    });
    // Lifecycle callbacks and dispatches observe a stable stack. Flush in request order.
    SceneManager.prototype.visit = function (run) {
        if (this.visiting)
            return run();
        this.visiting = true;
        try {
            var result = run();
            for (var i = 0; i < this.pending.length; ++i)
                this.pending[i]();
            return result;
        }
        finally {
            this.pending.length = 0;
            this.visiting = false;
        }
    };
    SceneManager.prototype.mutate = function (change) {
        if (this.visiting)
            this.pending.push(change);
        else
            this.visit(change);
    };
    SceneManager.prototype.validateLayer = function (next, replacing) {
        var _a, _b;
        if (!Number.isFinite((_a = next.drawOrder) !== null && _a !== void 0 ? _a : 0) || !Number.isFinite((_b = next.updateOrder) !== null && _b !== void 0 ? _b : 0))
            throw new RangeError('Invalid layer order');
        for (var _i = 0, _c = this.layers; _i < _c.length; _i++) {
            var layer = _c[_i];
            if (layer === replacing)
                continue;
            if (layer.scene === next.scene)
                throw new Error('Scene is already on the stack');
            if (next.worldId !== undefined && next.worldId === layer.worldId &&
                next.active !== false && layer.active !== false)
                throw new Error('World already has an update owner');
        }
    };
    SceneManager.prototype.refreshLayers = function () {
        var _a, _b, _c;
        this.inputRevision++;
        var game = this._activeGame;
        (_a = game === null || game === void 0 ? void 0 : game.setSceneInputSuppressed) === null || _a === void 0 ? void 0 : _a.call(game, this.HasModal);
        var paused = false;
        for (var i = this.layers.length - 1; i >= 0; --i) {
            var layer = this.layers[i];
            var running = !paused && layer.active !== false;
            if (layer.running !== running) {
                layer.running = running;
                if (running)
                    (_b = layer.onResume) === null || _b === void 0 ? void 0 : _b.call(layer);
                else
                    (_c = layer.onSuspend) === null || _c === void 0 ? void 0 : _c.call(layer);
            }
            if (layer.pauseBelow)
                paused = true;
        }
    };
    SceneManager.prototype.exitLayer = function (index) {
        var layer = this.layers.splice(index, 1)[0];
        try {
            layer.scene.onExit(this._activeGame);
        }
        finally {
            layer.scene.clearClocks();
            layer.scene.deactivateVisualBehaviors();
        }
    };
    SceneManager.prototype.enterLayer = function (id, options, replace) {
        var _a;
        var game = this._activeGame;
        if (!game || !this._current)
            throw new Error('Switch to a base scene first');
        if (replace && this.layers.length < 2)
            throw new Error('No overlay to replace');
        (_a = game.assertPrepared) === null || _a === void 0 ? void 0 : _a.call(game, id);
        var next = __assign(__assign({}, options), { scene: this.get(id), running: true });
        this.validateLayer(next, replace ? this.layers[this.layers.length - 1] : undefined);
        try {
            if (replace)
                this.exitLayer(this.layers.length - 1);
            this.layers.push(next);
            try {
                next.scene.onEnter(game);
                next.scene.activateVisualBehaviors();
            }
            catch (error) {
                this.exitLayer(this.layers.length - 1);
                throw error;
            }
        }
        finally {
            this.refreshLayers();
        }
    };
    SceneManager.prototype.loadTo = function (id, game, options) {
        if (options === void 0) { options = {}; }
        if (game.Scenes !== this)
            throw Error('Scene manager belongs to another game');
        return game.prepareScene(id, options);
    };
    SceneManager.prototype.pushLayer = function (id, options) {
        var _this = this;
        if (options === void 0) { options = {}; }
        this.mutate(function () { return _this.enterLayer(id, options, false); });
    };
    SceneManager.prototype.replaceLayer = function (id, options) {
        var _this = this;
        if (options === void 0) { options = {}; }
        this.mutate(function () { return _this.enterLayer(id, options, true); });
    };
    /** Remove the most recently pushed overlay. The base uses switchTo or disposeLayers. */
    SceneManager.prototype.popLayer = function () {
        var _this = this;
        this.mutate(function () {
            var _a, _b, _c;
            if (_this.layers.length < 2)
                return;
            if ((_a = _this._activeGame) === null || _a === void 0 ? void 0 : _a.IsLoading)
                return;
            var id = _this.layers[_this.layers.length - 1].scene.Id;
            try {
                _this.exitLayer(_this.layers.length - 1);
                (_c = (_b = _this._activeGame) === null || _b === void 0 ? void 0 : _b.Loading) === null || _c === void 0 ? void 0 : _c.releaseScene(id);
            }
            finally {
                _this.refreshLayers();
            }
        });
    };
    SceneManager.prototype.setLayer = function (id, options) {
        var _this = this;
        this.mutate(function () {
            var layer = _this.layers.find(function (item) { return item.scene.Id === id; });
            if (!layer)
                throw new Error('Scene is not on the stack');
            _this.validateLayer(__assign(__assign({}, layer), options), layer);
            Object.assign(layer, options);
            _this.refreshLayers();
        });
    };
    /** Exit top to bottom. Registrations remain reusable. */
    SceneManager.prototype.disposeLayers = function () {
        var _this = this;
        this.mutate(function () {
            _this._transition = null;
            var failure;
            while (_this.layers.length) {
                try {
                    _this.exitLayer(_this.layers.length - 1);
                }
                catch (error) {
                    failure = failure !== null && failure !== void 0 ? failure : error;
                }
            }
            _this.refreshLayers();
            _this._current = null;
            _this._activeGame = null;
            if (failure)
                throw failure;
        });
    };
    /** Offer host events front to back. True means gameplay must not see this event. */
    SceneManager.prototype.dispatchInput = function (event) {
        var _this = this;
        var _a;
        if ((_a = this._activeGame) === null || _a === void 0 ? void 0 : _a.IsLoading)
            return true;
        return this.visit(function () {
            var _a, _b;
            var ordered = _this.drawOrder();
            for (var i = ordered.length - 1; i >= 0; --i) {
                var layer = ordered[i];
                if (((_a = layer.inputEnabled) !== null && _a !== void 0 ? _a : layer.running) && ((_b = layer.onInput) === null || _b === void 0 ? void 0 : _b.call(layer, event)))
                    return true;
                if (layer.modal || layer.pauseBelow)
                    return true;
            }
            return false;
        });
    };
    SceneManager.prototype.drawOrder = function () {
        return this.layers.slice().sort(function (a, b) { var _a, _b; return ((_a = a.drawOrder) !== null && _a !== void 0 ? _a : 0) - ((_b = b.drawOrder) !== null && _b !== void 0 ? _b : 0); });
    };
    SceneManager.prototype.forRunning = function (fn) {
        var _this = this;
        if (!this.layers.length)
            return;
        if (this.layers.length === 1) {
            if (this.layers[0].running)
                this.visit(function () { return fn(_this.layers[0].scene); });
            return;
        }
        this.visit(function () {
            var ordered = _this.layers.filter(function (layer) { return layer.running; })
                .sort(function (a, b) { var _a, _b; return ((_a = a.updateOrder) !== null && _a !== void 0 ? _a : 0) - ((_b = b.updateOrder) !== null && _b !== void 0 ? _b : 0); });
            for (var _i = 0, ordered_1 = ordered; _i < ordered_1.length; _i++) {
                var layer = ordered_1[_i];
                fn(layer.scene);
            }
        });
    };
    Object.defineProperty(SceneManager.prototype, "Current", {
        /** Currently active `Scene`, or `null` if none is active. */
        get: function () {
            return this._current;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(SceneManager.prototype, "IsTransitioning", {
        /** `true` while an animated scene transition is in progress. */
        get: function () {
            return this._transition !== null;
        },
        enumerable: false,
        configurable: true
    });
    /**
     * Registers a `Scene` by its `Id`.
     * @param scene - Scene instance to register.
     * @throws Error if a scene with the same `Id` is already registered.
     */
    SceneManager.prototype.add = function (scene) {
        if (this._scenes[scene.Id]) {
            throw new Error("Scene '".concat(scene.Id, "' already exists."));
        }
        this._scenes[scene.Id] = scene;
        this._logger.debug("Added Scene '".concat(scene.Id, "'."));
    };
    /** Returns `true` if a scene with `id` is registered. */
    SceneManager.prototype.has = function (id) {
        return Boolean(this._scenes[id]);
    };
    /**
     * Retrieves a registered scene by `id`.
     * @param id - Scene identifier.
     * @throws Error if `id` is not registered.
     */
    SceneManager.prototype.get = function (id) {
        if (!this._scenes[id]) {
            throw new Error("Scene '".concat(id, "' not found."));
        }
        return this._scenes[id];
    };
    /**
     * Removes a registered scene by `id` (calls `onExit` and clears `Current` if it was active).
     * @param id - Scene identifier.
     * @param game - Optional `Game` instance passed to `onExit` if `id` is currently active.
     */
    SceneManager.prototype.remove = function (id, game) {
        var _this = this;
        if (!this._scenes[id]) {
            return false;
        }
        if (this.visiting) {
            this.pending.push(function () { return _this.removeNow(id, game); });
            return true;
        }
        return this.visit(function () { return _this.removeNow(id, game); });
    };
    SceneManager.prototype.removeNow = function (id, game) {
        var _a, _b, _c;
        if (!this._scenes[id])
            return false;
        var owner = (_a = this._activeGame) === null || _a === void 0 ? void 0 : _a.Loading;
        var before = this.LayerIds;
        var index = this.layers.findIndex(function (layer) { return layer.scene.Id === id; });
        if (index > 0) {
            try {
                this.exitLayer(index);
            }
            finally {
                this.refreshLayers();
            }
        }
        if (((_b = this._transition) === null || _b === void 0 ? void 0 : _b.targetId) === id)
            this._transition = null;
        if (((_c = this._current) === null || _c === void 0 ? void 0 : _c.Id) === id) {
            this.clearOverlays();
            this.layers.length = 0;
            var exitGame = game !== null && game !== void 0 ? game : this._activeGame;
            if (exitGame) {
                try {
                    this._current.onExit(exitGame);
                }
                finally {
                    this._current.clearClocks();
                    this._current.deactivateVisualBehaviors();
                }
            }
            this._current = null;
            this._activeGame = null;
        }
        this._scenes[id].disposeVisualBehaviors();
        delete this._scenes[id];
        for (var _i = 0, before_1 = before; _i < before_1.length; _i++) {
            var key = before_1[_i];
            if (!this.LayerIds.includes(key))
                owner === null || owner === void 0 ? void 0 : owner.releaseScene(key);
        }
        return true;
    };
    /**
     * Transitions from `Current` (calling `onExit`) to `id` (calling `onEnter`).
     * When `transition` is provided with `duration > 0`, animates out, swaps at midpoint, and animates in.
     * @param id - Target scene identifier.
     * @param game - Owning `Game` instance.
     * @param transition - Optional animated transition configuration.
     */
    SceneManager.prototype.switchTo = function (id, game, transition) {
        var _this = this;
        var _a;
        (_a = game.assertPrepared) === null || _a === void 0 ? void 0 : _a.call(game, id);
        var next = this.get(id);
        if (this.visiting) {
            this.pending.push(function () { return _this.switchNow(id, game, transition); });
            return next;
        }
        return this.switchNow(id, game, transition);
    };
    SceneManager.prototype.clearOverlays = function () {
        var _a, _b;
        this.inputRevision++;
        if (this.layers.length < 2 && !this.HasModal)
            return;
        while (this.layers.length > 1)
            this.exitLayer(this.layers.length - 1);
        (_b = (_a = this._activeGame) === null || _a === void 0 ? void 0 : _a.setSceneInputSuppressed) === null || _b === void 0 ? void 0 : _b.call(_a, false);
    };
    SceneManager.prototype.switchNow = function (id, game, transition) {
        var _a, _b, _c, _d;
        var next = this.get(id);
        if (transition && ((_a = transition.duration) !== null && _a !== void 0 ? _a : 0.4) > 0) {
            this._transition = {
                targetId: id,
                game: game,
                type: (_b = transition.type) !== null && _b !== void 0 ? _b : 'fade',
                halfDuration: Math.max(0.01, ((_c = transition.duration) !== null && _c !== void 0 ? _c : 0.4) / 2),
                color: (_d = transition.color) !== null && _d !== void 0 ? _d : '#000000',
                phase: 'out',
                elapsed: 0,
            };
            return next;
        }
        this._transition = null;
        this.clearOverlays();
        if (this._current) {
            try {
                this._current.onExit(game);
            }
            finally {
                this._current.clearClocks();
                this._current.deactivateVisualBehaviors();
            }
        }
        this._current = next;
        this.layers = [{ scene: next, running: true }];
        this._activeGame = game;
        this._current.onEnter(game);
        if (this._current === next)
            next.activateVisualBehaviors();
        this._logger.info("Switched to Scene '".concat(id, "'."));
        return next;
    };
    /** Updates the currently active scene and any active transition. */
    SceneManager.prototype.update = function (game, timeDelta) {
        if (game.IsLoading)
            return;
        this.advanceTransition(timeDelta);
        this.forRunning(function (scene) {
            if (game.IsLoading)
                return;
            scene.Timers.update(timeDelta);
            if (!game.IsLoading)
                scene.Tweens.update(timeDelta);
            if (!game.IsLoading)
                scene.onUpdate(game, timeDelta);
        });
    };
    /** @internal Only the transition clock advances during a managed handoff. */
    SceneManager.prototype.advanceTransition = function (timeDelta, managed) {
        var _a;
        if (managed === void 0) { managed = false; }
        if (this._transition && (managed || ((_a = this.layers[0]) === null || _a === void 0 ? void 0 : _a.running) !== false)) {
            var tr = this._transition;
            tr.elapsed += timeDelta;
            if (tr.phase === 'out' && tr.elapsed >= tr.halfDuration) {
                this.clearOverlays();
                var overflow = tr.elapsed - tr.halfDuration;
                if (this._current) {
                    try {
                        this._current.onExit(tr.game);
                    }
                    finally {
                        this._current.clearClocks();
                        this._current.deactivateVisualBehaviors();
                    }
                }
                var next = this.get(tr.targetId);
                this._current = next;
                this.layers = [{ scene: next, running: true }];
                this._activeGame = tr.game;
                this._current.onEnter(tr.game);
                if (this._current === next)
                    next.activateVisualBehaviors();
                this._logger.info("Switched to Scene '".concat(tr.targetId, "'."));
                tr.phase = 'in';
                tr.elapsed = overflow;
            }
            if (tr.phase === 'in' && tr.elapsed >= tr.halfDuration) {
                this._transition = null;
            }
        }
    };
    /** @internal Fixed-step visual rules run even when a game overrides onUpdate. */
    SceneManager.prototype.updateVisualBehaviors = function (timeDelta) { this.forRunning(function (scene) { return scene.tickVisualBehaviors(timeDelta); }); };
    /** @internal Samples current-scene contacts after authored movement. */
    SceneManager.prototype.captureVisualContacts = function () { this.forRunning(function (scene) { return scene.captureVisualContacts(); }); };
    /** @internal Reset scene-owned work when a game ends. */
    SceneManager.prototype.clearClocks = function () { for (var _i = 0, _a = this.layers; _i < _a.length; _i++) {
        var layer = _a[_i];
        layer.scene.clearClocks();
    } };
    /** @internal Game termination stops rule queues even when Scene.onExit is not called. */
    SceneManager.prototype.deactivateVisualBehaviors = function () {
        var _this = this;
        this.visit(function () { return _this.layers.forEach(function (layer) { return layer.scene.deactivateVisualBehaviors(); }); });
    };
    /** @internal A restarted game reactivates its retained current scene once. */
    SceneManager.prototype.activateVisualBehaviors = function () {
        var _this = this;
        this.visit(function () { return _this.layers.forEach(function (layer) { return layer.scene.activateVisualBehaviors(); }); });
    };
    /** Draws the currently active scene and any active transition overlay. */
    SceneManager.prototype.draw = function (game, timeDelta, capture) {
        var _this = this;
        var _a, _b;
        if (timeDelta === void 0) { timeDelta = 0; }
        if (capture === void 0) { capture = false; }
        this.visit(function () {
            for (var _i = 0, _a = _this.drawOrder(); _i < _a.length; _i++) {
                var layer = _a[_i];
                if (layer.visible !== false && (!capture || layer.capture !== false))
                    layer.scene.onDraw(game, layer.running ? timeDelta : 0);
            }
        });
        if (!this._transition)
            return;
        if (game.Viewport.ActiveRenderer === 'external' && !game.Viewport.Config.present2D && !game.Viewport.NativeSurface)
            return;
        var ctx = game.Viewport.Canvas2DContext;
        if (!ctx)
            return;
        var tr = this._transition;
        var w = (_a = game.Viewport.Config.width) !== null && _a !== void 0 ? _a : 360;
        var h = (_b = game.Viewport.Config.height) !== null && _b !== void 0 ? _b : 360;
        var rawT = Math.min(1, Math.max(0, tr.elapsed / tr.halfDuration));
        var coverage = tr.phase === 'out' ? rawT : 1 - rawT;
        ctx.save();
        if (tr.type === 'fade') {
            ctx.globalAlpha = coverage;
            ctx.fillStyle = tr.color;
            ctx.fillRect(0, 0, w, h);
        }
        else if (tr.type === 'wipe') {
            ctx.fillStyle = tr.color;
            if (tr.phase === 'out') {
                ctx.fillRect(0, 0, w * coverage, h);
            }
            else {
                var x = w * (1 - coverage);
                ctx.fillRect(x, 0, w - x, h);
            }
        }
        else {
            var maxR = Math.hypot(w / 2, h / 2);
            var radius = maxR * (1 - coverage);
            ctx.fillStyle = tr.color;
            ctx.beginPath();
            ctx.rect(0, 0, w, h);
            ctx.arc(w / 2, h / 2, Math.max(0, radius), 0, Math.PI * 2, true);
            ctx.fill();
        }
        ctx.restore();
    };
    return SceneManager;
}());

/** Lightweight typed event emitter for decoupled gameplay, UI, and audio notifications. */
var Signal = /** @class */ (function () {
    function Signal() {
        this._handlers = new Set();
    }
    /** Subscribes a listener and returns an unsubscribe function. */
    Signal.prototype.connect = function (handler) {
        var _this = this;
        this._handlers.add(handler);
        return function () { return _this.disconnect(handler); };
    };
    /** Unsubscribes a listener. */
    Signal.prototype.disconnect = function (handler) {
        this._handlers.delete(handler);
    };
    /** Removes all listeners. */
    Signal.prototype.clear = function () {
        this._handlers.clear();
    };
    /** Invokes all connected listeners with `payload`. */
    Signal.prototype.emit = function (payload) {
        var list = Array.from(this._handlers);
        for (var i = 0; i < list.length; i += 1) {
            list[i](payload);
        }
    };
    return Signal;
}());
/** Pause-aware simulation timer manager stepped by `Game.step()`. */
var TimerManager = /** @class */ (function () {
    function TimerManager() {
        this._nextId = 1;
        this._timers = [];
    }
    /**
     * Schedules a one-shot callback after `delaySeconds` of active simulation time.
     * @returns Numeric timer ID that can be passed to `cancel(id)`.
     */
    TimerManager.prototype.after = function (delaySeconds, callback) {
        var id = this._nextId++;
        this._timers.push({
            id: id,
            interval: Math.max(0, delaySeconds),
            remaining: Math.max(0, delaySeconds),
            repeat: false,
            callback: callback,
        });
        return id;
    };
    /**
     * Schedules a recurring callback every `intervalSeconds` of active simulation time.
     * @returns Numeric timer ID that can be passed to `cancel(id)`.
     */
    TimerManager.prototype.every = function (intervalSeconds, callback) {
        var id = this._nextId++;
        var safeInterval = Math.max(0.001, intervalSeconds);
        this._timers.push({
            id: id,
            interval: safeInterval,
            remaining: safeInterval,
            repeat: true,
            callback: callback,
        });
        return id;
    };
    /** Cancels a scheduled timer by ID. */
    TimerManager.prototype.cancel = function (id) {
        var before = this._timers.length;
        this._timers = this._timers.filter(function (t) { return t.id !== id; });
        return this._timers.length !== before;
    };
    /** Removes all scheduled timers. */
    TimerManager.prototype.clear = function () {
        this._timers = [];
    };
    /** Advances all active timers by `timeDelta` seconds. */
    TimerManager.prototype.update = function (timeDelta) {
        if (timeDelta <= 0 || this._timers.length === 0)
            return;
        var completedIds = new Set();
        var snapshot = __spreadArray([], this._timers, true);
        for (var i = 0; i < snapshot.length; i += 1) {
            var t = snapshot[i];
            if (!this._timers.includes(t))
                continue;
            t.remaining -= timeDelta;
            if (t.remaining <= 0) {
                if (t.repeat) {
                    while (t.remaining <= 0 && this._timers.includes(t)) {
                        t.remaining += t.interval;
                        t.callback();
                    }
                }
                else {
                    completedIds.add(t.id);
                    t.callback();
                }
            }
        }
        if (completedIds.size > 0) {
            this._timers = this._timers.filter(function (t) { return !completedIds.has(t.id); });
        }
    };
    return TimerManager;
}());
/** Common built-in easing curves for `TweenManager`. */
var Easing = {
    linear: function (t) { return t; },
    easeInQuad: function (t) { return t * t; },
    easeOutQuad: function (t) { return t * (2 - t); },
    easeInOutQuad: function (t) { return (t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t); },
};
/** Pause-aware property tweening manager stepped by `Game.step()`. */
var TweenManager = /** @class */ (function () {
    function TweenManager() {
        this._nextId = 1;
        this._tweens = [];
    }
    /**
     * Tweens numeric properties on `target` to `props` over `durationSeconds`.
     * @param target - Object whose numeric fields will be mutated.
     * @param props - Target property values.
     * @param durationSeconds - Tween duration in seconds.
     * @param easing - Easing curve (defaults to `Easing.linear`).
     * @param onComplete - Optional completion callback.
     * @returns Numeric tween ID for cancellation via `cancel(id)`.
     */
    TweenManager.prototype.to = function (target, props, durationSeconds, easing, onComplete) {
        if (easing === void 0) { easing = Easing.linear; }
        var id = this._nextId++;
        var startValues = {};
        var keys = Object.keys(props);
        for (var i = 0; i < keys.length; i += 1) {
            var k = keys[i];
            startValues[k] = typeof target[k] === 'number' ? target[k] : 0;
        }
        this._tweens.push({
            id: id,
            target: target,
            startValues: startValues,
            endValues: __assign({}, props),
            duration: Math.max(0.0001, durationSeconds),
            elapsed: 0,
            easing: easing,
            onComplete: onComplete,
        });
        return id;
    };
    /** Cancels an active tween by ID. */
    TweenManager.prototype.cancel = function (id) {
        var before = this._tweens.length;
        this._tweens = this._tweens.filter(function (t) { return t.id !== id; });
        return this._tweens.length !== before;
    };
    /** Removes all active tweens. */
    TweenManager.prototype.clear = function () {
        this._tweens = [];
    };
    /** Advances all active tweens by `timeDelta` seconds. */
    TweenManager.prototype.update = function (timeDelta) {
        var _a;
        if (timeDelta <= 0 || this._tweens.length === 0)
            return;
        var finishedIds = new Set();
        var snapshot = __spreadArray([], this._tweens, true);
        for (var i = 0; i < snapshot.length; i += 1) {
            var tw = snapshot[i];
            if (!this._tweens.includes(tw))
                continue;
            tw.elapsed = Math.min(tw.duration, tw.elapsed + timeDelta);
            var rawT = tw.elapsed / tw.duration;
            var eased = tw.easing(rawT);
            if (!this._tweens.includes(tw))
                continue;
            var keys = Object.keys(tw.endValues);
            for (var j = 0; j < keys.length; j += 1) {
                var k = keys[j];
                var start = tw.startValues[k];
                var end = tw.endValues[k];
                tw.target[k] = start + (end - start) * eased;
            }
            if (tw.elapsed >= tw.duration) {
                finishedIds.add(tw.id);
                (_a = tw.onComplete) === null || _a === void 0 ? void 0 : _a.call(tw);
            }
        }
        if (finishedIds.size > 0) {
            this._tweens = this._tweens.filter(function (t) { return !finishedIds.has(t.id); });
        }
    };
    return TweenManager;
}());

/** Base class for retained in-canvas UI widgets. */
var UINode = /** @class */ (function () {
    /**
     * Creates a base `UINode`.
     * @param config - Node ID, bounds, visibility, enabled, and zIndex settings.
     */
    function UINode(config) {
        var _a, _b, _c, _d;
        /** True while the pointer is hovering inside `bounds`. */
        this.isHovered = false;
        /** True while a pointer button is pressed on this node. */
        this.isPressed = false;
        /** True when this node currently holds UI keyboard focus. */
        this.isFocused = false;
        this.id = config.id;
        this.bounds = __assign({}, config.bounds);
        this.visible = (_a = config.visible) !== null && _a !== void 0 ? _a : true;
        this.enabled = (_b = config.enabled) !== null && _b !== void 0 ? _b : true;
        this.zIndex = (_c = config.zIndex) !== null && _c !== void 0 ? _c : 0;
        this.focusOrder = config.focusOrder;
        this.consumePointer = (_d = config.consumePointer) !== null && _d !== void 0 ? _d : true;
        this.ariaLabel = config.ariaLabel;
    }
    /** Returns `true` if logical canvas coordinate `(x, y)` lies inside `bounds`. */
    UINode.prototype.containsPoint = function (x, y) {
        return (x >= this.bounds.x &&
            x <= this.bounds.x + this.bounds.width &&
            y >= this.bounds.y &&
            y <= this.bounds.y + this.bounds.height);
    };
    return UINode;
}());
/** Rectangular background panel widget. */
var UIPanel = /** @class */ (function (_super) {
    __extends(UIPanel, _super);
    function UIPanel(config) {
        var _this = this;
        var _a, _b;
        _this = _super.call(this, config) || this;
        _this.backgroundColor = (_a = config.backgroundColor) !== null && _a !== void 0 ? _a : 'rgba(15, 23, 42, 0.9)';
        _this.borderColor = config.borderColor;
        _this.borderWidth = (_b = config.borderWidth) !== null && _b !== void 0 ? _b : 1;
        return _this;
    }
    UIPanel.prototype.draw = function (viewport) {
        if (!this.visible)
            return;
        var ctx = viewport.Canvas2DContext;
        ctx.fillStyle = this.backgroundColor;
        ctx.fillRect(this.bounds.x, this.bounds.y, this.bounds.width, this.bounds.height);
        if (this.borderColor && this.borderWidth > 0) {
            ctx.strokeStyle = this.borderColor;
            ctx.lineWidth = this.borderWidth;
            ctx.strokeRect(this.bounds.x, this.bounds.y, this.bounds.width, this.bounds.height);
        }
    };
    return UIPanel;
}(UINode));
/** Multi-line, aligned text label widget. */
var UILabel = /** @class */ (function (_super) {
    __extends(UILabel, _super);
    function UILabel(config) {
        var _this = this;
        var _a, _b;
        _this = _super.call(this, __assign({ consumePointer: false }, config)) || this;
        _this.text = config.text;
        _this.font = (_a = config.font) !== null && _a !== void 0 ? _a : { family: 'sans-serif', size: '14px', color: '#f8fafc' };
        _this.textOptions = (_b = config.textOptions) !== null && _b !== void 0 ? _b : { align: 'left', valign: 'top', wrap: true };
        return _this;
    }
    UILabel.prototype.draw = function (viewport) {
        if (!this.visible)
            return;
        viewport.drawTextBlock(this.text, this.bounds, this.font, this.textOptions);
    };
    return UILabel;
}(UINode));
/** Interactive button widget with hover, pressed, disabled, and keyboard focus states. */
var UIButton = /** @class */ (function (_super) {
    __extends(UIButton, _super);
    function UIButton(config) {
        var _this = this;
        var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p, _q;
        _this = _super.call(this, config) || this;
        _this.label = config.label;
        _this.font = (_a = config.font) !== null && _a !== void 0 ? _a : { family: 'sans-serif', size: '14px', weight: 'bold' };
        _this.colors = {
            normal: (_c = (_b = config.colors) === null || _b === void 0 ? void 0 : _b.normal) !== null && _c !== void 0 ? _c : '#1e293b',
            hover: (_e = (_d = config.colors) === null || _d === void 0 ? void 0 : _d.hover) !== null && _e !== void 0 ? _e : '#334155',
            pressed: (_g = (_f = config.colors) === null || _f === void 0 ? void 0 : _f.pressed) !== null && _g !== void 0 ? _g : '#0f172a',
            disabled: (_j = (_h = config.colors) === null || _h === void 0 ? void 0 : _h.disabled) !== null && _j !== void 0 ? _j : '#475569',
            border: (_l = (_k = config.colors) === null || _k === void 0 ? void 0 : _k.border) !== null && _l !== void 0 ? _l : '#94a3b8',
            text: (_o = (_m = config.colors) === null || _m === void 0 ? void 0 : _m.text) !== null && _o !== void 0 ? _o : '#f8fafc',
            disabledText: (_q = (_p = config.colors) === null || _p === void 0 ? void 0 : _p.disabledText) !== null && _q !== void 0 ? _q : '#94a3b8',
        };
        if (config.onClick) {
            _this.onClick = config.onClick;
        }
        return _this;
    }
    UIButton.prototype.onKeyDown = function (key) {
        var _a;
        if (!this.visible || !this.enabled)
            return false;
        if (key === 'Enter' || key === ' ') {
            (_a = this.onClick) === null || _a === void 0 ? void 0 : _a.call(this);
            return true;
        }
        return false;
    };
    UIButton.prototype.draw = function (viewport) {
        if (!this.visible)
            return;
        var ctx = viewport.Canvas2DContext;
        var fill = this.colors.normal;
        if (!this.enabled) {
            fill = this.colors.disabled;
        }
        else if (this.isPressed) {
            fill = this.colors.pressed;
        }
        else if (this.isHovered) {
            fill = this.colors.hover;
        }
        ctx.fillStyle = fill;
        ctx.fillRect(this.bounds.x, this.bounds.y, this.bounds.width, this.bounds.height);
        ctx.strokeStyle = this.isFocused ? '#38bdf8' : this.colors.border;
        ctx.lineWidth = this.isFocused ? 2 : 1;
        ctx.strokeRect(this.bounds.x, this.bounds.y, this.bounds.width, this.bounds.height);
        viewport.drawTextBlock(this.label, this.bounds, __assign(__assign({}, this.font), { color: this.enabled ? this.colors.text : this.colors.disabledText }), { align: 'center', valign: 'middle', wrap: false });
    };
    return UIButton;
}(UINode));
/** Horizontal progress/health bar widget clamped to `0..1`. */
var UIProgressBar = /** @class */ (function (_super) {
    __extends(UIProgressBar, _super);
    function UIProgressBar(config) {
        var _this = this;
        var _a, _b, _c, _d;
        _this = _super.call(this, __assign({ consumePointer: false }, config)) || this;
        _this._value = Math.min(1, Math.max(0, (_a = config.value) !== null && _a !== void 0 ? _a : 0));
        _this.trackColor = (_b = config.trackColor) !== null && _b !== void 0 ? _b : '#1e293b';
        _this.fillColor = (_c = config.fillColor) !== null && _c !== void 0 ? _c : '#22c55e';
        _this.borderColor = (_d = config.borderColor) !== null && _d !== void 0 ? _d : '#64748b';
        return _this;
    }
    Object.defineProperty(UIProgressBar.prototype, "Value", {
        /** Normalized progress value in `0..1`. */
        get: function () {
            return this._value;
        },
        set: function (val) {
            this._value = Math.min(1, Math.max(0, val));
        },
        enumerable: false,
        configurable: true
    });
    UIProgressBar.prototype.draw = function (viewport) {
        if (!this.visible)
            return;
        var ctx = viewport.Canvas2DContext;
        ctx.fillStyle = this.trackColor;
        ctx.fillRect(this.bounds.x, this.bounds.y, this.bounds.width, this.bounds.height);
        var fillW = Math.round(this.bounds.width * this._value);
        if (fillW > 0) {
            ctx.fillStyle = this.fillColor;
            ctx.fillRect(this.bounds.x, this.bounds.y, fillW, this.bounds.height);
        }
        ctx.strokeStyle = this.borderColor;
        ctx.lineWidth = 1;
        ctx.strokeRect(this.bounds.x, this.bounds.y, this.bounds.width, this.bounds.height);
    };
    return UIProgressBar;
}(UINode));
/** Layout container that positions child `UINode`s vertically or horizontally. */
var UIStack = /** @class */ (function (_super) {
    __extends(UIStack, _super);
    function UIStack(config) {
        var _this = this;
        var _a, _b, _c;
        _this = _super.call(this, __assign({ consumePointer: false }, config)) || this;
        _this._children = [];
        _this.direction = (_a = config.direction) !== null && _a !== void 0 ? _a : 'vertical';
        _this.spacing = (_b = config.spacing) !== null && _b !== void 0 ? _b : 8;
        _this.padding = (_c = config.padding) !== null && _c !== void 0 ? _c : 0;
        return _this;
    }
    Object.defineProperty(UIStack.prototype, "Children", {
        /** Child nodes managed by this stack. */
        get: function () {
            return this._children;
        },
        enumerable: false,
        configurable: true
    });
    /** Appends a child node and recalculates child positions. */
    UIStack.prototype.addChild = function (child) {
        this._children.push(child);
        this.layout();
    };
    /** Recomputes child `(x, y)` positions from `bounds`, `padding`, `spacing`, and `direction`. */
    UIStack.prototype.layout = function () {
        var cursorX = this.bounds.x + this.padding;
        var cursorY = this.bounds.y + this.padding;
        for (var _i = 0, _a = this._children; _i < _a.length; _i++) {
            var child = _a[_i];
            child.bounds.x = cursorX;
            child.bounds.y = cursorY;
            if (this.direction === 'vertical') {
                cursorY += child.bounds.height + this.spacing;
            }
            else {
                cursorX += child.bounds.width + this.spacing;
            }
        }
    };
    UIStack.prototype.draw = function (viewport) {
        if (!this.visible)
            return;
        for (var _i = 0, _a = this._children; _i < _a.length; _i++) {
            var child = _a[_i];
            child.draw(viewport);
        }
    };
    return UIStack;
}(UINode));
/** Manages retained Canvas UI nodes, z-ordered hit testing, focus, and pointer consumption. */
var UIManager = /** @class */ (function () {
    function UIManager(onModalChange) {
        this.onModalChange = onModalChange;
        this._nodes = new Map();
        this._focusedNode = null;
        this._modals = [];
    }
    Object.defineProperty(UIManager.prototype, "HasModal", {
        /** True while a modal UI scope owns input. */
        get: function () { return this._modals.length > 0; },
        enumerable: false,
        configurable: true
    });
    /** Restricts UI input to registered root nodes until the returned scope is disposed. */
    UIManager.prototype.pushModal = function (nodes) {
        var _this = this;
        var _a;
        if (!nodes.length || nodes.some(function (node) { return _this._nodes.get(node.id) !== node; }))
            throw new Error('Modal nodes must be registered UI roots.');
        var scope = { nodes: new Set(nodes), previous: this._focusedNode };
        for (var _i = 0, _b = this.getSortedNodesTopFirst(); _i < _b.length; _i++) {
            var node = _b[_i];
            node.isPressed = false;
            node.isHovered = false;
        }
        this._modals.push(scope);
        if (this._modals.length === 1)
            (_a = this.onModalChange) === null || _a === void 0 ? void 0 : _a.call(this, true);
        this.setFocus(null);
        this.focusNext();
        var closed = false;
        return function () {
            var _a;
            if (closed)
                return;
            closed = true;
            var index = _this._modals.indexOf(scope);
            if (index < 0)
                return;
            var top = index === _this._modals.length - 1;
            _this._modals.splice(index, 1);
            if (!_this.HasModal)
                (_a = _this.onModalChange) === null || _a === void 0 ? void 0 : _a.call(_this, false);
            if (!top) {
                var next = _this._modals[index];
                if (next)
                    next.previous = scope.previous;
                return;
            }
            _this.setFocus(scope.previous && _this.isAvailable(scope.previous) ? scope.previous : null);
            if (!_this._focusedNode && _this.HasModal)
                _this.focusNext();
        };
    };
    UIManager.prototype.inputRoots = function () {
        var scope = this._modals[this._modals.length - 1];
        return Array.from(this._nodes.values()).filter(function (node) { return !scope || scope.nodes.has(node); });
    };
    UIManager.prototype.isAvailable = function (target) {
        var matches = function (node) { return node.visible && node.enabled &&
            (node === target || ((node instanceof UIStack || node instanceof UIScrollView) && node.Children.some(matches))); };
        return this.inputRoots().some(matches);
    };
    /** Whether a root widget with this ID is registered. */
    UIManager.prototype.has = function (id) { return this._nodes.has(id); };
    /** Registers a `UINode` by its `id`. Throws if `id` is already registered. */
    UIManager.prototype.add = function (node) {
        if (this._nodes.has(node.id)) {
            throw new Error("UI node '".concat(node.id, "' already exists."));
        }
        this._nodes.set(node.id, node);
    };
    /** Retrieves a registered `UINode` by `id`. Throws if not found. */
    UIManager.prototype.get = function (id) {
        var node = this._nodes.get(id);
        if (!node) {
            throw new Error("UI node '".concat(id, "' not found."));
        }
        return node;
    };
    /** Removes a `UINode` by `id`. */
    UIManager.prototype.remove = function (id) {
        var _this = this;
        var existing = this._nodes.get(id);
        if (!existing)
            return false;
        var ownsFocus = function (node) { return node === _this._focusedNode ||
            ((node instanceof UIStack || node instanceof UIScrollView) && node.Children.some(ownsFocus)); };
        if (ownsFocus(existing))
            this.setFocus(null);
        return this._nodes.delete(id);
    };
    /** Removes all UI nodes and clears focus. */
    UIManager.prototype.clear = function () {
        var _a;
        if (this._focusedNode)
            this._focusedNode.isFocused = false;
        this._nodes.clear();
        var hadModal = this.HasModal;
        this._modals = [];
        if (hadModal)
            (_a = this.onModalChange) === null || _a === void 0 ? void 0 : _a.call(this, false);
        this._focusedNode = null;
    };
    /** Sets keyboard focus to `node` (or clears focus when `null`). */
    UIManager.prototype.setFocus = function (node) {
        if (node && this.HasModal && !this.isAvailable(node))
            return;
        if (node) {
            for (var _i = 0, _a = this.inputRoots(); _i < _a.length; _i++) {
                var root = _a[_i];
                if (!(root instanceof UIScrollView) || !root.Children.includes(node))
                    continue;
                var top_1 = node.bounds.y - root.bounds.y;
                var bottom = top_1 + node.bounds.height;
                if (top_1 < root.ScrollY)
                    root.scrollTo(top_1);
                else if (bottom > root.ScrollY + root.bounds.height)
                    root.scrollTo(bottom - root.bounds.height);
            }
        }
        if (this._focusedNode && this._focusedNode !== node) {
            this._focusedNode.isFocused = false;
        }
        this._focusedNode = node;
        if (node) {
            node.isFocused = true;
        }
    };
    UIManager.prototype.getSortedNodesTopFirst = function () {
        var all = [];
        var roots = this.inputRoots();
        var collect = function (node) {
            all.push(node);
            if (node instanceof UIStack) {
                for (var _i = 0, _a = node.Children; _i < _a.length; _i++) {
                    var child = _a[_i];
                    collect(child);
                }
            }
        };
        for (var _i = 0, roots_1 = roots; _i < roots_1.length; _i++) {
            var root = roots_1[_i];
            collect(root);
        }
        return all.sort(function (a, b) { return b.zIndex - a.zIndex; });
    };
    /** Updates hover states for pointer movement at logical `(x, y)`. Returns `true` if a node consumed the pointer. */
    UIManager.prototype.handlePointerMove = function (x, y) {
        var _a, _b, _c;
        var hadModal = this.HasModal;
        var nodes = this.getSortedNodesTopFirst();
        var consumed = false;
        for (var _i = 0, nodes_1 = nodes; _i < nodes_1.length; _i++) {
            var node = nodes_1[_i];
            var hit = !consumed && node.visible && node.enabled && node.containsPoint(x, y);
            if (hit && !node.isHovered) {
                node.isHovered = true;
                (_a = node.onPointerEnter) === null || _a === void 0 ? void 0 : _a.call(node);
            }
            else if (!hit && node.isHovered) {
                node.isHovered = false;
                (_b = node.onPointerLeave) === null || _b === void 0 ? void 0 : _b.call(node);
            }
            if (hit) {
                (_c = node.onPointerMove) === null || _c === void 0 ? void 0 : _c.call(node, x, y);
            }
            if (hit && node.consumePointer) {
                consumed = true;
            }
        }
        return consumed || hadModal || this.HasModal;
    };
    /** Dispatches pointer-down at logical `(x, y)`. Returns `true` if consumed by an interactive UI node. */
    UIManager.prototype.handlePointerDown = function (x, y) {
        var _a;
        var nodes = this.getSortedNodesTopFirst();
        for (var _i = 0, nodes_2 = nodes; _i < nodes_2.length; _i++) {
            var node = nodes_2[_i];
            if (node.visible && node.enabled && node.containsPoint(x, y)) {
                if (node.consumePointer) {
                    node.isPressed = true;
                    this.setFocus(node);
                    (_a = node.onPointerDown) === null || _a === void 0 ? void 0 : _a.call(node, x, y);
                    return true;
                }
            }
        }
        this.setFocus(null);
        return this.HasModal;
    };
    /** Dispatches pointer-up at logical `(x, y)`. Fires `onClick` if released over the pressed node. */
    UIManager.prototype.handlePointerUp = function (x, y) {
        var _a, _b;
        var hadModal = this.HasModal;
        var nodes = this.getSortedNodesTopFirst();
        var consumed = false;
        for (var _i = 0, nodes_3 = nodes; _i < nodes_3.length; _i++) {
            var node = nodes_3[_i];
            var wasPressed = node.isPressed;
            node.isPressed = false;
            if (wasPressed && node.visible && node.enabled && node.containsPoint(x, y)) {
                (_a = node.onPointerUp) === null || _a === void 0 ? void 0 : _a.call(node, x, y);
                (_b = node.onClick) === null || _b === void 0 ? void 0 : _b.call(node);
                if (node.consumePointer) {
                    consumed = true;
                }
            }
        }
        return consumed || hadModal || this.HasModal;
    };
    /** Cancel a pointer gesture without activating a widget. */
    UIManager.prototype.cancelPointer = function () { for (var _i = 0, _a = this.getSortedNodesTopFirst(); _i < _a.length; _i++) {
        var node = _a[_i];
        node.isPressed = false;
    } };
    /** Moves focus through visible, enabled keyboard widgets in registration order. */
    UIManager.prototype.focusNext = function (reverse) {
        if (reverse === void 0) { reverse = false; }
        var candidates = [];
        var collect = function (node) {
            if (!node.visible || !node.enabled)
                return;
            if (node.onKeyDown)
                candidates.push(node);
            if (node instanceof UIStack || node instanceof UIScrollView)
                for (var _i = 0, _a = node.Children; _i < _a.length; _i++) {
                    var child = _a[_i];
                    collect(child);
                }
        };
        for (var _i = 0, _a = this.inputRoots(); _i < _a.length; _i++) {
            var node = _a[_i];
            collect(node);
        }
        candidates.sort(function (a, b) { var _a, _b; return ((_a = a.focusOrder) !== null && _a !== void 0 ? _a : Number.MAX_SAFE_INTEGER) - ((_b = b.focusOrder) !== null && _b !== void 0 ? _b : Number.MAX_SAFE_INTEGER); });
        if (!candidates.length) {
            this.setFocus(null);
            return this.HasModal;
        }
        var current = candidates.indexOf(this._focusedNode);
        var next = current < 0 ? (reverse ? candidates.length - 1 : 0)
            : (current + (reverse ? -1 : 1) + candidates.length) % candidates.length;
        this.setFocus(candidates[next]);
        return true;
    };
    /** Forwards a key-down event to UI; Tab cycles keyboard widgets. Returns `true` if handled. */
    UIManager.prototype.handleKeyDown = function (key, shiftKey) {
        var _a, _b;
        if (shiftKey === void 0) { shiftKey = false; }
        var hadModal = this.HasModal;
        if (key === 'Tab')
            return this.focusNext(shiftKey);
        if (this._focusedNode && !this.isAvailable(this._focusedNode))
            this.setFocus(null);
        if (this._focusedNode)
            return Boolean((_b = (_a = this._focusedNode).onKeyDown) === null || _b === void 0 ? void 0 : _b.call(_a, key)) || hadModal || this.HasModal;
        return hadModal || this.HasModal;
    };
    /** Draws all registered UI nodes ordered by `zIndex` ascending. */
    UIManager.prototype.draw = function (viewport) {
        var nodes = Array.from(this._nodes.values()).sort(function (a, b) { return a.zIndex - b.zIndex; });
        for (var _i = 0, nodes_4 = nodes; _i < nodes_4.length; _i++) {
            var node = nodes_4[_i];
            node.draw(viewport);
        }
    };
    return UIManager;
}());
/** Draws a nine-slice stretched panel without distorting corners. */
function drawNineSlice(ctx, slice, bounds) {
    var _a, _b, _c, _d, _e, _f, _g, _h;
    var image = slice.image, border = slice.border;
    var sx = (_b = (_a = slice.source) === null || _a === void 0 ? void 0 : _a.x) !== null && _b !== void 0 ? _b : 0;
    var sy = (_d = (_c = slice.source) === null || _c === void 0 ? void 0 : _c.y) !== null && _d !== void 0 ? _d : 0;
    var sw = (_f = (_e = slice.source) === null || _e === void 0 ? void 0 : _e.width) !== null && _f !== void 0 ? _f : image.width;
    var sh = (_h = (_g = slice.source) === null || _g === void 0 ? void 0 : _g.height) !== null && _h !== void 0 ? _h : image.height;
    var b = Math.max(1, Math.min(border, Math.floor(sw / 2), Math.floor(sh / 2)));
    var db = Math.min(b, Math.floor(bounds.width / 2), Math.floor(bounds.height / 2));
    var midSW = Math.max(0, sw - b * 2);
    var midSH = Math.max(0, sh - b * 2);
    var midDW = Math.max(0, bounds.width - db * 2);
    var midDH = Math.max(0, bounds.height - db * 2);
    var x = bounds.x, y = bounds.y, width = bounds.width, height = bounds.height;
    // Corners
    ctx.drawImage(image, sx, sy, b, b, x, y, db, db);
    ctx.drawImage(image, sx + sw - b, sy, b, b, x + width - db, y, db, db);
    ctx.drawImage(image, sx, sy + sh - b, b, b, x, y + height - db, db, db);
    ctx.drawImage(image, sx + sw - b, sy + sh - b, b, b, x + width - db, y + height - db, db, db);
    // Edges
    if (midDW > 0) {
        ctx.drawImage(image, sx + b, sy, midSW, b, x + db, y, midDW, db);
        ctx.drawImage(image, sx + b, sy + sh - b, midSW, b, x + db, y + height - db, midDW, db);
    }
    if (midDH > 0) {
        ctx.drawImage(image, sx, sy + b, b, midSH, x, y + db, db, midDH);
        ctx.drawImage(image, sx + sw - b, sy + b, b, midSH, x + width - db, y + db, db, midDH);
    }
    // Center
    if (midDW > 0 && midDH > 0) {
        ctx.drawImage(image, sx + b, sy + b, midSW, midSH, x + db, y + db, midDW, midDH);
    }
}
/** Interactive horizontal slider widget supporting pointer drag and Left/Right keys. */
var UISlider = /** @class */ (function (_super) {
    __extends(UISlider, _super);
    function UISlider(config) {
        var _this = this;
        var _a, _b, _c, _d;
        _this = _super.call(this, config) || this;
        _this.min = (_a = config.min) !== null && _a !== void 0 ? _a : 0;
        _this.max = (_b = config.max) !== null && _b !== void 0 ? _b : 1;
        _this.step = (_c = config.step) !== null && _c !== void 0 ? _c : 0;
        _this._value = _this.clampAndSnap((_d = config.value) !== null && _d !== void 0 ? _d : _this.min);
        _this.onChange = config.onChange;
        return _this;
    }
    Object.defineProperty(UISlider.prototype, "Value", {
        get: function () {
            return this._value;
        },
        set: function (val) {
            var _a;
            var next = this.clampAndSnap(val);
            if (next !== this._value) {
                this._value = next;
                (_a = this.onChange) === null || _a === void 0 ? void 0 : _a.call(this, this._value);
            }
        },
        enumerable: false,
        configurable: true
    });
    UISlider.prototype.clampAndSnap = function (val) {
        var clamped = Math.min(this.max, Math.max(this.min, val));
        if (this.step > 0) {
            return Math.min(this.max, Math.max(this.min, Math.round((clamped - this.min) / this.step) * this.step + this.min));
        }
        return clamped;
    };
    UISlider.prototype.onPointerDown = function (x) {
        this.updateFromPointer(x);
    };
    UISlider.prototype.onPointerMove = function (x) {
        if (this.isPressed)
            this.updateFromPointer(x);
    };
    UISlider.prototype.updateFromPointer = function (x) {
        var ratio = this.bounds.width > 0 ? (x - this.bounds.x) / this.bounds.width : 0;
        this.Value = this.min + Math.min(1, Math.max(0, ratio)) * (this.max - this.min);
    };
    UISlider.prototype.onKeyDown = function (key) {
        var delta = this.step > 0 ? this.step : (this.max - this.min) * 0.1;
        if (key === 'ArrowRight') {
            this.Value = this._value + delta;
            return true;
        }
        if (key === 'ArrowLeft') {
            this.Value = this._value - delta;
            return true;
        }
        return false;
    };
    UISlider.prototype.draw = function (viewport) {
        if (!this.visible)
            return;
        var ctx = viewport.Canvas2DContext;
        var cy = this.bounds.y + this.bounds.height / 2;
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(this.bounds.x, cy - 3, this.bounds.width, 6);
        var ratio = this.max > this.min ? (this._value - this.min) / (this.max - this.min) : 0;
        var fillW = Math.round(this.bounds.width * ratio);
        ctx.fillStyle = '#00d4ff';
        ctx.fillRect(this.bounds.x, cy - 3, fillW, 6);
        ctx.beginPath();
        ctx.arc(this.bounds.x + fillW, cy, 7, 0, Math.PI * 2);
        ctx.fillStyle = this.isFocused ? '#ff8c1a' : '#f8fafc';
        ctx.fill();
    };
    return UISlider;
}(UINode));
/** Toggleable checkbox widget with optional label and keyboard support. */
var UICheckbox = /** @class */ (function (_super) {
    __extends(UICheckbox, _super);
    function UICheckbox(config) {
        var _this = this;
        var _a;
        _this = _super.call(this, config) || this;
        _this.label = (_a = config.label) !== null && _a !== void 0 ? _a : '';
        _this.checked = Boolean(config.checked);
        _this.onChange = config.onChange;
        return _this;
    }
    UICheckbox.prototype.onClick = function () {
        var _a;
        if (!this.enabled)
            return;
        this.checked = !this.checked;
        (_a = this.onChange) === null || _a === void 0 ? void 0 : _a.call(this, this.checked);
    };
    UICheckbox.prototype.onKeyDown = function (key) {
        if (key === 'Enter' || key === ' ') {
            this.onClick();
            return true;
        }
        return false;
    };
    UICheckbox.prototype.draw = function (viewport) {
        if (!this.visible)
            return;
        var ctx = viewport.Canvas2DContext;
        var boxSize = Math.min(20, this.bounds.height);
        var bx = this.bounds.x;
        var by = this.bounds.y + (this.bounds.height - boxSize) / 2;
        ctx.fillStyle = this.checked ? '#00d4ff' : '#1e293b';
        ctx.fillRect(bx, by, boxSize, boxSize);
        ctx.strokeStyle = this.isFocused ? '#ff8c1a' : '#94a3b8';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(bx, by, boxSize, boxSize);
        if (this.label) {
            viewport.drawText(this.label, { x: bx + boxSize + 8, y: by + 2 }, { family: 'sans-serif', size: '14px', color: '#f8fafc' });
        }
    };
    return UICheckbox;
}(UINode));
/** Single-line retained canvas text input widget. */
var UITextInput = /** @class */ (function (_super) {
    __extends(UITextInput, _super);
    function UITextInput(config) {
        var _this = this;
        var _a, _b, _c;
        _this = _super.call(this, config) || this;
        _this.value = (_a = config.value) !== null && _a !== void 0 ? _a : '';
        _this.placeholder = (_b = config.placeholder) !== null && _b !== void 0 ? _b : '';
        _this.maxLength = (_c = config.maxLength) !== null && _c !== void 0 ? _c : 64;
        _this.onChange = config.onChange;
        _this.onSubmit = config.onSubmit;
        return _this;
    }
    UITextInput.prototype.onKeyDown = function (key) {
        var _a, _b, _c;
        if (key === 'Backspace') {
            if (this.value.length > 0) {
                this.value = this.value.slice(0, -1);
                (_a = this.onChange) === null || _a === void 0 ? void 0 : _a.call(this, this.value);
            }
            return true;
        }
        if (key === 'Enter') {
            (_b = this.onSubmit) === null || _b === void 0 ? void 0 : _b.call(this, this.value);
            return true;
        }
        if (key.length === 1 && this.value.length < this.maxLength) {
            this.value += key;
            (_c = this.onChange) === null || _c === void 0 ? void 0 : _c.call(this, this.value);
            return true;
        }
        return false;
    };
    UITextInput.prototype.draw = function (viewport) {
        if (!this.visible)
            return;
        var ctx = viewport.Canvas2DContext;
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(this.bounds.x, this.bounds.y, this.bounds.width, this.bounds.height);
        ctx.strokeStyle = this.isFocused ? '#00d4ff' : '#475569';
        ctx.lineWidth = this.isFocused ? 2 : 1;
        ctx.strokeRect(this.bounds.x, this.bounds.y, this.bounds.width, this.bounds.height);
        var text = this.value || this.placeholder;
        var color = this.value ? '#f8fafc' : '#64748b';
        viewport.drawText(text, { x: this.bounds.x + 8, y: this.bounds.y + 8 }, { family: 'sans-serif', size: '14px', color: color });
        if (this.isFocused) {
            var textWidth = typeof ctx.measureText === 'function' ? ctx.measureText(this.value).width : this.value.length * 8;
            var caretX = Math.min(this.bounds.x + this.bounds.width - 4, this.bounds.x + 10 + textWidth);
            ctx.save();
            ctx.fillStyle = '#facc15';
            ctx.fillRect(caretX, this.bounds.y + 4, 2, Math.max(1, this.bounds.height - 8));
            ctx.restore();
        }
    };
    return UITextInput;
}(UINode));
/** Clipped vertical scroll container for child `UINode` widgets. */
var UIScrollView = /** @class */ (function (_super) {
    __extends(UIScrollView, _super);
    function UIScrollView(config) {
        var _this = this;
        var _a;
        _this = _super.call(this, __assign({ consumePointer: false }, config)) || this;
        _this._scrollY = 0;
        _this._children = [];
        _this.contentHeight = (_a = config.contentHeight) !== null && _a !== void 0 ? _a : config.bounds.height;
        return _this;
    }
    Object.defineProperty(UIScrollView.prototype, "ScrollY", {
        get: function () {
            return this._scrollY;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(UIScrollView.prototype, "Children", {
        get: function () {
            return this._children;
        },
        enumerable: false,
        configurable: true
    });
    UIScrollView.prototype.addChild = function (child) {
        this._children.push(child);
    };
    UIScrollView.prototype.scrollTo = function (y) {
        var maxScroll = Math.max(0, this.contentHeight - this.bounds.height);
        this._scrollY = Math.min(maxScroll, Math.max(0, y));
    };
    UIScrollView.prototype.scrollBy = function (dy) {
        this.scrollTo(this._scrollY + dy);
    };
    UIScrollView.prototype.draw = function (viewport) {
        if (!this.visible)
            return;
        var ctx = viewport.Canvas2DContext;
        ctx.save();
        ctx.beginPath();
        ctx.rect(this.bounds.x, this.bounds.y, this.bounds.width, this.bounds.height);
        ctx.clip();
        ctx.translate(0, -this._scrollY);
        for (var i = 0; i < this._children.length; i += 1) {
            this._children[i].draw(viewport);
        }
        ctx.restore();
    };
    return UIScrollView;
}(UINode));
/**
 * Retained RPG typewriter dialog box widget with speaker nameplate and optional branching choices.
 */
var UIDialogBox = /** @class */ (function (_super) {
    __extends(UIDialogBox, _super);
    function UIDialogBox(config) {
        var _this = this;
        var _a, _b, _c, _d;
        _this = _super.call(this, config) || this;
        _this.speaker = '';
        _this.choices = [];
        _this._fullText = '';
        _this._revealedChars = 0;
        _this._hoveredChoice = -1;
        _this._selectedChoice = 0;
        _this.charsPerSecond = Math.max(1, (_a = config.charsPerSecond) !== null && _a !== void 0 ? _a : 40);
        _this.backgroundColor = (_b = config.backgroundColor) !== null && _b !== void 0 ? _b : 'rgba(7, 11, 18, 0.94)';
        _this.borderColor = (_c = config.borderColor) !== null && _c !== void 0 ? _c : '#00d4ff';
        _this.font = (_d = config.font) !== null && _d !== void 0 ? _d : { family: 'sans-serif', size: '14px', color: '#f8fafc' };
        _this.onAdvance = config.onAdvance;
        return _this;
    }
    Object.defineProperty(UIDialogBox.prototype, "FullText", {
        get: function () {
            return this._fullText;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(UIDialogBox.prototype, "VisibleText", {
        get: function () {
            return this._fullText.slice(0, Math.floor(this._revealedChars));
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(UIDialogBox.prototype, "IsTyping", {
        get: function () {
            return Math.floor(this._revealedChars) < this._fullText.length;
        },
        enumerable: false,
        configurable: true
    });
    UIDialogBox.prototype.show = function (text, speaker, choices) {
        if (speaker === void 0) { speaker = ''; }
        if (choices === void 0) { choices = []; }
        this._fullText = text;
        this.speaker = speaker;
        this.choices = choices;
        this._revealedChars = 0;
        this._hoveredChoice = -1;
        this._selectedChoice = 0;
        this.visible = true;
    };
    UIDialogBox.prototype.update = function (dt) {
        if (!this.visible || dt <= 0 || !this.IsTyping)
            return;
        this._revealedChars = Math.min(this._fullText.length, this._revealedChars + this.charsPerSecond * dt);
    };
    /** Completes the current typewriter reveal, or advances/selects when already complete. */
    UIDialogBox.prototype.skipOrAdvance = function () {
        var _a;
        if (this.IsTyping) {
            this._revealedChars = this._fullText.length;
            return;
        }
        if (this.choices.length === 0) {
            (_a = this.onAdvance) === null || _a === void 0 ? void 0 : _a.call(this);
        }
    };
    /** Selects choice `index` (if typing has finished). */
    UIDialogBox.prototype.selectChoice = function (index) {
        var _a, _b;
        if (this.IsTyping || index < 0 || index >= this.choices.length)
            return false;
        (_b = (_a = this.choices[index]).onSelect) === null || _b === void 0 ? void 0 : _b.call(_a);
        return true;
    };
    UIDialogBox.prototype.getChoiceRect = function (index) {
        var rowHeight = 20;
        var baseBottom = this.bounds.y + this.bounds.height - 8;
        var rowY = baseBottom - (this.choices.length - index) * rowHeight;
        return {
            x: this.bounds.x + 12,
            y: rowY,
            width: Math.max(20, this.bounds.width - 24),
            height: rowHeight - 2,
        };
    };
    /** Returns the choice index at logical `(x, y)`, or `-1` if no choice row is hit. */
    UIDialogBox.prototype.getChoiceIndexAt = function (x, y) {
        if (this.IsTyping || this.choices.length === 0)
            return -1;
        for (var i = 0; i < this.choices.length; i += 1) {
            var r = this.getChoiceRect(i);
            if (x >= r.x && x <= r.x + r.width && y >= r.y && y <= r.y + r.height) {
                return i;
            }
        }
        return -1;
    };
    UIDialogBox.prototype.onPointerMove = function (x, y) {
        this._hoveredChoice = this.getChoiceIndexAt(x, y);
        if (this._hoveredChoice >= 0) {
            this._selectedChoice = this._hoveredChoice;
        }
    };
    UIDialogBox.prototype.onPointerLeave = function () {
        this._hoveredChoice = -1;
    };
    UIDialogBox.prototype.onPointerUp = function (x, y) {
        if (this.IsTyping || this.choices.length === 0) {
            this.skipOrAdvance();
            return;
        }
        var idx = this.getChoiceIndexAt(x, y);
        if (idx >= 0) {
            this.selectChoice(idx);
        }
    };
    UIDialogBox.prototype.onKeyDown = function (key) {
        if (key === 'ArrowUp' && this.choices.length > 0) {
            this._selectedChoice = (this._selectedChoice - 1 + this.choices.length) % this.choices.length;
            return true;
        }
        if (key === 'ArrowDown' && this.choices.length > 0) {
            this._selectedChoice = (this._selectedChoice + 1) % this.choices.length;
            return true;
        }
        if (key === 'Enter' || key === ' ') {
            if (this.IsTyping || this.choices.length === 0) {
                this.skipOrAdvance();
            }
            else {
                this.selectChoice(this._selectedChoice);
            }
            return true;
        }
        var num = Number(key);
        if (!Number.isNaN(num) && num >= 1 && num <= this.choices.length) {
            return this.selectChoice(num - 1);
        }
        return false;
    };
    UIDialogBox.prototype.draw = function (viewport) {
        if (!this.visible)
            return;
        var ctx = viewport.Canvas2DContext;
        ctx.fillStyle = this.backgroundColor;
        ctx.fillRect(this.bounds.x, this.bounds.y, this.bounds.width, this.bounds.height);
        ctx.strokeStyle = this.borderColor;
        ctx.lineWidth = 2;
        ctx.strokeRect(this.bounds.x, this.bounds.y, this.bounds.width, this.bounds.height);
        var textTop = this.bounds.y + 12;
        if (this.speaker) {
            viewport.drawText(this.speaker, { x: this.bounds.x + 14, y: textTop }, {
                family: this.font.family,
                size: '13px',
                weight: 'bold',
                color: '#ff8c1a',
            });
            textTop += 20;
        }
        viewport.drawTextBlock(this.VisibleText, { x: this.bounds.x + 14, y: textTop, width: Math.max(20, this.bounds.width - 28), height: Math.max(20, this.bounds.height - 32) }, this.font);
        if (!this.IsTyping && this.choices.length > 0) {
            var activeIdx = this._hoveredChoice >= 0 ? this._hoveredChoice : this._selectedChoice;
            for (var i = 0; i < this.choices.length; i += 1) {
                var r = this.getChoiceRect(i);
                var isHighlighted = i === activeIdx;
                if (isHighlighted) {
                    ctx.fillStyle = this._hoveredChoice === i ? 'rgba(0, 212, 255, 0.22)' : 'rgba(0, 212, 255, 0.1)';
                    ctx.fillRect(r.x, r.y, r.width, r.height);
                    ctx.strokeStyle = '#00d4ff';
                    ctx.lineWidth = 1;
                    ctx.strokeRect(r.x, r.y, r.width, r.height);
                }
                var prefix = isHighlighted ? '› ' : '  ';
                viewport.drawText("".concat(prefix, "[").concat(i + 1, "] ").concat(this.choices[i].label), { x: r.x + 6, y: r.y + 3 }, {
                    family: this.font.family,
                    size: '12px',
                    weight: isHighlighted ? 'bold' : 'normal',
                    color: isHighlighted ? '#fde047' : '#38bdf8',
                });
            }
        }
    };
    return UIDialogBox;
}(UINode));
/** Drives branching `DialogNode` graphs into a `UIDialogBox`. */
var DialogRunner = /** @class */ (function () {
    function DialogRunner(box, nodes) {
        if (nodes === void 0) { nodes = []; }
        var _this = this;
        this._nodes = new Map();
        this._current = null;
        this._box = box;
        for (var i = 0; i < nodes.length; i += 1) {
            this._nodes.set(nodes[i].id, nodes[i]);
        }
        this._box.onAdvance = function () { return _this.next(); };
    }
    Object.defineProperty(DialogRunner.prototype, "Current", {
        get: function () {
            return this._current;
        },
        enumerable: false,
        configurable: true
    });
    DialogRunner.prototype.start = function (nodeId) {
        var _this = this;
        var _a, _b;
        var node = this._nodes.get(nodeId);
        if (!node)
            throw new Error("Dialog node '".concat(nodeId, "' not found."));
        this._current = node;
        var wrappedChoices = ((_a = node.choices) !== null && _a !== void 0 ? _a : []).map(function (c) { return (__assign(__assign({}, c), { onSelect: function () {
                var _a;
                (_a = c.onSelect) === null || _a === void 0 ? void 0 : _a.call(c);
                if (c.nextId)
                    _this.start(c.nextId);
                else
                    _this.end();
            } })); });
        this._box.show(node.text, (_b = node.speaker) !== null && _b !== void 0 ? _b : '', wrappedChoices);
    };
    DialogRunner.prototype.next = function () {
        if (!this._current)
            return;
        if (this._current.nextId) {
            this.start(this._current.nextId);
        }
        else {
            this.end();
        }
    };
    DialogRunner.prototype.end = function () {
        var _a;
        this._current = null;
        this._box.visible = false;
        (_a = this.onEnd) === null || _a === void 0 ? void 0 : _a.call(this);
    };
    return DialogRunner;
}());

/** Mouse button identifiers normalized from DOM `MouseEvent.button` / `buttons`. */
var GameMouseButtons;
(function (GameMouseButtons) {
    GameMouseButtons[GameMouseButtons["unknown"] = 0] = "unknown";
    GameMouseButtons[GameMouseButtons["left"] = 1] = "left";
    GameMouseButtons[GameMouseButtons["right"] = 2] = "right";
    GameMouseButtons[GameMouseButtons["middle"] = 3] = "middle";
    GameMouseButtons[GameMouseButtons["back"] = 4] = "back";
    GameMouseButtons[GameMouseButtons["forward"] = 5] = "forward";
})(GameMouseButtons || (GameMouseButtons = {}));
var DEFAULT_CONFIG$1 = {
    name: 'Unnamed Game',
    logLevel: GameLogLevels.info,
};
var MAX_FRAME_DELTA_SECONDS = 0.25;
var MAX_SUBSTEPS_PER_FRAME = 5;
/** Base class for Maverick Game Engine games, owning managers, DOM canvas mounting, input, and the fixed-step loop. */
var Game = /** @class */ (function () {
    /**
     * Creates a new `Game` instance and initializes its managers.
     * @param config - Game name, viewport settings, and log verbosity.
     * @param state - Optional shared mutable state dictionary for the game.
     */
    function Game(config, state) {
        if (config === void 0) { config = DEFAULT_CONFIG$1; }
        if (state === void 0) { state = {}; }
        var _this = this;
        var _a;
        this._uiGamepadButtons = new Set();
        this._resetFrameTime = false;
        this.optionsOpen = false;
        this._isFocused = false;
        this.detached = false;
        this.launchPause = false;
        this._config = __assign(__assign({}, DEFAULT_CONFIG$1), config);
        this.instanceID = Math.round(Math.random() * 1000);
        this._logger = new GameLog(this.instanceID.toString(), (_a = this._config.logLevel) !== null && _a !== void 0 ? _a : GameLogLevels.info);
        this._logger.info('Initializing game instance...');
        this._state = state;
        this._sprites = new SpriteManager(this._logger);
        this._viewport = new GameViewport(this._sprites, this._logger, config.viewport);
        this._elements = new GameElementManager(this._logger);
        this._scenes = new SceneManager(this._logger);
        this._input = new InputManager();
        this._ui = new UIManager(function (active) { _this._input.setSuppressed(active || _this._scenes.HasModal); if (active)
            _this._pressedKeys.clear(); });
        this._timers = new TimerManager();
        this._tweens = new TweenManager();
        this._fonts = new GameFontManager(this._logger);
        this._sounds = new SoundMixer(this._logger);
        this._isPaused = true;
        this._isRunning = false;
        this._mountedCanvas = null;
        this._ownsCanvas = false;
        this._cleanupListeners = [];
        this._cleanupVisibility = null;
        this._pressedKeys = new Set();
        this._rafId = null;
        this._timeoutId = null;
        this._accumulator = 0;
        this._frameCounter = 0;
        this._fpsElapsed = 0;
        this._measuredFps = 0;
        this._loopGeneration = 0;
    }
    Object.defineProperty(Game.prototype, "Shell", {
        get: function () { return this.shell; },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(Game.prototype, "IsLoopActive", {
        /** Returns true when a loop timer/animation frame is active. */
        get: function () {
            return this._isRunning && (this._rafId !== null || this._timeoutId !== null);
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(Game.prototype, "IsPaused", {
        /** Whether simulation updates are currently paused. */
        get: function () { return this._isPaused; },
        enumerable: false,
        configurable: true
    });
    /** Returns true if the given keyboard key is currently pressed. */
    Game.prototype.isKeyDown = function (key) {
        return this._pressedKeys.has(key);
    };
    /**
     * Mounts the game onto an existing `<canvas>` or creates a `<canvas>` inside a container element,
     * binds DOM input/focus events, and starts the game loop.
     */
    Game.prototype.mount = function (target, options) {
        var _this = this;
        var _a, _b, _c, _d;
        if (options === void 0) { options = {}; }
        if (this._mountedCanvas) {
            this.unmount();
        }
        var canvas;
        if (typeof HTMLCanvasElement !== 'undefined' && target instanceof HTMLCanvasElement) {
            if (options.shell)
                throw Error('Mount the game shell in a container element.');
            canvas = target;
            this._ownsCanvas = false;
        }
        else {
            if (typeof document === 'undefined') {
                throw new Error('Cannot mount Game without a DOM document.');
            }
            canvas = document.createElement('canvas');
            canvas.id = "".concat((_a = options.id) !== null && _a !== void 0 ? _a : this._config.name, ":").concat(this.instanceID);
            if (options.className) {
                canvas.className = options.className;
            }
            canvas.style.width = '100%';
            canvas.style.height = '100%';
            canvas.tabIndex = 0;
            if (options.shell) {
                var opts_1 = options.shell === true ? {} : options.shell;
                var _e = this._viewport.Config, _f = _e.width, width = _f === void 0 ? 360 : _f, _g = _e.height, height = _g === void 0 ? 270 : _g;
                var volumes_1 = { master: this.Sounds.getBusVolume('master'), music: this.Sounds.getBusVolume('music'), sfx: this.Sounds.getBusVolume('sfx') };
                this.shell = mountGameShell(target, __assign(__assign({}, opts_1), { title: (_b = opts_1.title) !== null && _b !== void 0 ? _b : this._config.name, aspectRatio: width / height, volumes: volumes_1, onSettings: function (settings) {
                        var _a;
                        for (var _i = 0, _b = ['master', 'music', 'sfx']; _i < _b.length; _i++) {
                            var bus = _b[_i];
                            if (volumes_1[bus] !== settings[bus])
                                _this.Sounds.setBusVolume(bus, volumes_1[bus] = settings[bus]);
                        }
                        var previousRatio = _this.Viewport.DevicePixelRatio;
                        _this.Viewport.setRenderScale(settings.renderScale);
                        (_a = opts_1.onSettings) === null || _a === void 0 ? void 0 : _a.call(opts_1, settings);
                        // Resizing clears the backing store. Repaint even when paused without advancing the game.
                        if (_this._mountedCanvas === canvas && _this._isRunning && !_this.IsLoading &&
                            previousRatio !== _this.Viewport.DevicePixelRatio) {
                            var fps = _this.Viewport.Config.fps || 60;
                            _this.drawFrame(0, { frameCurrent: (_this._frameCounter % fps) + 1, frameMax: fps, fps: _this._measuredFps || fps });
                        }
                    }, onMenuChange: function (open) {
                        var _a, _b;
                        _this.optionsOpen = open;
                        _this._pressedKeys.clear();
                        _this._input.clearAll();
                        (_a = _this.clearCaptured) === null || _a === void 0 ? void 0 : _a.call(_this);
                        _this._resetFrameTime = true;
                        (_b = opts_1.onMenuChange) === null || _b === void 0 ? void 0 : _b.call(opts_1, open);
                    } }));
                var surface_1 = this.shell.surface;
                this._cleanupListeners.push(this.Viewport.onResize(function (_a) {
                    var width = _a.width, height = _a.height;
                    return function () {
                        surface_1.style.setProperty('--maverick-aspect', String(width / height));
                    };
                }));
                var splash = target.querySelector('[data-maverick-loading]');
                if (splash)
                    this.shell.surface.appendChild(splash);
            }
            ((_d = (_c = this.shell) === null || _c === void 0 ? void 0 : _c.surface) !== null && _d !== void 0 ? _d : target).appendChild(canvas);
            this._ownsCanvas = true;
        }
        this._mountedCanvas = canvas;
        try {
            this._viewport.attachCanvas(canvas);
            if (this.shell)
                this.Viewport.setRenderScale(this.shell.settings.renderScale);
            this.bindCanvasEvents(canvas);
            if (this.detached && this.managed) {
                this.detached = false;
                if (canvas.parentElement)
                    this.managed.attach(canvas.parentElement);
                this._sounds.reopen();
                this._resetFrameTime = true;
                if (this._isRunning)
                    this.startGameLoop();
            }
            else if (!options.deferStart)
                this.start();
        }
        catch (error) {
            this._scenes.deactivateVisualBehaviors();
            this.cleanupMountResources();
            throw error;
        }
        return canvas;
    };
    /**
     * Unmounts the game from its canvas, removes DOM listeners, stops the loop, and detaches owned canvas elements.
     */
    Game.prototype.unmount = function () {
        if (this.managed && !this.IsLoading && this._isRunning) {
            this.detached = true;
            this.stopLoop();
        }
        else
            this.terminate();
        this.cleanupMountResources();
    };
    Game.prototype.cleanupMountResources = function () {
        var _a;
        for (var _i = 0, _b = this._cleanupListeners.splice(0); _i < _b.length; _i++) {
            var cleanup = _b[_i];
            cleanup();
        }
        this._pressedKeys.clear();
        this._input.clearAll();
        this._uiGamepadButtons.clear();
        this._sounds.dispose();
        this._viewport.detachCanvas();
        if (this._ownsCanvas && ((_a = this._mountedCanvas) === null || _a === void 0 ? void 0 : _a.parentNode)) {
            this._mountedCanvas.parentNode.removeChild(this._mountedCanvas);
        }
        this._mountedCanvas = null;
        this._ownsCanvas = false;
        var shell = this.shell;
        this.shell = undefined;
        shell === null || shell === void 0 ? void 0 : shell.dispose();
    };
    Object.defineProperty(Game.prototype, "Loading", {
        get: function () { return this.managed; },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(Game.prototype, "Assets", {
        get: function () {
            if (!this.managed)
                throw Error('Use Game.launch before accessing managed assets');
            return this.managed;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(Game.prototype, "IsLoading", {
        get: function () { var _a; return !!((_a = this.managed) === null || _a === void 0 ? void 0 : _a.busy); },
        enumerable: false,
        configurable: true
    });
    /** Start a managed game after mounting with deferStart, or headlessly. */
    Game.prototype.launch = function (initialSceneId, options) {
        var _this = this;
        var _a, _b;
        if (options === void 0) { options = {}; }
        if (this.managed || this._isRunning)
            throw Error('Terminate the active game before launch');
        this.Scenes.get(initialSceneId);
        this._sounds.reopen();
        this.launchPause = false;
        var session = this.managed = new LoadingSession(__assign({ target: (_b = (_a = this._mountedCanvas) === null || _a === void 0 ? void 0 : _a.parentElement) !== null && _b !== void 0 ? _b : undefined }, options), gameAssets(this));
        var previous = '';
        session.subscribe(function (state) {
            var _a;
            if (previous && previous !== state.target && _this.Scenes.has(previous))
                _this.Scenes.get(previous).setLoading(__assign(__assign({}, state), { target: previous, phase: 'cancelled', stage: 'cancelled' }));
            previous = session.busy ? state.target : '';
            if (_this.Scenes.has(state.target))
                _this.Scenes.get(state.target).setLoading(state);
            if (state.phase === 'idle')
                return;
            if (state.phase === 'loading' && state.stage === 'declaration') {
                (_a = _this.clearCaptured) === null || _a === void 0 ? void 0 : _a.call(_this);
                _this._input.clearAll();
                _this._pressedKeys.clear();
                _this._uiGamepadButtons.clear();
                _this._sounds.setLoading(true);
            }
            if (!session.busy) {
                _this._sounds.setLoading(false);
                _this._resetFrameTime = true;
                _this._accumulator = 0;
            }
        });
        return this.prepareScene(initialSceneId, {}, true);
    };
    /** @internal SceneManager is the public transition entry point. */
    Game.prototype.prepareScene = function (id, options, boot) {
        var _this = this;
        var _a;
        if (boot === void 0) { boot = false; }
        var scene = this.Scenes.get(id);
        var session = this.Assets;
        if (!boot && !this._isRunning)
            throw Error('Await game launch before changing scenes');
        if (((_a = options.transition) === null || _a === void 0 ? void 0 : _a.duration) !== undefined && !Number.isFinite(options.transition.duration))
            throw RangeError("Invalid transition duration");
        var old = this.Scenes.LayerIds;
        var request = session.run(id, function (batch) { var _a; return (_a = scene.onPreload) === null || _a === void 0 ? void 0 : _a.call(scene, batch); }, function (signal) { return __awaiter(_this, void 0, void 0, function () {
            var fps, draw, previous_1, now;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (this.Scenes.get(id) !== scene)
                            throw Error('Scene registration changed');
                        if (boot) {
                            this.startInternal();
                            if (this.launchPause)
                                this._isPaused = true;
                        }
                        if (signal.aborted)
                            return [2 /*return*/];
                        this.allowCommit = id;
                        try {
                            if (options.mode === 'push')
                                this.Scenes.pushLayer(id, options.layer);
                            else if (options.mode === 'replace')
                                this.Scenes.replaceLayer(id, options.layer);
                            else
                                this.Scenes.switchTo(id, this, options.transition);
                        }
                        finally {
                            this.allowCommit = undefined;
                        }
                        if (signal.aborted)
                            return [2 /*return*/];
                        fps = this.Viewport.Config.fps || 60;
                        draw = function () {
                            _this.onDraw(0, { frameCurrent: 1, frameMax: fps, fps: fps });
                            _this.Viewport.flush();
                        };
                        if (!(options.transition && this.Scenes.IsTransitioning)) return [3 /*break*/, 6];
                        session.revealTransition();
                        previous_1 = performance.now();
                        _a.label = 1;
                    case 1:
                        if (!(this.Scenes.IsTransitioning && !signal.aborted)) return [3 /*break*/, 5];
                        if (!(typeof requestAnimationFrame === 'undefined')) return [3 /*break*/, 2];
                        this.Scenes.advanceTransition(Number.MAX_VALUE, true);
                        return [3 /*break*/, 4];
                    case 2: return [4 /*yield*/, new Promise(function (resolve) {
                            var frame = requestAnimationFrame(function (time) {
                                signal.removeEventListener('abort', cancel);
                                resolve(time);
                            });
                            var cancel = function () { cancelAnimationFrame(frame); resolve(previous_1); };
                            signal.addEventListener('abort', cancel, { once: true });
                        })];
                    case 3:
                        now = _a.sent();
                        if (signal.aborted)
                            return [2 /*return*/];
                        this.Scenes.advanceTransition(Math.max(0, now - previous_1) / 1000, true);
                        previous_1 = now;
                        _a.label = 4;
                    case 4:
                        draw();
                        return [3 /*break*/, 1];
                    case 5: return [3 /*break*/, 7];
                    case 6:
                        draw();
                        _a.label = 7;
                    case 7: return [2 /*return*/];
                }
            });
        }); }, boot ? function (batch) { var _a; return (_a = _this.onPreload) === null || _a === void 0 ? void 0 : _a.call(_this, batch); } : undefined);
        var off;
        off = session.subscribe(function (state) {
            if (state.phase === 'active' || state.phase === 'cancelled') {
                for (var _i = 0, old_1 = old; _i < old_1.length; _i++) {
                    var key = old_1[_i];
                    if (!_this.Scenes.LayerIds.includes(key))
                        session.releaseScene(key);
                }
                off === null || off === void 0 ? void 0 : off();
            }
        });
        return request;
    };
    /** @internal */
    Game.prototype.assertPrepared = function (id) {
        if (!this.managed)
            return;
        if (this.allowCommit === id) {
            this.allowCommit = undefined;
            return;
        }
        if (this.IsLoading || this.Scenes.get(id).onPreload)
            throw Error('Use Scenes.loadTo for managed scenes');
    };
    /** Starts or restarts the game loop */
    Game.prototype.start = function () {
        if (this.managed)
            throw Error('Terminate the managed game before starting again');
        this.startInternal();
    };
    Game.prototype.startInternal = function () {
        this._logger.info('Game is starting...');
        this._isPaused = true;
        this._isRunning = false;
        this.stopLoop();
        this._timers.clear();
        this._tweens.clear();
        this._sounds.reopen();
        this._accumulator = 0;
        this._frameCounter = 0;
        this._fpsElapsed = 0;
        this._measuredFps = 0;
        this.attachVisibilityListener();
        var startupGeneration = this._loopGeneration;
        try {
            this.onReady();
        }
        catch (error) {
            this._scenes.deactivateVisualBehaviors();
            if (this._cleanupVisibility) {
                this._cleanupVisibility();
                this._cleanupVisibility = null;
            }
            this._timers.clear();
            this._tweens.clear();
            this.stopLoop();
            throw error;
        }
        if (startupGeneration !== this._loopGeneration) {
            return;
        }
        this._scenes.activateVisualBehaviors();
        this._isPaused = false;
        this._isRunning = true;
        this.startGameLoop();
        this._logger.info('Game has started!');
    };
    /** Call this to pause or unpause the game */
    Game.prototype.pause = function () {
        if (this.IsLoading && !this._isRunning) {
            this.launchPause = !this.launchPause;
            return;
        }
        this._isPaused = !this._isPaused;
        this._logger.info("Game is ".concat(this._isPaused ? 'paused' : 'unpaused', "."));
    };
    /** Terminate the game and stop the game loop */
    Game.prototype.terminate = function () {
        var teardownError;
        if (this.managed) {
            var session = this.managed;
            this.managed = undefined;
            this.detached = false;
            this._sounds.setLoading(false);
            try {
                this.Scenes.disposeLayers();
            }
            catch (error) {
                teardownError = error;
            }
            finally {
                session.dispose();
            }
        }
        this._logger.info('Game is terminating...');
        this.cleanupRunResources(true);
        var terminatedGeneration = this._loopGeneration;
        try {
            this.onDisengaged();
        }
        finally {
            // Termination is authoritative even if the hook starts another run.
            var lifecycleReentered = this._loopGeneration !== terminatedGeneration || this._isRunning || !this._isPaused;
            this.cleanupRunResources(lifecycleReentered);
        }
        if (teardownError)
            throw teardownError;
        this._logger.info('Game is terminated!');
    };
    Game.prototype.cleanupRunResources = function (stopAudio) {
        this._isPaused = true;
        this._isRunning = false;
        this.stopLoop();
        if (this._cleanupVisibility) {
            this._cleanupVisibility();
            this._cleanupVisibility = null;
        }
        this._pressedKeys.clear();
        this._input.clearAll();
        this._uiGamepadButtons.clear();
        this._timers.clear();
        this._tweens.clear();
        this._scenes.deactivateVisualBehaviors();
        this._scenes.clearClocks();
        if (stopAudio) {
            this._sounds.stopAll();
        }
    };
    /**
     * Advances simulation using a fixed timestep accumulator and draws once.
     * Useful for deterministic unit tests and headless stepping.
     * @returns Number of fixed simulation substeps executed.
     */
    Game.prototype.step = function (deltaSeconds) {
        var _a;
        if (this.optionsOpen || this._isPaused || this.IsLoading || this.detached) {
            return 0;
        }
        var runGeneration = this._loopGeneration;
        var targetFps = Math.max(1, (_a = this._viewport.Config.fps) !== null && _a !== void 0 ? _a : 60);
        var fixedStep = 1 / targetFps;
        var clampedDelta = Math.min(Math.max(0, deltaSeconds), MAX_FRAME_DELTA_SECONDS);
        this._accumulator += clampedDelta;
        var steps = 0;
        while (this._accumulator >= fixedStep && steps < MAX_SUBSTEPS_PER_FRAME) {
            this._accumulator -= fixedStep;
            this._input.pollGamepads();
            this.pollModalGamepad();
            this._input.update();
            this._timers.update(fixedStep);
            if (this.isStepInterrupted(runGeneration)) {
                return steps;
            }
            this._tweens.update(fixedStep);
            if (this.isStepInterrupted(runGeneration)) {
                return steps;
            }
            this._scenes.updateVisualBehaviors(fixedStep);
            if (this.isStepInterrupted(runGeneration)) {
                return steps;
            }
            this.onUpdate(fixedStep);
            steps += 1;
            if (this.isStepInterrupted(runGeneration)) {
                return steps;
            }
            this._scenes.captureVisualContacts();
            if (this.isStepInterrupted(runGeneration)) {
                return steps;
            }
        }
        if (steps === MAX_SUBSTEPS_PER_FRAME && this._accumulator >= fixedStep) {
            this._accumulator = 0;
        }
        this._frameCounter += 1;
        this._fpsElapsed += clampedDelta;
        if (this._fpsElapsed >= 1) {
            this._measuredFps = Math.round(this._frameCounter / this._fpsElapsed);
            this._frameCounter = 0;
            this._fpsElapsed = 0;
        }
        var perf = {
            frameCurrent: (this._frameCounter % targetFps) + 1,
            frameMax: targetFps,
            fps: this._measuredFps || targetFps,
        };
        if (this.isStepInterrupted(runGeneration)) {
            return steps;
        }
        this.drawFrame(clampedDelta, perf);
        return steps;
    };
    Game.prototype.drawFrame = function (deltaSeconds, perf) {
        this.onDraw(deltaSeconds, perf);
        if ((this._viewport.ActiveRenderer !== 'external' || this._viewport.Config.present2D || this._viewport.NativeSurface) && this._viewport.Config.showPerfStats && this._viewport.Canvas) {
            this._viewport.drawText("FPS: ".concat(perf.fps, " (").concat(perf.frameCurrent, "/").concat(perf.frameMax, ")"), { x: 8, y: 8 }, { family: 'monospace', size: '12px', color: '#0f0' });
        }
        if ((this._viewport.ActiveRenderer !== 'external' || this._viewport.Config.present2D || this._viewport.NativeSurface) && this._viewport.Config.showFocusIndicator !== false && this._viewport.Canvas) {
            this.drawFocusIndicator();
        }
        this._viewport.flush();
    };
    /** Advance one requested interval while paused, then remain paused. */
    Game.prototype.stepOnce = function (deltaSeconds) {
        if (this.IsLoading)
            return 0;
        if (!this._isRunning || !this._isPaused)
            throw new Error('Single-step requires a running, paused game.');
        var generation = this._loopGeneration;
        this._isPaused = false;
        try {
            return this.step(deltaSeconds);
        }
        finally {
            if (this._isRunning && this._loopGeneration === generation)
                this._isPaused = true;
        }
    };
    Object.defineProperty(Game.prototype, "IsFocused", {
        /** Whether the mounted `<canvas>` currently has keyboard focus. */
        get: function () {
            return this._isFocused;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(Game.prototype, "Config", {
        /** Resolved game configuration. */
        get: function () { return this._config; },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(Game.prototype, "Elements", {
        /** Default flat element registry (for single-scene games). */
        get: function () { return this._elements; },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(Game.prototype, "Scenes", {
        /** Scene registry and active-scene transition manager. */
        get: function () { return this._scenes; },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(Game.prototype, "UI", {
        /** Retained in-canvas UI manager (`UIPanel`, `UIButton`, `UILabel`, etc.). */
        get: function () { return this._ui; },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(Game.prototype, "Input", {
        /** Action-mapped input manager (`bindAction`, `isActionJustPressed`, etc.). */
        get: function () { return this._input; },
        enumerable: false,
        configurable: true
    });
    /** @internal Combine stacked scene capture with managed widget capture. */
    Game.prototype.setSceneInputSuppressed = function (active) {
        this._input.setSuppressed(active || this._ui.HasModal);
        if (active) {
            this._pressedKeys.clear();
            this._ui.cancelPointer();
        }
    };
    Game.prototype.pollModalGamepad = function () {
        var _a, _b;
        if (typeof navigator === 'undefined' || typeof navigator.getGamepads !== 'function')
            return;
        var current = new Set();
        for (var _i = 0, _c = Array.from((_a = navigator.getGamepads()) !== null && _a !== void 0 ? _a : []); _i < _c.length; _i++) {
            var pad = _c[_i];
            if (!pad)
                continue;
            for (var button = 0; button < pad.buttons.length; button++) {
                var id = "".concat(pad.index, ":").concat(button);
                if (!((_b = pad.buttons[button]) === null || _b === void 0 ? void 0 : _b.pressed))
                    continue;
                current.add(id);
                if (this._uiGamepadButtons.has(id))
                    continue;
                if (this._scenes.dispatchInput({ type: 'gamepad', button: button, index: pad.index })) {
                    this._input.captureGamepadButton(button, pad.index);
                    continue;
                }
                if (this._ui.HasModal && [0, 12, 13, 14, 15].includes(button)) {
                    if (button === 12 || button === 13)
                        this._ui.focusNext(button === 12);
                    else
                        this._ui.handleKeyDown(button === 0 ? 'Enter' : button === 14 ? 'ArrowLeft' : 'ArrowRight');
                }
            }
        }
        this._uiGamepadButtons.clear();
        for (var _d = 0, _e = Array.from(current); _d < _e.length; _d++) {
            var id = _e[_d];
            this._uiGamepadButtons.add(id);
        }
    };
    Object.defineProperty(Game.prototype, "Timers", {
        /** Pause-aware simulation timer manager. */
        get: function () { return this._timers; },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(Game.prototype, "Tweens", {
        /** Pause-aware property tweening manager. */
        get: function () { return this._tweens; },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(Game.prototype, "Fonts", {
        /** Named font configuration registry. */
        get: function () { return this._fonts; },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(Game.prototype, "Logger", {
        /** Per-instance console logger. */
        get: function () { return this._logger; },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(Game.prototype, "Sounds", {
        /** Pooled audio mixer for sound effects and music. */
        get: function () { return this._sounds; },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(Game.prototype, "Sprites", {
        /** Image source loader and spritesheet metadata registry. */
        get: function () { return this._sprites; },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(Game.prototype, "State", {
        /** Shared mutable game state dictionary. */
        get: function () { return this._state; },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(Game.prototype, "Viewport", {
        /** Canvas 2D viewport managing DPR scaling, coordinate mapping, and rendering. */
        get: function () { return this._viewport; },
        enumerable: false,
        configurable: true
    });
    /**
     * Default per-frame render hook; delegates to `this.Scenes.draw`. Override for custom rendering.
     * @param timeDelta - Frame delta duration in seconds.
     * @param _sysPerf - Frame timing telemetry.
     */
    Game.prototype.onDraw = function (timeDelta, _sysPerf) {
        this._scenes.draw(this, timeDelta);
    };
    /**
     * Default fixed-step update hook; delegates to `this.Scenes.update`. Override for custom simulation.
     * @param timeDelta - Fixed simulation step duration in seconds.
     */
    Game.prototype.onUpdate = function (timeDelta) {
        this._scenes.update(this, timeDelta);
    };
    Game.prototype.attachVisibilityListener = function () {
        var _this = this;
        if (typeof document === 'undefined' || this._cleanupVisibility) {
            return;
        }
        var pausedByVisibility = false;
        var onVisibilityChange = function () {
            if (!_this._isPaused && document.hidden) {
                _this._isPaused = true;
                pausedByVisibility = true;
                _this.Logger.info('Game is paused as it is not in focus');
            }
            else if (pausedByVisibility && !document.hidden && _this._config.autoResumeOnFocus) {
                pausedByVisibility = false;
                _this._resetFrameTime = true;
                _this._isPaused = false;
                _this.Logger.info('Game resumed as tab returned to focus');
            }
        };
        document.addEventListener('visibilitychange', onVisibilityChange);
        this._cleanupVisibility = function () {
            document.removeEventListener('visibilitychange', onVisibilityChange);
        };
    };
    Game.prototype.generateCanvasMouseEvent = function (e) {
        var button = GameMouseButtons.unknown;
        if (e.button === 0 || e.buttons === 1) {
            button = GameMouseButtons.left;
        }
        else if (e.button === 2 || e.buttons === 2) {
            button = GameMouseButtons.right;
        }
        else if (e.button === 1 || e.buttons === 4) {
            button = GameMouseButtons.middle;
        }
        else if (e.button === 3 || e.buttons === 8) {
            button = GameMouseButtons.back;
        }
        else if (e.button === 4 || e.buttons === 16) {
            button = GameMouseButtons.forward;
        }
        var logical = this._viewport.clientToLogical(e.clientX, e.clientY);
        return {
            button: button,
            withCtrlKey: e.ctrlKey,
            withAltKey: e.altKey,
            withMetaKey: e.metaKey,
            withShiftKey: e.shiftKey,
            x: Math.round(logical.x),
            y: Math.round(logical.y),
        };
    };
    Game.prototype.generateKeyEvent = function (e) {
        return {
            key: e.key,
            code: e.code,
            repeat: e.repeat,
            withCtrlKey: e.ctrlKey,
            withAltKey: e.altKey,
            withMetaKey: e.metaKey,
            withShiftKey: e.shiftKey,
        };
    };
    Game.prototype.bindCanvasEvents = function (canvas) {
        var _this = this;
        var suppressNextClick = false;
        // A closing press and its matching release belong to the same interaction.
        var capturedKeys = new Map();
        var capturedButtons = new Map();
        var capturedTouches = new Map();
        var uiTouchId = null;
        this.clearCaptured = function () {
            capturedKeys.clear();
            capturedButtons.clear();
            capturedTouches.clear();
            uiTouchId = null;
            suppressNextClick = false;
        };
        this._cleanupListeners.push(function () { _this.clearCaptured = undefined; });
        var onClick = function (e) {
            if (_this.IsLoading)
                return;
            e.preventDefault();
            if (suppressNextClick || _this._scenes.HasModal) {
                suppressNextClick = false;
                return;
            }
            var logical = _this._viewport.clientToLogical(e.clientX, e.clientY);
            if (_this._ui.handlePointerMove(logical.x, logical.y)) {
                return;
            }
            _this._logger.debug("Mouse button ".concat(e.button, " clicked at x").concat(e.clientX, ":y").concat(e.clientY));
            if (_this.onMouseClick) {
                _this.onMouseClick(_this.generateCanvasMouseEvent(e));
            }
        };
        var onContextMenu = function (e) {
            e.preventDefault();
        };
        var onDoubleClick = function (e) {
            e.preventDefault();
        };
        var onFocus = function () {
            _this._isFocused = true;
            _this._state.isPlaying = true;
            _this._logger.debug('Canvas gained focus');
        };
        var onBlur = function () {
            _this._isFocused = false;
            _this._logger.debug('Canvas lost focus');
            _this._pressedKeys.clear();
            _this._input.clearAll();
            capturedKeys.clear();
            capturedButtons.clear();
            capturedTouches.clear();
            _this._ui.setFocus(null);
            _this._state.isPlaying = false;
        };
        var onMouseMove = function (e) {
            if (_this.IsLoading)
                return;
            var logical = _this._viewport.clientToLogical(e.clientX, e.clientY);
            if (!_this._scenes.dispatchInput(e))
                _this._ui.handlePointerMove(logical.x, logical.y);
        };
        var onMouseDown = function (e) {
            if (_this.IsLoading)
                return;
            e.preventDefault();
            suppressNextClick = _this._ui.HasModal;
            if (typeof canvas.focus === 'function') {
                canvas.focus();
            }
            _this._isFocused = true;
            void _this._sounds.unlock();
            var ev = _this.generateCanvasMouseEvent(e);
            var owner = _this._scenes.InputRevision;
            if (_this._scenes.dispatchInput(e)) {
                capturedButtons.set(e.button, owner);
                suppressNextClick = true;
                return;
            }
            if (_this._ui.handlePointerDown(ev.x, ev.y)) {
                return;
            }
            _this._input.setMouseButtonState(ev.button, true);
            _this._logger.debug("Mouse button ".concat(e.button, " held down at x").concat(e.clientX, ":y").concat(e.clientY));
            if (_this.onMouseDown) {
                _this.onMouseDown(ev);
            }
        };
        var onMouseUp = function (e) {
            if (_this.IsLoading)
                return;
            e.preventDefault();
            suppressNextClick || (suppressNextClick = _this._ui.HasModal);
            var ev = _this.generateCanvasMouseEvent(e);
            _this._input.setMouseButtonState(ev.button, false);
            var owner = capturedButtons.get(e.button);
            capturedButtons.delete(e.button);
            if (owner !== undefined && owner !== _this._scenes.InputRevision)
                return;
            if (_this._scenes.dispatchInput(e) || owner !== undefined)
                return;
            if (_this._ui.handlePointerUp(ev.x, ev.y)) {
                return;
            }
            _this._logger.debug("Mouse button ".concat(e.button, " released at x").concat(e.clientX, ":y").concat(e.clientY));
            if (_this.onMouseUp) {
                _this.onMouseUp(ev);
            }
        };
        var onKeyDown = function (e) {
            if (_this.IsLoading)
                return;
            void _this._sounds.unlock();
            var keyId = e.code || e.key;
            if (capturedKeys.has(keyId) && e.repeat) {
                e.preventDefault();
                return;
            }
            if (_this._scenes.HasModal)
                _this._input.setKeyState(e.key, true);
            var owner = _this._scenes.InputRevision;
            if (_this._scenes.dispatchInput(e)) {
                capturedKeys.set(keyId, owner);
                e.preventDefault();
                return;
            }
            if (_this._ui.HasModal) {
                _this._input.setKeyState(e.key, true);
                if (_this._ui.handleKeyDown(e.key, e.shiftKey) && e.key === 'Tab')
                    e.preventDefault();
                return;
            }
            if (_this._input.isKeyBlocked(e.key))
                return;
            _this._pressedKeys.add(e.key);
            if (_this._ui.handleKeyDown(e.key, e.shiftKey)) {
                if (e.key === 'Tab')
                    e.preventDefault();
                return;
            }
            _this._input.setKeyState(e.key, true);
            if (_this.onKeyDown) {
                _this.onKeyDown(_this.generateKeyEvent(e));
            }
        };
        var onKeyUp = function (e) {
            if (_this.IsLoading)
                return;
            _this._pressedKeys.delete(e.key);
            _this._input.setKeyState(e.key, false);
            if (e.key.length === 1) {
                var lower = e.key.toLowerCase();
                var upper = e.key.toUpperCase();
                _this._pressedKeys.delete(lower);
                _this._pressedKeys.delete(upper);
                _this._input.setKeyState(lower, false);
                _this._input.setKeyState(upper, false);
            }
            var owner = capturedKeys.get(e.code || e.key);
            var captured = capturedKeys.delete(e.code || e.key);
            if (captured && owner !== _this._scenes.InputRevision)
                return;
            if (!_this._scenes.dispatchInput(e) && !captured && !_this._ui.HasModal && _this.onKeyUp) {
                _this.onKeyUp(_this.generateKeyEvent(e));
            }
        };
        var onWindowKeyUp = function (e) {
            if (_this.IsLoading)
                return;
            capturedKeys.delete(e.code || e.key);
            _this._pressedKeys.delete(e.key);
            _this._input.setKeyState(e.key, false);
            if (e.key.length === 1) {
                var lower = e.key.toLowerCase();
                var upper = e.key.toUpperCase();
                _this._pressedKeys.delete(lower);
                _this._pressedKeys.delete(upper);
                _this._input.setKeyState(lower, false);
                _this._input.setKeyState(upper, false);
            }
        };
        this._isFocused = typeof document !== 'undefined' && document.activeElement === canvas;
        if (canvas.style) {
            canvas.style.touchAction = 'none';
        }
        var onTouchStart = function (e) {
            if (_this.IsLoading)
                return;
            var owner = _this._scenes.InputRevision;
            if (_this._scenes.dispatchInput(e)) {
                for (var i = 0; i < e.changedTouches.length; ++i)
                    capturedTouches.set(e.changedTouches[i].identifier, owner);
                e.preventDefault();
                return;
            }
            e.preventDefault();
            void _this._sounds.unlock();
            for (var i = 0; i < e.changedTouches.length; i += 1) {
                var t = e.changedTouches[i];
                var logical = _this._viewport.clientToLogical(t.clientX, t.clientY);
                if (uiTouchId === null && _this._ui.handlePointerDown(logical.x, logical.y)) {
                    uiTouchId = t.identifier;
                    if (_this._ui.HasModal)
                        _this._input.setTouchPoint(t.identifier, logical.x, logical.y, true);
                    continue;
                }
                _this._input.setTouchPoint(t.identifier, logical.x, logical.y, true);
            }
        };
        var changedOwner = function (e) {
            for (var i = 0; i < e.changedTouches.length; ++i) {
                var owner = capturedTouches.get(e.changedTouches[i].identifier);
                if (owner !== undefined && owner !== _this._scenes.InputRevision)
                    return true;
            }
            return false;
        };
        var onTouchMove = function (e) {
            if (_this.IsLoading)
                return;
            if (changedOwner(e) || _this._scenes.dispatchInput(e)) {
                e.preventDefault();
                return;
            }
            e.preventDefault();
            for (var i = 0; i < e.changedTouches.length; i += 1) {
                var t = e.changedTouches[i];
                var logical = _this._viewport.clientToLogical(t.clientX, t.clientY);
                if (capturedTouches.has(t.identifier))
                    continue;
                if (t.identifier === uiTouchId)
                    _this._ui.handlePointerMove(logical.x, logical.y);
                else
                    _this._input.setTouchPoint(t.identifier, logical.x, logical.y, true);
            }
        };
        var onTouchEnd = function (e) {
            if (_this.IsLoading)
                return;
            var captured = changedOwner(e) || _this._scenes.dispatchInput(e);
            e.preventDefault();
            for (var i = 0; i < e.changedTouches.length; i += 1) {
                var t = e.changedTouches[i];
                var logical = _this._viewport.clientToLogical(t.clientX, t.clientY);
                capturedTouches.delete(t.identifier);
                _this._input.setTouchPoint(t.identifier, logical.x, logical.y, false);
                if (t.identifier === uiTouchId) {
                    uiTouchId = null;
                    if (captured || e.type === 'touchcancel')
                        _this._ui.cancelPointer();
                    else
                        _this._ui.handlePointerUp(logical.x, logical.y);
                }
            }
        };
        canvas.addEventListener('click', onClick);
        canvas.addEventListener('contextmenu', onContextMenu);
        canvas.addEventListener('dblclick', onDoubleClick);
        canvas.addEventListener('focus', onFocus);
        canvas.addEventListener('blur', onBlur);
        canvas.addEventListener('mousemove', onMouseMove);
        canvas.addEventListener('mousedown', onMouseDown);
        canvas.addEventListener('mouseup', onMouseUp);
        canvas.addEventListener('keydown', onKeyDown);
        canvas.addEventListener('keyup', onKeyUp);
        canvas.addEventListener('touchstart', onTouchStart, { passive: false });
        canvas.addEventListener('touchmove', onTouchMove, { passive: false });
        canvas.addEventListener('touchend', onTouchEnd, { passive: false });
        canvas.addEventListener('touchcancel', onTouchEnd, { passive: false });
        if (typeof window !== 'undefined') {
            window.addEventListener('blur', onBlur);
            window.addEventListener('keyup', onWindowKeyUp);
        }
        this._cleanupListeners.push(function () {
            _this._isFocused = false;
            if (typeof window !== 'undefined') {
                window.removeEventListener('blur', onBlur);
                window.removeEventListener('keyup', onWindowKeyUp);
            }
            canvas.removeEventListener('click', onClick);
            canvas.removeEventListener('contextmenu', onContextMenu);
            canvas.removeEventListener('dblclick', onDoubleClick);
            canvas.removeEventListener('focus', onFocus);
            canvas.removeEventListener('blur', onBlur);
            canvas.removeEventListener('mousemove', onMouseMove);
            canvas.removeEventListener('mousedown', onMouseDown);
            canvas.removeEventListener('mouseup', onMouseUp);
            canvas.removeEventListener('keydown', onKeyDown);
            canvas.removeEventListener('keyup', onKeyUp);
            canvas.removeEventListener('touchstart', onTouchStart);
            canvas.removeEventListener('touchmove', onTouchMove);
            canvas.removeEventListener('touchend', onTouchEnd);
            canvas.removeEventListener('touchcancel', onTouchEnd);
        });
    };
    Game.prototype.drawFocusIndicator = function () {
        var _a, _b;
        var canvas = this._viewport.Canvas;
        if (!canvas)
            return;
        var ctx = null;
        try {
            ctx = this._viewport.Canvas2DContext;
        }
        catch (_c) {
            ctx = canvas.getContext('2d');
        }
        if (!ctx || typeof ctx.save !== 'function')
            return;
        var width = (_a = this._viewport.Config.width) !== null && _a !== void 0 ? _a : 360;
        var height = (_b = this._viewport.Config.height) !== null && _b !== void 0 ? _b : 270;
        var label = this._isFocused ? '● FOCUSED' : '○ CLICK CANVAS TO FOCUS';
        var badgeW = this._isFocused ? 84 : 176;
        var badgeH = 20;
        var badgeX = width - badgeW - 8;
        var badgeY = 8;
        ctx.save();
        ctx.lineWidth = 2;
        ctx.strokeStyle = this._isFocused ? 'rgba(52, 211, 153, 0.55)' : 'rgba(251, 191, 36, 0.75)';
        ctx.strokeRect(1, 1, width - 2, height - 2);
        ctx.fillStyle = this._isFocused ? 'rgba(6, 78, 59, 0.8)' : 'rgba(120, 53, 15, 0.85)';
        ctx.fillRect(badgeX, badgeY, badgeW, badgeH);
        ctx.strokeStyle = this._isFocused ? '#34d399' : '#fbbf24';
        ctx.lineWidth = 1;
        ctx.strokeRect(badgeX, badgeY, badgeW, badgeH);
        ctx.fillStyle = this._isFocused ? '#6ee7b7' : '#fde68a';
        ctx.font = 'bold 10px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, badgeX + badgeW / 2, badgeY + badgeH / 2 + 0.5);
        ctx.restore();
    };
    Game.prototype.stopLoop = function () {
        this._loopGeneration += 1;
        if (this._rafId !== null && typeof cancelAnimationFrame === 'function') {
            cancelAnimationFrame(this._rafId);
        }
        this._rafId = null;
        if (this._timeoutId !== null) {
            clearTimeout(this._timeoutId);
            this._timeoutId = null;
        }
    };
    Game.prototype.startGameLoop = function () {
        var _this = this;
        var generation = ++this._loopGeneration;
        var previousTimestamp = typeof performance !== 'undefined' ? performance.now() : Date.now();
        var tick = function (now) {
            if (!_this._isRunning || generation !== _this._loopGeneration) {
                return;
            }
            _this._rafId = null;
            _this._timeoutId = null;
            var deltaSeconds = _this._resetFrameTime ? 0 : (now - previousTimestamp) / 1000;
            _this._resetFrameTime = false;
            previousTimestamp = now;
            _this.step(deltaSeconds);
            if (!_this._isRunning || generation !== _this._loopGeneration) {
                return;
            }
            if (typeof requestAnimationFrame === 'function') {
                _this._rafId = requestAnimationFrame(tick);
            }
            else {
                _this._timeoutId = setTimeout(function () { return tick(Date.now()); }, 16);
            }
        };
        if (typeof requestAnimationFrame === 'function') {
            this._rafId = requestAnimationFrame(tick);
        }
        else {
            this._timeoutId = setTimeout(function () { return tick(Date.now()); }, 16);
        }
    };
    Game.prototype.isStepInterrupted = function (generation) {
        return this.optionsOpen || this.IsLoading || this._isPaused || !this._isRunning || generation !== this._loopGeneration;
    };
    /** Optional hook invoked when the canvas is clicked. */
    Game.prototype.onMouseClick = function (e) { };
    /** Optional hook invoked when a mouse button is pressed on the canvas. */
    Game.prototype.onMouseDown = function (e) { };
    /** Optional hook invoked when a mouse button is released on the canvas. */
    Game.prototype.onMouseUp = function (e) { };
    /** Optional hook invoked when a key is pressed while the canvas has focus. */
    Game.prototype.onKeyDown = function (e) { };
    /** Optional hook invoked when a key is released while the canvas has focus. */
    Game.prototype.onKeyUp = function (e) { };
    return Game;
}());

var DEFAULT_CONFIG = {
    name: 'Unnamed Element',
    sprite: '',
    spriteScale: 1,
    pos: { x: 0, y: 0 },
    size: { width: 10, height: 10, scale: 1 },
    zIndex: 0,
    rotation: 0,
    flipX: false,
    flipY: false,
    alpha: 1,
};
/**
 * Creates a fresh, deep-copied `GameElementConfig` with default `pos`, `size`, and `zIndex`.
 * @param overrides - Partial configuration fields to merge.
 */
function generateConfig(overrides) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k;
    if (overrides === void 0) { overrides = {}; }
    return __assign(__assign(__assign({}, DEFAULT_CONFIG), overrides), { pos: {
            x: (_b = (_a = overrides.pos) === null || _a === void 0 ? void 0 : _a.x) !== null && _b !== void 0 ? _b : DEFAULT_CONFIG.pos.x,
            y: (_d = (_c = overrides.pos) === null || _c === void 0 ? void 0 : _c.y) !== null && _d !== void 0 ? _d : DEFAULT_CONFIG.pos.y,
        }, size: {
            width: (_f = (_e = overrides.size) === null || _e === void 0 ? void 0 : _e.width) !== null && _f !== void 0 ? _f : DEFAULT_CONFIG.size.width,
            height: (_h = (_g = overrides.size) === null || _g === void 0 ? void 0 : _g.height) !== null && _h !== void 0 ? _h : DEFAULT_CONFIG.size.height,
            scale: (_k = (_j = overrides.size) === null || _j === void 0 ? void 0 : _j.scale) !== null && _k !== void 0 ? _k : DEFAULT_CONFIG.size.scale,
        } });
}
/** Base class for all updatable and drawable game entities. */
var GameElement = /** @class */ (function () {
    /**
     * Creates a `GameElement` with isolated `pos`, `size`, `collisions`, and `state`.
     * @param logger - Game logger instance.
     * @param config - Element configuration (name, sprite, position, size, collisions, zIndex).
     * @param state - Initial per-element mutable state dictionary.
     */
    function GameElement(logger, config, state) {
        if (config === void 0) { config = generateConfig(); }
        if (state === void 0) { state = {}; }
        var _a;
        this._worldPosResolver = null;
        this._flashColor = '#ffffff';
        this._flashRemaining = 0;
        this._logger = logger;
        this._config = generateConfig(config);
        this._config.collisions = (_a = config.collisions) !== null && _a !== void 0 ? _a : new CollisionSets();
        this.state = __assign({}, state);
        this._logger.debug("GameElement '".concat(this.Config.name, "' initialized."));
    }
    Object.defineProperty(GameElement.prototype, "Config", {
        /** Element configuration including position, size, sprite, collisions, and hierarchy metadata. */
        get: function () { return this._config; },
        enumerable: false,
        configurable: true
    });
    /** Sets or clears the owning manager's world-position resolver (used internally by `GameElementManager`). */
    GameElement.prototype.setWorldPositionResolver = function (resolver) {
        this._worldPosResolver = resolver;
    };
    /** Returns the element's resolved world `(x, y)` position, composing any `parent` offsets when managed. */
    GameElement.prototype.getWorldPosition = function () {
        var _a, _b, _c, _d;
        if (this._config.parent && this._worldPosResolver) {
            return this._worldPosResolver(this);
        }
        return {
            x: (_b = (_a = this._config.pos) === null || _a === void 0 ? void 0 : _a.x) !== null && _b !== void 0 ? _b : 0,
            y: (_d = (_c = this._config.pos) === null || _c === void 0 ? void 0 : _c.y) !== null && _d !== void 0 ? _d : 0,
        };
    };
    Object.defineProperty(GameElement.prototype, "State", {
        /** Mutable per-element state dictionary. */
        get: function () { return this.state; },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(GameElement.prototype, "IsFlashing", {
        /** `true` while a hit-flash effect triggered by `flash()` is active. */
        get: function () { return this._flashRemaining > 0; },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(GameElement.prototype, "FlashColor", {
        /** Active hit-flash tint color (default `'#ffffff'`). */
        get: function () { return this._flashColor; },
        enumerable: false,
        configurable: true
    });
    /** Triggers a brief visual hit-flash timer (useful for fighting, shooter, and action feedback). */
    GameElement.prototype.flash = function (color, durationSeconds) {
        if (color === void 0) { color = '#ffffff'; }
        if (durationSeconds === void 0) { durationSeconds = 0.1; }
        this._flashColor = color;
        this._flashRemaining = Math.max(0, durationSeconds);
    };
    /** Advances the active hit-flash timer by `timeDelta` seconds. */
    GameElement.prototype.updateFlash = function (timeDelta) {
        if (this._flashRemaining > 0) {
            this._flashRemaining = Math.max(0, this._flashRemaining - timeDelta);
        }
    };
    return GameElement;
}());

/** Deterministic frame-based sprite animation state machine. */
var AnimationPlayer = /** @class */ (function () {
    function AnimationPlayer() {
        this._clips = Object.create(null);
        this._currentClipId = null;
        this._frameIndex = 0;
        this._elapsed = 0;
        this._isPlaying = false;
        this._direction = 'default';
    }
    /**
     * Registers an `AnimationClip`.
     * @param clip - Clip definition with non-empty `frames` and `fps > 0`.
     * @throws Error if `frames` is empty, `fps <= 0`, or `clip.id` is already registered.
     */
    AnimationPlayer.prototype.addClip = function (clip) {
        var _a, _b, _c;
        if (this._clips[clip.id]) {
            throw new Error("Animation clip '".concat(clip.id, "' is already registered."));
        }
        if (!clip.frames.length || clip.directions && Object.values(clip.directions).some(function (frames) { return !frames.length; })) {
            throw new Error("Animation clip '".concat(clip.id, "' must contain at least one frame."));
        }
        if (!Number.isFinite(clip.fps) || clip.fps <= 0) {
            throw new Error("Animation clip '".concat(clip.id, "' fps must be greater than 0."));
        }
        for (var _i = 0, _d = Object.entries((_a = clip.directions) !== null && _a !== void 0 ? _a : {}); _i < _d.length; _i++) {
            var _e = _d[_i], direction = _e[0], frames_1 = _e[1];
            if (!/^[a-z][a-z0-9-]*$/.test(direction) || direction === 'default' || !Array.isArray(frames_1) || !frames_1.length)
                throw new Error("Animation clip '".concat(clip.id, "' has invalid direction '").concat(direction, "'."));
        }
        var lengths = __spreadArray([clip.frames.length], Object.values((_b = clip.directions) !== null && _b !== void 0 ? _b : {}).map(function (frames) { return frames.length; }), true);
        var eventIds = new Set();
        var _loop_1 = function (event_1) {
            if (!/^[a-z][a-z0-9-]*$/.test(event_1.id) || eventIds.has(event_1.id) || !Number.isInteger(event_1.startFrame) || !Number.isInteger(event_1.endFrame) || event_1.startFrame < 0 || event_1.endFrame < event_1.startFrame || lengths.some(function (length) { return event_1.endFrame >= length; }))
                throw new Error("Animation clip '".concat(clip.id, "' has invalid event window '").concat(event_1.id, "'."));
            eventIds.add(event_1.id);
        };
        for (var _f = 0, _g = (_c = clip.events) !== null && _c !== void 0 ? _c : []; _f < _g.length; _f++) {
            var event_1 = _g[_f];
            _loop_1(event_1);
        }
        this._clips[clip.id] = __assign({ loop: true }, clip);
    };
    /**
     * Starts playing a registered clip.
     * @param id - Clip identifier.
     * @param restart - If true, resets to frame `0` even if `id` is already active.
     * @throws Error if `id` is not registered.
     */
    AnimationPlayer.prototype.play = function (id, restart, direction) {
        var _a;
        if (restart === void 0) { restart = false; }
        if (direction === void 0) { direction = 'default'; }
        if (!this._clips[id]) {
            throw new Error("Animation clip '".concat(id, "' does not exist."));
        }
        if (direction !== 'default' && !((_a = this._clips[id].directions) === null || _a === void 0 ? void 0 : _a[direction]))
            throw new Error("Animation clip '".concat(id, "' has no direction '").concat(direction, "'."));
        if (this._currentClipId !== id || restart || this._direction !== direction) {
            this._currentClipId = id;
            this._direction = direction;
            this._frameIndex = 0;
            this._elapsed = 0;
            this._isPlaying = true;
            this.emitFrameEvents();
        }
        this._isPlaying = true;
    };
    /** Switches the active clip to a named direction and restarts at its first frame. */
    AnimationPlayer.prototype.setDirection = function (direction) {
        if (!this._currentClipId)
            throw new Error('Play a clip before selecting a direction.');
        this.play(this._currentClipId, true, direction);
    };
    /** Pauses playback while preserving the current clip and frame index. */
    AnimationPlayer.prototype.stop = function () {
        this._isPlaying = false;
    };
    Object.defineProperty(AnimationPlayer.prototype, "CurrentClipId", {
        /** Currently active clip ID, or `null` if none has been played. */
        get: function () {
            return this._currentClipId;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(AnimationPlayer.prototype, "FrameIndex", {
        /** Zero-based index of the active frame within the current clip. */
        get: function () {
            return this._frameIndex;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(AnimationPlayer.prototype, "CurrentDirection", {
        get: function () { return this._direction; },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(AnimationPlayer.prototype, "ActiveEvents", {
        /** Event windows containing the current frame, even when playback is paused. */
        get: function () {
            var _this = this;
            var _a;
            if (!this._currentClipId)
                return [];
            return ((_a = this._clips[this._currentClipId].events) !== null && _a !== void 0 ? _a : []).filter(function (event) { return _this._frameIndex >= event.startFrame && _this._frameIndex <= event.endFrame; });
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(AnimationPlayer.prototype, "CurrentFrame", {
        /** Sprite ID of the active frame, or `null` if no clip is active. */
        get: function () {
            var _a;
            if (!this._currentClipId) {
                return null;
            }
            return (_a = this.activeFrames(this._clips[this._currentClipId])[this._frameIndex]) !== null && _a !== void 0 ? _a : null;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(AnimationPlayer.prototype, "IsPlaying", {
        /** True while the player is actively advancing frames. */
        get: function () {
            return this._isPlaying;
        },
        enumerable: false,
        configurable: true
    });
    /**
     * Advances animation timing by `timeDelta` seconds.
     * @param timeDelta - Simulation step duration in seconds.
     */
    AnimationPlayer.prototype.update = function (timeDelta) {
        var _a;
        if (!this._isPlaying || !this._currentClipId || timeDelta <= 0) {
            return;
        }
        var clip = this._clips[this._currentClipId];
        var frames = this.activeFrames(clip);
        var frameDuration = 1 / clip.fps;
        this._elapsed += timeDelta;
        while (this._elapsed >= frameDuration) {
            this._elapsed -= frameDuration;
            if (this._frameIndex + 1 < frames.length) {
                this._frameIndex += 1;
                this.emitFrameEvents();
            }
            else if (clip.loop !== false) {
                this._frameIndex = 0;
                this.emitFrameEvents();
            }
            else {
                this._isPlaying = false;
                this._elapsed = 0;
                (_a = this.onComplete) === null || _a === void 0 ? void 0 : _a.call(this, clip.id);
                break;
            }
        }
    };
    AnimationPlayer.prototype.activeFrames = function (clip) { return this._direction === 'default' ? clip.frames : clip.directions[this._direction]; };
    AnimationPlayer.prototype.emitFrameEvents = function () {
        var _a, _b;
        if (!this._currentClipId)
            return;
        var clip = this._clips[this._currentClipId];
        for (var _i = 0, _c = (_a = clip.events) !== null && _a !== void 0 ? _a : []; _i < _c.length; _i++) {
            var event_2 = _c[_i];
            if (event_2.startFrame === this._frameIndex)
                (_b = this.onEvent) === null || _b === void 0 ? void 0 : _b.call(this, clip.id, event_2, this._direction);
        }
    };
    return AnimationPlayer;
}());
/** Multi-property keyframe and event timeline for cutscenes and coordinated animations. */
var AnimationTimeline = /** @class */ (function () {
    function AnimationTimeline(duration, loop) {
        if (loop === void 0) { loop = false; }
        this._tracks = [];
        this._cues = [];
        this._firedCues = new Set();
        this._elapsed = 0;
        this._isPlaying = false;
        this._duration = Math.max(0.0001, duration);
        this._loop = loop;
    }
    Object.defineProperty(AnimationTimeline.prototype, "Elapsed", {
        get: function () {
            return this._elapsed;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(AnimationTimeline.prototype, "IsPlaying", {
        get: function () {
            return this._isPlaying;
        },
        enumerable: false,
        configurable: true
    });
    AnimationTimeline.prototype.addTrack = function (track) {
        var sorted = __spreadArray([], track.keyframes, true).sort(function (a, b) { return a.time - b.time; });
        this._tracks.push(__assign(__assign({}, track), { keyframes: sorted }));
    };
    AnimationTimeline.prototype.addCue = function (time, callback) {
        this._cues.push({ time: time, callback: callback });
    };
    AnimationTimeline.prototype.play = function (restart) {
        if (restart === void 0) { restart = true; }
        if (restart) {
            this._elapsed = 0;
            this._firedCues.clear();
        }
        this._isPlaying = true;
    };
    AnimationTimeline.prototype.stop = function () {
        this._isPlaying = false;
    };
    AnimationTimeline.prototype.update = function (dt) {
        var _a;
        if (!this._isPlaying || dt <= 0)
            return;
        var prev = this._elapsed;
        this._elapsed = Math.min(this._duration, this._elapsed + dt);
        for (var i = 0; i < this._tracks.length; i += 1) {
            var tr = this._tracks[i];
            if (tr.keyframes.length === 0)
                continue;
            tr.target[tr.property] = this.sampleTrack(tr.keyframes, this._elapsed);
        }
        for (var i = 0; i < this._cues.length; i += 1) {
            var cue = this._cues[i];
            if (!this._firedCues.has(i) && cue.time >= prev && cue.time <= this._elapsed) {
                this._firedCues.add(i);
                cue.callback();
            }
        }
        if (this._elapsed >= this._duration) {
            if (this._loop) {
                this._elapsed = 0;
                this._firedCues.clear();
            }
            else {
                this._isPlaying = false;
                (_a = this.onComplete) === null || _a === void 0 ? void 0 : _a.call(this);
            }
        }
    };
    AnimationTimeline.prototype.sampleTrack = function (kfs, t) {
        if (t <= kfs[0].time)
            return kfs[0].value;
        var last = kfs[kfs.length - 1];
        if (t >= last.time)
            return last.value;
        for (var i = 0; i < kfs.length - 1; i += 1) {
            var a = kfs[i];
            var b = kfs[i + 1];
            if (t >= a.time && t <= b.time) {
                var span = Math.max(1e-6, b.time - a.time);
                var u = (t - a.time) / span;
                return a.value + (b.value - a.value) * u;
            }
        }
        return last.value;
    };
    return AnimationTimeline;
}());

/** Converts an authored region using the same pivot, flip and scale as managed sprite drawing. */
function frameRegionToWorld(element, sheet, frame, region) {
    var _a;
    if (((_a = element.Config.rotation) !== null && _a !== void 0 ? _a : 0) !== 0)
        throw new Error("Frame regions do not support rotation on '".concat(element.Config.name, "'."));
    return frameRegionToWorldAt(element.getWorldPosition(), sheet, frame, region, {
        flipX: element.Config.flipX, flipY: element.Config.flipY, spriteScale: element.Config.spriteScale,
    });
}
/** Pure world transform for simulations that keep their own actor state. */
function frameRegionToWorldAt(origin, sheet, frame, region, options) {
    var _a;
    if (options === void 0) { options = {}; }
    var instanceScale = (_a = options.spriteScale) !== null && _a !== void 0 ? _a : 1;
    if (!Number.isFinite(sheet.renderScale) || sheet.renderScale <= 0 || !Number.isFinite(instanceScale) || instanceScale <= 0)
        throw new Error("Invalid sprite scale for frame '".concat(sheet.id, "/").concat(frame.id, "'."));
    var scale = sheet.renderScale * instanceScale;
    return __assign(__assign({}, region), { frameId: "".concat(sheet.id, "/").concat(frame.id), x: origin.x + (options.flipX ? frame.pivot.x - region.x - region.width : region.x - frame.pivot.x) * scale, y: origin.y + (options.flipY ? frame.pivot.y - region.y - region.height : region.y - frame.pivot.y) * scale, width: region.width * scale, height: region.height * scale });
}
/** Role-filtered, inclusive-edge AABB contact with caller-owned layer/mask policy. */
function frameRegionsOverlap(left, right, leftRole, rightRole, leftLayer, leftMask, rightLayer, rightMask) {
    var _a, _b, _c, _d;
    if (leftLayer === void 0) { leftLayer = 1; }
    if (leftMask === void 0) { leftMask = 0xffffffff; }
    if (rightLayer === void 0) { rightLayer = 1; }
    if (rightMask === void 0) { rightMask = 0xffffffff; }
    for (var _i = 0, left_1 = left; _i < left_1.length; _i++) {
        var a = left_1[_i];
        if (a.role !== leftRole || a.enabled === false)
            continue;
        for (var _e = 0, right_1 = right; _e < right_1.length; _e++) {
            var b = right_1[_e];
            if (b.role !== rightRole || b.enabled === false)
                continue;
            if ((((_a = a.layer) !== null && _a !== void 0 ? _a : leftLayer) & ((_b = b.mask) !== null && _b !== void 0 ? _b : rightMask)) === 0 || (((_c = b.layer) !== null && _c !== void 0 ? _c : rightLayer) & ((_d = a.mask) !== null && _d !== void 0 ? _d : leftMask)) === 0)
                continue;
            if (a.x <= b.x + b.width && a.x + a.width >= b.x && a.y <= b.y + b.height && a.y + a.height >= b.y)
                return true;
        }
    }
    return false;
}
/** Advances sprite and authored regions together when called from a fixed-step object update. */
var FrameAnimationController = /** @class */ (function () {
    function FrameAnimationController(element, Sheet, clips) {
        var _this = this;
        var _a;
        this.element = element;
        this.Sheet = Sheet;
        this.Player = new AnimationPlayer();
        this.owner = Symbol('frame-body');
        this.frames = new Map();
        this.currentFrame = null;
        this.disposed = false;
        this.initialSprite = element.Config.sprite;
        for (var _i = 0, _b = Sheet.frames; _i < _b.length; _i++) {
            var frame = _b[_i];
            this.frames.set("".concat(Sheet.id, "/").concat(frame.id), frame);
        }
        for (var _c = 0, clips_1 = clips; _c < clips_1.length; _c++) {
            var clip = clips_1[_c];
            if (__spreadArray([clip.frames], Object.values((_a = clip.directions) !== null && _a !== void 0 ? _a : {}), true).some(function (sequence) { return sequence.some(function (id) { return !_this.frames.has(id); }); }))
                throw new Error("Animation clip '".concat(clip.id, "' references a frame outside sheet '").concat(Sheet.id, "'."));
            this.Player.addClip(clip);
        }
    }
    /** Selects a clip and its first frame immediately. */
    FrameAnimationController.prototype.play = function (id, restart, direction) {
        if (restart === void 0) { restart = false; }
        if (direction === void 0) { direction = 'default'; }
        this.ensureActive();
        this.Player.play(id, restart, direction);
        this.syncFrame();
    };
    /** Advances by fixed-step seconds; call before movement and overlap queries. */
    FrameAnimationController.prototype.update = function (dtSeconds) {
        this.ensureActive();
        this.Player.update(dtSeconds);
        this.syncFrame();
    };
    Object.defineProperty(FrameAnimationController.prototype, "CurrentFrameId", {
        get: function () { return this.Player.CurrentFrame; },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(FrameAnimationController.prototype, "FrameIndex", {
        get: function () { return this.Player.FrameIndex; },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(FrameAnimationController.prototype, "CurrentDirection", {
        get: function () { return this.Player.CurrentDirection; },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(FrameAnimationController.prototype, "ActiveEventIds", {
        get: function () { return this.Player.ActiveEvents.map(function (event) { return event.id; }); },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(FrameAnimationController.prototype, "onEvent", {
        /** Game-owned cue hook; called by the fixed-step player when a window begins. */
        set: function (callback) { this.Player.onEvent = callback; },
        enumerable: false,
        configurable: true
    });
    /** Selects a directional frame list and immediately updates the sprite and body regions. */
    FrameAnimationController.prototype.setDirection = function (direction) {
        this.ensureActive();
        this.Player.setDirection(direction);
        this.syncFrame();
    };
    Object.defineProperty(FrameAnimationController.prototype, "WorldRegions", {
        /** Current authored regions in world pixels; body and role regions remain distinct. */
        get: function () {
            var _this = this;
            this.ensureActive();
            if (!this.currentFrame)
                return [];
            return this.currentFrame.regions.filter(function (region) { return region.enabled !== false; })
                .map(function (region) { return frameRegionToWorld(_this.element, _this.Sheet, _this.currentFrame, region); });
        },
        enumerable: false,
        configurable: true
    });
    /** Removes only this controller's body boxes and stops its animation. */
    FrameAnimationController.prototype.dispose = function () {
        var _a;
        if (this.disposed)
            return;
        (_a = this.element.Config.collisions) === null || _a === void 0 ? void 0 : _a.replaceOwnedBoxes(this.owner, []);
        if (this.element.Config.sprite === this.Player.CurrentFrame)
            this.element.Config.sprite = this.initialSprite;
        this.Player.stop();
        this.currentFrame = null;
        this.disposed = true;
    };
    FrameAnimationController.prototype.ensureActive = function () {
        if (this.disposed)
            throw new Error('FrameAnimationController is disposed.');
    };
    FrameAnimationController.prototype.syncFrame = function () {
        var _this = this;
        var _a;
        var id = this.Player.CurrentFrame;
        if (!id)
            return;
        var frame = this.frames.get(id);
        if (!frame)
            throw new Error("Unknown managed sprite frame '".concat(id, "'."));
        var body = frame.regions.filter(function (region) { return region.role === 'body' && region.enabled !== false; })
            .map(function (region) {
            var world = frameRegionToWorld(_this.element, _this.Sheet, frame, region);
            var origin = _this.element.getWorldPosition();
            return new CollisionBox(_this.element, {
                xOffset: world.x - origin.x, yOffset: world.y - origin.y,
                width: world.width, height: world.height, color: '#22c55e',
            });
        });
        (_a = this.element.Config.collisions) === null || _a === void 0 ? void 0 : _a.replaceOwnedBoxes(this.owner, body);
        this.element.Config.sprite = id;
        this.currentFrame = frame;
    };
    return FrameAnimationController;
}());

/**
 * Genre-agnostic finite state machine for fighters, sports AI, shooter enemies,
 * platformer controllers, and UI/game flows.
 */
var StateMachine = /** @class */ (function () {
    function StateMachine(context, initialStates) {
        /** Emitted whenever the active state changes. */
        this.onTransition = new Signal();
        this._states = new Map();
        this._current = null;
        this._elapsed = 0;
        this._context = context;
        if (initialStates) {
            for (var _i = 0, _a = Object.keys(initialStates); _i < _a.length; _i++) {
                var key = _a[_i];
                var def = initialStates[key];
                if (def)
                    this._states.set(key, def);
            }
        }
    }
    Object.defineProperty(StateMachine.prototype, "Current", {
        /** Currently active state ID, or `null` if not started. */
        get: function () {
            return this._current;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(StateMachine.prototype, "StateElapsed", {
        /** Seconds elapsed since entering the current state. */
        get: function () {
            return this._elapsed;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(StateMachine.prototype, "Context", {
        /** Mutable context passed to all state hooks. */
        get: function () {
            return this._context;
        },
        enumerable: false,
        configurable: true
    });
    /** Registers or replaces a state definition. */
    StateMachine.prototype.addState = function (name, definition) {
        this._states.set(name, definition);
        return this;
    };
    /**
     * Transitions to `nextState` if registered and allowed by `canEnter`.
     * Returns `true` if the transition occurred, `false` if blocked or already in `nextState`.
     */
    StateMachine.prototype.setState = function (nextState, force) {
        var _a, _b, _c;
        if (force === void 0) { force = false; }
        var nextDef = this._states.get(nextState);
        if (!nextDef) {
            throw new Error("State '".concat(nextState, "' is not registered in StateMachine."));
        }
        if (!force && this._current === nextState) {
            return false;
        }
        if (!force && nextDef.canEnter && !nextDef.canEnter(this._current, this._context)) {
            return false;
        }
        var prev = this._current;
        if (prev !== null) {
            (_b = (_a = this._states.get(prev)) === null || _a === void 0 ? void 0 : _a.onExit) === null || _b === void 0 ? void 0 : _b.call(_a, nextState, this._context);
        }
        this._current = nextState;
        this._elapsed = 0;
        (_c = nextDef.onEnter) === null || _c === void 0 ? void 0 : _c.call(nextDef, prev, this._context);
        this.onTransition.emit({ from: prev, to: nextState });
        return true;
    };
    /** Advances elapsed time and calls `onUpdate` on the active state. */
    StateMachine.prototype.update = function (timeDelta) {
        var _a, _b;
        if (this._current === null)
            return;
        this._elapsed += timeDelta;
        (_b = (_a = this._states.get(this._current)) === null || _a === void 0 ? void 0 : _a.onUpdate) === null || _b === void 0 ? void 0 : _b.call(_a, timeDelta, this._context, this._elapsed);
    };
    return StateMachine;
}());
/**
 * Generic zero-GC object pool for projectiles, hitboxes, coins, balls, and floating text.
 */
var ObjectPool = /** @class */ (function () {
    function ObjectPool(options) {
        var _a, _b;
        this._free = [];
        this._active = new Set();
        this._create = options.create;
        this._reset = options.reset;
        this._maxSize = (_a = options.maxSize) !== null && _a !== void 0 ? _a : Infinity;
        var prewarm = Math.min((_b = options.initialSize) !== null && _b !== void 0 ? _b : 0, this._maxSize);
        for (var i = 0; i < prewarm; i += 1) {
            this._free.push(this._create());
        }
    }
    Object.defineProperty(ObjectPool.prototype, "ActiveCount", {
        /** Number of currently checked-out instances. */
        get: function () {
            return this._active.size;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(ObjectPool.prototype, "AvailableCount", {
        /** Number of idle instances ready in the free list. */
        get: function () {
            return this._free.length;
        },
        enumerable: false,
        configurable: true
    });
    /** Checks out an instance from the pool, or returns `null` if `maxSize` is reached. */
    ObjectPool.prototype.acquire = function () {
        var _a;
        var item;
        if (this._free.length > 0) {
            item = this._free.pop();
        }
        else if (this._active.size + this._free.length < this._maxSize) {
            item = this._create();
        }
        else {
            return null;
        }
        (_a = this._reset) === null || _a === void 0 ? void 0 : _a.call(this, item);
        this._active.add(item);
        return item;
    };
    /** Returns an active instance to the free list. */
    ObjectPool.prototype.release = function (item) {
        var _a;
        if (!this._active.delete(item))
            return false;
        (_a = this._reset) === null || _a === void 0 ? void 0 : _a.call(this, item);
        this._free.push(item);
        return true;
    };
    /** Releases all currently active instances back into the free list. */
    ObjectPool.prototype.releaseAll = function () {
        for (var _i = 0, _a = Array.from(this._active); _i < _a.length; _i++) {
            var item = _a[_i];
            this.release(item);
        }
    };
    /** Iterates over currently active pooled instances. */
    ObjectPool.prototype.forEachActive = function (fn) {
        this._active.forEach(function (item) { return fn(item); });
    };
    return ObjectPool;
}());
/**
 * Genre-agnostic, serializable key-value state store with reactive key watchers.
 * Ideal for match scores, round timers, combo counters, ammo, or story flags.
 */
var Blackboard = /** @class */ (function () {
    function Blackboard(initialData) {
        /** Emitted whenever any key changes via `set()`, `increment()`, or `delete()`. */
        this.onChange = new Signal();
        this._data = new Map();
        this._watchers = new Map();
        if (initialData) {
            this.fromJSON(initialData);
        }
    }
    Blackboard.prototype.get = function (key, fallback) {
        if (!this._data.has(key))
            return fallback;
        return this._data.get(key);
    };
    Blackboard.prototype.has = function (key) {
        return this._data.has(key);
    };
    Blackboard.prototype.set = function (key, value) {
        var previous = this._data.get(key);
        this._data.set(key, value);
        if (!Object.is(previous, value)) {
            this.notify(key, value, previous);
        }
        return value;
    };
    /** Adds `delta` (default `1`) to a numeric key (initializing from `0` if unset). */
    Blackboard.prototype.increment = function (key, delta) {
        if (delta === void 0) { delta = 1; }
        var current = this.get(key, 0);
        var next = (typeof current === 'number' ? current : 0) + delta;
        return this.set(key, next);
    };
    Blackboard.prototype.delete = function (key) {
        if (!this._data.has(key))
            return false;
        var previous = this._data.get(key);
        this._data.delete(key);
        this.notify(key, undefined, previous);
        return true;
    };
    /** Subscribes to changes on a single `key` and returns an unsubscribe callback. */
    Blackboard.prototype.watch = function (key, listener) {
        var set = this._watchers.get(key);
        if (!set) {
            set = new Set();
            this._watchers.set(key, set);
        }
        set.add(listener);
        return function () {
            set === null || set === void 0 ? void 0 : set.delete(listener);
        };
    };
    /** Serializes all entries to a plain JSON object (compatible with `SaveManager`). */
    Blackboard.prototype.toJSON = function () {
        var out = {};
        this._data.forEach(function (v, k) {
            out[k] = v;
        });
        return out;
    };
    /** Replaces all entries from a plain JSON object. */
    Blackboard.prototype.fromJSON = function (data) {
        this._data.clear();
        for (var _i = 0, _a = Object.entries(data); _i < _a.length; _i++) {
            var _b = _a[_i], k = _b[0], v = _b[1];
            this._data.set(k, v);
        }
    };
    Blackboard.prototype.notify = function (key, value, previous) {
        this.onChange.emit({ key: key, value: value, previous: previous });
        var set = this._watchers.get(key);
        if (set) {
            set.forEach(function (fn) { return fn(value, previous); });
        }
    };
    return Blackboard;
}());

/**
 * 2D ambient darkness and point-light renderer compatible with `GameViewport` and `Camera2D`.
 */
var Lighting2D = /** @class */ (function () {
    function Lighting2D(config) {
        if (config === void 0) { config = {}; }
        var _a, _b;
        this._lights = new Map();
        this._lightmap = null;
        this.ambientColor = (_a = config.ambientColor) !== null && _a !== void 0 ? _a : '#050814';
        this.ambientAlpha = Math.min(1, Math.max(0, (_b = config.ambientAlpha) !== null && _b !== void 0 ? _b : 0.7));
    }
    /** Registers or replaces a point light by `id`. */
    Lighting2D.prototype.addLight = function (light) {
        var entry = __assign({ color: '#ffaa44', intensity: 1, enabled: true }, light);
        this._lights.set(entry.id, entry);
        return entry;
    };
    /** Retrieves a registered light by `id`, or `undefined` if not present. */
    Lighting2D.prototype.getLight = function (id) {
        return this._lights.get(id);
    };
    /** Removes a light by `id`. */
    Lighting2D.prototype.removeLight = function (id) {
        return this._lights.delete(id);
    };
    /** Removes all registered lights. */
    Lighting2D.prototype.clear = function () {
        this._lights.clear();
    };
    Object.defineProperty(Lighting2D.prototype, "Lights", {
        /** Read-only list of registered lights. */
        get: function () {
            return Array.from(this._lights.values());
        },
        enumerable: false,
        configurable: true
    });
    /**
     * Renders ambient darkness and punches out visible point lights onto `viewport`.
     * Call after drawing world elements (and outside `beginCamera`/`endCamera` when passing `camera`).
     */
    Lighting2D.prototype.draw = function (viewport, camera) {
        var _a, _b, _c, _d;
        var width = (_a = viewport.Config.width) !== null && _a !== void 0 ? _a : 360;
        var height = (_b = viewport.Config.height) !== null && _b !== void 0 ? _b : 270;
        if (viewport.NativeSurface) {
            var lights = Array.from(this._lights.values())
                .filter(function (light) { return light.enabled !== false && light.radius > 0; })
                .map(function (light) {
                var _a, _b;
                var _c = camera ? camera.worldToScreen(light) : light, x = _c.x, y = _c.y;
                return { x: x, y: y, radius: light.radius * ((_a = camera === null || camera === void 0 ? void 0 : camera.zoom) !== null && _a !== void 0 ? _a : 1),
                    intensity: Math.min(1, Math.max(0, (_b = light.intensity) !== null && _b !== void 0 ? _b : 1)), color: light.color || '#000000' };
            });
            viewport.NativeSurface.lighting(this.ambientColor, this.ambientAlpha, lights);
            return;
        }
        var ctx = viewport.Canvas2DContext;
        if (typeof document !== 'undefined' && typeof document.createElement === 'function') {
            if (!this._lightmap) {
                this._lightmap = document.createElement('canvas');
            }
            if (this._lightmap.width !== width)
                this._lightmap.width = width;
            if (this._lightmap.height !== height)
                this._lightmap.height = height;
            var lctx = this._lightmap.getContext('2d');
            if (lctx) {
                lctx.clearRect(0, 0, width, height);
                lctx.globalCompositeOperation = 'source-over';
                lctx.globalAlpha = this.ambientAlpha;
                lctx.fillStyle = this.ambientColor;
                lctx.fillRect(0, 0, width, height);
                lctx.globalCompositeOperation = 'destination-out';
                lctx.globalAlpha = 1;
                var lights = Array.from(this._lights.values());
                for (var i = 0; i < lights.length; i += 1) {
                    var light = lights[i];
                    if (light.enabled === false || light.radius <= 0)
                        continue;
                    if (camera && !camera.isVisible({
                        x: light.x - light.radius,
                        y: light.y - light.radius,
                        width: light.radius * 2,
                        height: light.radius * 2,
                    })) {
                        continue;
                    }
                    var screen_1 = camera ? camera.worldToScreen({ x: light.x, y: light.y }) : { x: light.x, y: light.y };
                    var r = camera ? light.radius * camera.zoom : light.radius;
                    var intensity = Math.min(1, Math.max(0, (_c = light.intensity) !== null && _c !== void 0 ? _c : 1));
                    var grad = lctx.createRadialGradient(screen_1.x, screen_1.y, 0, screen_1.x, screen_1.y, r);
                    grad.addColorStop(0, "rgba(0,0,0,".concat(intensity, ")"));
                    grad.addColorStop(1, 'rgba(0,0,0,0)');
                    lctx.fillStyle = grad;
                    lctx.beginPath();
                    lctx.arc(screen_1.x, screen_1.y, r, 0, Math.PI * 2);
                    lctx.fill();
                }
                ctx.save();
                ctx.drawImage(this._lightmap, 0, 0, width, height);
                // Subtle colored additive glow
                viewport.setBlendMode('additive');
                for (var i = 0; i < lights.length; i += 1) {
                    var light = lights[i];
                    if (light.enabled === false || light.radius <= 0 || !light.color)
                        continue;
                    if (camera && !camera.isVisible({
                        x: light.x - light.radius,
                        y: light.y - light.radius,
                        width: light.radius * 2,
                        height: light.radius * 2,
                    })) {
                        continue;
                    }
                    var screen_2 = camera ? camera.worldToScreen({ x: light.x, y: light.y }) : { x: light.x, y: light.y };
                    var r = camera ? light.radius * camera.zoom : light.radius;
                    ctx.globalAlpha = 0.22 * ((_d = light.intensity) !== null && _d !== void 0 ? _d : 1);
                    ctx.fillStyle = light.color;
                    ctx.beginPath();
                    ctx.arc(screen_2.x, screen_2.y, r * 0.65, 0, Math.PI * 2);
                    ctx.fill();
                }
                viewport.setBlendMode('normal');
                ctx.restore();
                return;
            }
        }
        // Minimal headless fallback
        ctx.save();
        ctx.globalAlpha = this.ambientAlpha;
        ctx.fillStyle = this.ambientColor;
        ctx.fillRect(0, 0, width, height);
        ctx.restore();
    };
    /** Releases offscreen lightmap resources. */
    Lighting2D.prototype.dispose = function () {
        this._lightmap = null;
        this._lights.clear();
    };
    return Lighting2D;
}());

/**
 * Zero-dependency localization (i18n) manager supporting nested dotted keys,
 * `{variable}` interpolation, and fallback locales.
 */
var LocalizationManager = /** @class */ (function () {
    function LocalizationManager(defaultLocale, fallbackLocale) {
        if (defaultLocale === void 0) { defaultLocale = 'en'; }
        if (fallbackLocale === void 0) { fallbackLocale = 'en'; }
        this._locales = new Map();
        this._currentLocale = 'en';
        this._fallbackLocale = 'en';
        this._currentLocale = defaultLocale;
        this._fallbackLocale = fallbackLocale;
    }
    Object.defineProperty(LocalizationManager.prototype, "Locale", {
        /** Active locale code (e.g. `'en'`, `'ja'`, `'es'`). */
        get: function () {
            return this._currentLocale;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(LocalizationManager.prototype, "FallbackLocale", {
        /** Fallback locale used when a key is missing in the active locale. */
        get: function () {
            return this._fallbackLocale;
        },
        enumerable: false,
        configurable: true
    });
    /** Registers or merges translation entries for `locale`. */
    LocalizationManager.prototype.loadLocale = function (locale, messages) {
        var _a;
        var existing = (_a = this._locales.get(locale)) !== null && _a !== void 0 ? _a : {};
        this._locales.set(locale, __assign(__assign({}, existing), messages));
    };
    /** Switches the active locale. */
    LocalizationManager.prototype.setLocale = function (locale) {
        this._currentLocale = locale;
    };
    /** Sets the fallback locale. */
    LocalizationManager.prototype.setFallbackLocale = function (locale) {
        this._fallbackLocale = locale;
    };
    /** Returns `true` if `key` exists in either the active or fallback locale. */
    LocalizationManager.prototype.has = function (key) {
        return this.resolve(this._currentLocale, key) !== null || this.resolve(this._fallbackLocale, key) !== null;
    };
    /**
     * Translates `key` using the active locale (or fallback locale), interpolating `{param}` tokens.
     * Returns `key` unchanged if no translation is found.
     */
    LocalizationManager.prototype.t = function (key, params) {
        var _a, _b;
        if (params === void 0) { params = {}; }
        var template = (_b = (_a = this.resolve(this._currentLocale, key)) !== null && _a !== void 0 ? _a : this.resolve(this._fallbackLocale, key)) !== null && _b !== void 0 ? _b : key;
        return template.replace(/\{(\w+)\}/g, function (_match, name) {
            return params[name] !== undefined ? String(params[name]) : "{".concat(name, "}");
        });
    };
    LocalizationManager.prototype.resolve = function (locale, key) {
        var dict = this._locales.get(locale);
        if (!dict)
            return null;
        if (typeof dict[key] === 'string')
            return dict[key];
        var parts = key.split('.');
        var cursor = dict;
        for (var i = 0; i < parts.length; i += 1) {
            if (!cursor || typeof cursor === 'string')
                return null;
            cursor = cursor[parts[i]];
        }
        return typeof cursor === 'string' ? cursor : null;
    };
    return LocalizationManager;
}());

/**
 * Camera-driven multi-depth scrolling background layer for platformers, shooters,
 * sports arenas, and side-scrolling worlds.
 */
var ParallaxLayer = /** @class */ (function () {
    function ParallaxLayer(config) {
        if (config === void 0) { config = {}; }
        var _a, _b, _c, _d, _e, _f, _g, _h;
        this._driftX = 0;
        this._driftY = 0;
        this.scrollFactorX = (_a = config.scrollFactorX) !== null && _a !== void 0 ? _a : 0.5;
        this.scrollFactorY = (_b = config.scrollFactorY) !== null && _b !== void 0 ? _b : 0.5;
        this.autoScrollX = (_c = config.autoScrollX) !== null && _c !== void 0 ? _c : 0;
        this.autoScrollY = (_d = config.autoScrollY) !== null && _d !== void 0 ? _d : 0;
        this.tileWidth = (_e = config.tileWidth) !== null && _e !== void 0 ? _e : 256;
        this.tileHeight = (_f = config.tileHeight) !== null && _f !== void 0 ? _f : 256;
        this.repeatX = (_g = config.repeatX) !== null && _g !== void 0 ? _g : true;
        this.repeatY = (_h = config.repeatY) !== null && _h !== void 0 ? _h : false;
        this.sourceId = config.sourceId;
        this.onDrawTile = config.onDrawTile;
    }
    /** Advances automatic drift offsets (`autoScrollX` / `autoScrollY`). */
    ParallaxLayer.prototype.update = function (timeDelta) {
        this._driftX += this.autoScrollX * timeDelta;
        this._driftY += this.autoScrollY * timeDelta;
    };
    /** Computes the wrapped screen-space start offset `(x, y)` for the given `camera`. */
    ParallaxLayer.prototype.computeOffset = function (camera, tileW, tileH) {
        if (tileW === void 0) { tileW = this.tileWidth; }
        if (tileH === void 0) { tileH = this.tileHeight; }
        var camX = camera ? camera.x - camera.viewportWidth / 2 : 0;
        var camY = camera ? camera.y - camera.viewportHeight / 2 : 0;
        var rawX = -camX * this.scrollFactorX + this._driftX;
        var rawY = -camY * this.scrollFactorY + this._driftY;
        var mod = function (val, span) { return (span > 0 ? ((val % span) + span) % span - span : val); };
        return {
            x: this.repeatX ? mod(rawX, tileW) : rawX,
            y: this.repeatY ? mod(rawY, tileH) : rawY,
        };
    };
    /** Draws the parallax layer across `viewport`. */
    ParallaxLayer.prototype.draw = function (viewport, camera, sprites) {
        var _a, _b;
        var ctx = viewport.Canvas2DContext;
        if (!ctx)
            return;
        var img = this.sourceId && sprites ? sprites.getSource(this.sourceId) : null;
        var tileW = img ? img.naturalWidth || this.tileWidth : this.tileWidth;
        var tileH = img ? img.naturalHeight || this.tileHeight : this.tileHeight;
        if (tileW <= 0 || tileH <= 0)
            return;
        var _c = this.computeOffset(camera, tileW, tileH), startX = _c.x, startY = _c.y;
        var vpW = (_a = viewport.Config.width) !== null && _a !== void 0 ? _a : 360;
        var vpH = (_b = viewport.Config.height) !== null && _b !== void 0 ? _b : 360;
        var endX = this.repeatX ? vpW : startX + tileW;
        var endY = this.repeatY ? vpH : startY + tileH;
        for (var y = startY; y < endY; y += tileH) {
            for (var x = startX; x < endX; x += tileW) {
                if (img) {
                    ctx.drawImage(img, x, y, tileW, tileH);
                }
                else if (this.onDrawTile) {
                    this.onDrawTile(ctx, x, y, tileW, tileH);
                }
                if (!this.repeatX)
                    break;
            }
            if (!this.repeatY)
                break;
        }
    };
    return ParallaxLayer;
}());

/** Pooled 2D particle emitter for sparks, dust, and visual polish. */
var ParticleEmitter = /** @class */ (function () {
    function ParticleEmitter(config) {
        if (config === void 0) { config = {}; }
        var _this = this;
        var _a, _b, _c, _d, _e, _f, _g;
        this._config = {
            maxParticles: Math.max(1, (_a = config.maxParticles) !== null && _a !== void 0 ? _a : 100),
            lifetime: Math.max(0.01, (_b = config.lifetime) !== null && _b !== void 0 ? _b : 0.5),
            minSpeed: (_c = config.minSpeed) !== null && _c !== void 0 ? _c : 40,
            maxSpeed: (_d = config.maxSpeed) !== null && _d !== void 0 ? _d : 120,
            gravityY: (_e = config.gravityY) !== null && _e !== void 0 ? _e : 0,
            size: (_f = config.size) !== null && _f !== void 0 ? _f : 4,
            color: (_g = config.color) !== null && _g !== void 0 ? _g : '#fbbf24',
        };
        this._pool = Array.from({ length: this._config.maxParticles }, function () { return ({
            active: false,
            x: 0,
            y: 0,
            vx: 0,
            vy: 0,
            age: 0,
            lifetime: _this._config.lifetime,
        }); });
    }
    Object.defineProperty(ParticleEmitter.prototype, "ActiveCount", {
        /** Number of currently active particles. */
        get: function () {
            var count = 0;
            for (var i = 0; i < this._pool.length; i += 1) {
                if (this._pool[i].active)
                    count += 1;
            }
            return count;
        },
        enumerable: false,
        configurable: true
    });
    /** Spawns `count` particles at world/canvas `(x, y)` in random directions. */
    ParticleEmitter.prototype.emit = function (x, y, count) {
        if (count === void 0) { count = 10; }
        var spawned = 0;
        for (var i = 0; i < this._pool.length && spawned < count; i += 1) {
            var p = this._pool[i];
            if (!p.active) {
                var angle = Math.random() * Math.PI * 2;
                var speed = this._config.minSpeed + Math.random() * (this._config.maxSpeed - this._config.minSpeed);
                p.active = true;
                p.x = x;
                p.y = y;
                p.vx = Math.cos(angle) * speed;
                p.vy = Math.sin(angle) * speed;
                p.age = 0;
                p.lifetime = this._config.lifetime;
                spawned += 1;
            }
        }
    };
    /** Advances particle physics and lifetimes by `timeDelta` seconds. */
    ParticleEmitter.prototype.update = function (timeDelta) {
        if (timeDelta <= 0)
            return;
        for (var i = 0; i < this._pool.length; i += 1) {
            var p = this._pool[i];
            if (!p.active)
                continue;
            p.age += timeDelta;
            if (p.age >= p.lifetime) {
                p.active = false;
                continue;
            }
            p.vy += this._config.gravityY * timeDelta;
            p.x += p.vx * timeDelta;
            p.y += p.vy * timeDelta;
        }
    };
    /** Renders active particles with alpha fade-out onto `viewport`. */
    ParticleEmitter.prototype.draw = function (viewport) {
        var ctx = viewport.Canvas2DContext;
        var prevAlpha = ctx.globalAlpha;
        ctx.fillStyle = this._config.color;
        var half = this._config.size / 2;
        for (var i = 0; i < this._pool.length; i += 1) {
            var p = this._pool[i];
            if (!p.active)
                continue;
            ctx.globalAlpha = Math.max(0, 1 - p.age / p.lifetime);
            ctx.fillRect(p.x - half, p.y - half, this._config.size, this._config.size);
        }
        ctx.globalAlpha = prevAlpha;
    };
    return ParticleEmitter;
}());

/** A* grid pathfinder for 2D and isometric tilemaps. */
var GridPathfinder = /** @class */ (function () {
    function GridPathfinder() {
    }
    /**
     * Computes a shortest path from `start` to `goal`, inclusive, or `[]` if unreachable.
     */
    GridPathfinder.findPath = function (start, goal, options) {
        var _a, _b, _c;
        var columns = options.columns, rows = options.rows, isWalkable = options.isWalkable, _d = options.allowDiagonal, allowDiagonal = _d === void 0 ? false : _d;
        var inBounds = function (x, y) { return x >= 0 && x < columns && y >= 0 && y < rows; };
        if (!inBounds(start.x, start.y) || !inBounds(goal.x, goal.y)) {
            return [];
        }
        if (!isWalkable(goal.x, goal.y)) {
            return [];
        }
        var key = function (x, y) { return "".concat(x, ",").concat(y); };
        var open = new Set([key(start.x, start.y)]);
        var cameFrom = new Map();
        var gScore = new Map([[key(start.x, start.y), 0]]);
        var fScore = new Map([
            [key(start.x, start.y), Math.abs(goal.x - start.x) + Math.abs(goal.y - start.y)],
        ]);
        var coords = new Map([[key(start.x, start.y), __assign({}, start)]]);
        var dirs = allowDiagonal
            ? [
                { x: 1, y: 0 },
                { x: -1, y: 0 },
                { x: 0, y: 1 },
                { x: 0, y: -1 },
                { x: 1, y: 1 },
                { x: 1, y: -1 },
                { x: -1, y: 1 },
                { x: -1, y: -1 },
            ]
            : [
                { x: 1, y: 0 },
                { x: -1, y: 0 },
                { x: 0, y: 1 },
                { x: 0, y: -1 },
            ];
        while (open.size > 0) {
            var currentKey = '';
            var bestF = Infinity;
            var openList = Array.from(open);
            for (var i = 0; i < openList.length; i += 1) {
                var k = openList[i];
                var f = (_a = fScore.get(k)) !== null && _a !== void 0 ? _a : Infinity;
                if (f < bestF) {
                    bestF = f;
                    currentKey = k;
                }
            }
            var current = coords.get(currentKey);
            if (current.x === goal.x && current.y === goal.y) {
                var path = [current];
                var ck = currentKey;
                while (cameFrom.has(ck)) {
                    var prev = cameFrom.get(ck);
                    path.unshift(prev);
                    ck = key(prev.x, prev.y);
                }
                return path;
            }
            open.delete(currentKey);
            var baseG = (_b = gScore.get(currentKey)) !== null && _b !== void 0 ? _b : Infinity;
            for (var i = 0; i < dirs.length; i += 1) {
                var nx = current.x + dirs[i].x;
                var ny = current.y + dirs[i].y;
                if (!inBounds(nx, ny) || !isWalkable(nx, ny))
                    continue;
                var stepCost = dirs[i].x !== 0 && dirs[i].y !== 0 ? Math.SQRT2 : 1;
                var nk = key(nx, ny);
                var tentativeG = baseG + stepCost;
                if (tentativeG < ((_c = gScore.get(nk)) !== null && _c !== void 0 ? _c : Infinity)) {
                    cameFrom.set(nk, current);
                    coords.set(nk, { x: nx, y: ny });
                    gScore.set(nk, tentativeG);
                    fScore.set(nk, tentativeG + Math.hypot(goal.x - nx, goal.y - ny));
                    open.add(nk);
                }
            }
        }
        return [];
    };
    return GridPathfinder;
}());

/** Pure preview. Boxes follow the element like legacy CollisionBox instances. */
function samplePhysics2D(input, progress) {
    var _a, _b, _c, _d, _e, _f, _g;
    if (progress === void 0) { progress = 1; }
    var element = input.element, snapshot = input.snapshot, action = input.action;
    var descriptor = snapshot.descriptor, profile = snapshot.profile, masks = snapshot.masks;
    if (descriptor.format !== 'maverick.physics' || descriptor.version !== 1 ||
        descriptor.dimension !== '2d' || descriptor.units !== 'px')
        throw Error('Expected portable 2D physics v1');
    if (profile.constraints.length || profile.channels.some(function (c) { return c.authority === 'live'; }))
        throw Error('Live physical simulation is unavailable in sprite contacts');
    var _h = element.Config, flipX = _h.flipX, flipY = _h.flipY, _j = _h.spriteScale, spriteScale = _j === void 0 ? 1 : _j, _k = _h.rotation, rotation = _k === void 0 ? 0 : _k;
    var scale = ((_a = input.renderScale) !== null && _a !== void 0 ? _a : 1) * spriteScale;
    if (rotation !== 0 || spriteScale <= 0 || !(scale > 0 && Number.isFinite(scale)) || !(progress >= 0 && progress <= 1))
        throw RangeError('Unsupported sprite transform or sample fraction');
    var frame = 0;
    if (action) {
        var start = (_b = action.previousFrame) !== null && _b !== void 0 ? _b : action.frame;
        if (!action.id || !action.clipId || !Number.isSafeInteger(action.frames) || action.frames < 1 ||
            !(start >= 0 && action.frame >= start && action.frame <= Number.MAX_SAFE_INTEGER))
            throw RangeError('Invalid action or frame range');
        // Reconstruct exact boundaries from step(), even if the inverse multiply
        // lands one ULP below the requested frame. Do not round arbitrary previews.
        var span = action.frame - start;
        var position = progress === 1 ? action.frame : start + span * progress;
        var boundary = Math.round(position);
        frame = span && (boundary - start) / span === progress ? boundary : Math.floor(position);
        if (action.loop)
            frame %= action.frames;
    }
    var result = [];
    var _loop_1 = function (shape) {
        if (!profile.shapes.includes(shape.id))
            return "continue";
        var tracks = descriptor.tracks.filter(function (t) { return t.shapeId === shape.id; });
        var track = tracks.find(function (t) { return t.clipId === (action === null || action === void 0 ? void 0 : action.clipId); });
        var pose = shape;
        if (track) {
            if (!track.enabled.some(function (r) { return r.start <= frame && frame < r.end; }))
                return "continue";
            for (var _m = 0, _o = track.keys; _m < _o.length; _m++) {
                var key = _o[_m];
                if (key.frame > frame)
                    break;
                pose = key;
            }
        }
        else if (shape.role === 'hitbox' && (!action || tracks.length))
            return "continue";
        var anchor = (_d = (_c = input.anchors) === null || _c === void 0 ? void 0 : _c.get(shape.anchor)) !== null && _d !== void 0 ? _d : (shape.anchor === 'pivot' || shape.anchor === 'element' ? { x: 0, y: 0 } : undefined);
        var mask = masks.find(function (m) { return m.id === shape.id; });
        if (!anchor || !mask || pose.rotation !== 0)
            throw Error('Unsupported binding or rotation for ' + shape.id);
        var geometry = pose.geometry;
        var radius = geometry.kind === 'circle' ? geometry.radius : undefined;
        var size = geometry.kind === 'rectangle' ? geometry.size : undefined;
        var width = (_e = size === null || size === void 0 ? void 0 : size[0]) !== null && _e !== void 0 ? _e : 2 * (radius !== null && radius !== void 0 ? radius : 0);
        var height = (_f = size === null || size === void 0 ? void 0 : size[1]) !== null && _f !== void 0 ? _f : 2 * (radius !== null && radius !== void 0 ? radius : 0);
        var x = anchor.x + pose.offset[0] - (radius !== null && radius !== void 0 ? radius : 0);
        var y = anchor.y + pose.offset[1] - (radius !== null && radius !== void 0 ? radius : 0);
        var config = __assign({ xOffset: (flipX ? -x - width : x) * scale, yOffset: (flipY ? -y - height : y) * scale, width: width * scale, height: height * scale, radius: radius === undefined ? undefined : radius * scale, color: '#0f0' }, (_g = input.surfaces) === null || _g === void 0 ? void 0 : _g.get(shape.id));
        if (width <= 0 || height <= 0 || ![config.width, config.height, config.xOffset, config.yOffset].every(Number.isFinite))
            throw RangeError('Invalid shape geometry for ' + shape.id);
        result.push({
            instance: input.id, shape: shape.id, role: shape.role, region: shape.region,
            action: shape.role === 'hitbox' ? action === null || action === void 0 ? void 0 : action.id : undefined, profile: profile.id,
            asset: JSON.stringify([descriptor.assetId, descriptor.bindingId]),
            layer: mask.group, mask: mask.accepts, box: new CollisionBox(element, config),
        });
    };
    for (var _i = 0, _l = descriptor.shapes; _i < _l.length; _i++) {
        var shape = _l[_i];
        _loop_1(shape);
    }
    return result;
}
/** Reuse existing frame crops, transforms, and per-region mask overrides without modifying the element. */
function sampleFramePhysics2D(instance, element, sheet, frame, action) {
    var origin = element.getWorldPosition();
    var collisions = element.Config.collisions;
    var roles = { body: 'movement', hurt: 'hurtbox', hit: 'hitbox', trigger: 'trigger', interaction: 'trigger' };
    return frame.regions.filter(function (r) { return r.enabled !== false; }).map(function (region) {
        var _a, _b, _c, _d;
        var world = frameRegionToWorld(element, sheet, frame, region);
        return {
            instance: instance,
            shape: region.id, role: roles[region.role], region: region.id, profile: 'frame', asset: sheet.id,
            action: region.role === 'hit' ? action : undefined,
            layer: (_b = (_a = region.layer) !== null && _a !== void 0 ? _a : collisions === null || collisions === void 0 ? void 0 : collisions.layer) !== null && _b !== void 0 ? _b : 1, mask: (_d = (_c = region.mask) !== null && _c !== void 0 ? _c : collisions === null || collisions === void 0 ? void 0 : collisions.mask) !== null && _d !== void 0 ? _d : 0xffffffff,
            box: new CollisionBox(element, { xOffset: world.x - origin.x, yOffset: world.y - origin.y,
                width: world.width, height: world.height, color: '#0f0' }),
        };
    });
}
function contacts(tick, shapes) {
    var _a;
    var next = new Map();
    var ordered = shapes.map(function (s) { return ({ id: JSON.stringify([s.instance, s.shape]), s: s }); })
        .sort(function (a, b) { return a.id < b.id ? -1 : a.id > b.id ? 1 : 0; });
    for (var i = 0; i < ordered.length; i++) {
        var a = ordered[i].s;
        if (!a.instance || !a.shape || ((_a = ordered[i - 1]) === null || _a === void 0 ? void 0 : _a.id) === ordered[i].id)
            throw Error('Missing or duplicate contact identity');
        for (var j = i + 1; j < ordered.length; j++) {
            var b = ordered[j].s;
            if (a.instance === b.instance || !(a.layer & b.mask) || !(b.layer & a.mask))
                continue;
            var _b = b.role === 'hitbox' || (a.role !== 'hitbox' && b.role === 'trigger') ? [b, a] : [a, b], source = _b[0], target = _b[1];
            if (source.role === 'hitbox' && target.role !== 'hurtbox')
                continue;
            if (source.role !== 'hitbox' && source.role !== 'trigger')
                continue;
            if (!boxesOverlap(a.box, b.box))
                continue;
            var key = JSON.stringify([source, target].map(function (s) { return [s.instance, s.asset, s.profile, s.shape, s.action]; }));
            next.set(key, { tick: tick, phase: 'enter', source: source.instance, sourceShape: source.shape,
                action: source.action, target: target.instance, targetShape: target.shape, region: target.region });
        }
    }
    return next;
}
/** One collector per world. Explicit fixed ticks only. No collision response or damage policy. */
var PhysicsContacts2D = /** @class */ (function () {
    function PhysicsContacts2D() {
        this.previous = new Map();
        this.lastTick = -1;
    }
    /** Sample every crossed clip frame and optional uniform motion substeps. Progress is in [0,1]. */
    PhysicsContacts2D.prototype.step = function (tick, sample, actions, substeps) {
        var _a;
        if (actions === void 0) { actions = []; }
        if (substeps === void 0) { substeps = 1; }
        if (!Number.isSafeInteger(tick) || tick <= this.lastTick || !Number.isInteger(substeps) ||
            substeps < 1 || substeps > 256)
            throw RangeError('Invalid physics tick or substeps');
        var times = new Set();
        for (var i = 1; i <= substeps; i++)
            times.add(i / substeps);
        for (var _i = 0, actions_1 = actions; _i < actions_1.length; _i++) {
            var action = actions_1[_i];
            var from = (_a = action.previousFrame) !== null && _a !== void 0 ? _a : action.frame;
            if (!(from >= 0 && action.frame >= from && action.frame <= Number.MAX_SAFE_INTEGER) ||
                action.frame - from > 256)
                throw RangeError('Invalid physics frame span');
            if (from < action.frame)
                times.add(0);
            for (var f = Math.floor(from) + 1; f <= action.frame; f++) {
                times.add((f - from) / (action.frame - from));
                if (times.size > 257)
                    throw RangeError('Too many contact samples in a tick');
            }
        }
        var events = [];
        var entered = new Set();
        var previous = this.previous;
        for (var _b = 0, _c = Array.from(times).sort(function (a, b) { return a - b; }); _b < _c.length; _b++) {
            var progress = _c[_b];
            var next = contacts(tick, sample(progress));
            for (var _d = 0, _e = Array.from(previous); _d < _e.length; _d++) {
                var _f = _e[_d], key = _f[0], event_1 = _f[1];
                if (!next.has(key))
                    events.push(__assign(__assign({}, event_1), { tick: tick, phase: 'exit' }));
            }
            for (var _g = 0, _h = Array.from(next); _g < _h.length; _g++) {
                var _j = _h[_g], key = _j[0], event_2 = _j[1];
                if (!previous.has(key)) {
                    entered.add(key);
                    events.push(__assign({}, event_2));
                }
                else if (progress === 1 && !entered.has(key))
                    events.push(__assign(__assign({}, event_2), { phase: 'stay' }));
            }
            previous = next;
        }
        this.previous = previous;
        this.lastTick = tick;
        return events;
    };
    return PhysicsContacts2D;
}());

/** Loads a declarative `AssetManifest` into `SpriteManager` and `SoundMixer` with progress callbacks. */
var AssetManifestLoader = /** @class */ (function () {
    function AssetManifestLoader() {
    }
    /**
     * Registers and preloads all manifest assets, invoking `onProgress` as each asset completes.
     */
    AssetManifestLoader.load = function (manifest, sprites, sounds, onProgress) {
        var _a, _b;
        return __awaiter(this, void 0, void 0, function () {
            var imageEntries, soundEntries, total, loaded, report, tasks, sourceOptions, i, _c, id, path, i, _d, id, path;
            return __generator(this, function (_e) {
                switch (_e.label) {
                    case 0:
                        imageEntries = Object.entries((_a = manifest.images) !== null && _a !== void 0 ? _a : {});
                        soundEntries = Object.entries((_b = manifest.sounds) !== null && _b !== void 0 ? _b : {});
                        total = imageEntries.length + soundEntries.length;
                        loaded = 0;
                        report = function () {
                            var status = {
                                loaded: loaded,
                                total: total,
                                progress: total === 0 ? 1 : loaded / total,
                            };
                            onProgress === null || onProgress === void 0 ? void 0 : onProgress(status);
                            return status;
                        };
                        if (total === 0) {
                            return [2 /*return*/, report()];
                        }
                        tasks = [];
                        sourceOptions = manifest.version
                            ? { cacheBust: manifest.version, cacheBustParam: manifest.cacheBustParam }
                            : undefined;
                        for (i = 0; i < imageEntries.length; i += 1) {
                            _c = imageEntries[i], id = _c[0], path = _c[1];
                            sprites.addSource(id, path, sourceOptions);
                            tasks.push(sprites.preload(id).then(function () {
                                loaded += 1;
                                report();
                            }));
                        }
                        for (i = 0; i < soundEntries.length; i += 1) {
                            _d = soundEntries[i], id = _d[0], path = _d[1];
                            sounds.addSource(id, path, sourceOptions);
                            tasks.push(sounds.preload(id).then(function () {
                                loaded += 1;
                                report();
                            }));
                        }
                        return [4 /*yield*/, Promise.all(tasks)];
                    case 1:
                        _e.sent();
                        return [2 /*return*/, {
                                loaded: loaded,
                                total: total,
                                progress: loaded / total,
                            }];
                }
            });
        });
    };
    return AssetManifestLoader;
}());
/** Versioned save-slot persistence manager with `localStorage` or in-memory fallback. */
var SaveManager = /** @class */ (function () {
    /**
     * Creates a `SaveManager`.
     * @param namespace - Key prefix isolating this game's save slots (e.g. `'ekonomiya'`).
     * @param schemaVersion - Current save schema version (default `1`).
     * @param storage - Optional custom storage adapter (defaults to `window.localStorage` or in-memory map).
     */
    function SaveManager(namespace, schemaVersion, storage) {
        if (schemaVersion === void 0) { schemaVersion = 1; }
        var _this = this;
        this._memoryFallback = new Map();
        this._prefix = "".concat(namespace, ":save:");
        this._schemaVersion = schemaVersion;
        if (storage) {
            this._storage = storage;
        }
        else if (typeof window !== 'undefined' && window.localStorage) {
            this._storage = window.localStorage;
        }
        else {
            this._storage = {
                getItem: function (k) { var _a; return (_a = _this._memoryFallback.get(k)) !== null && _a !== void 0 ? _a : null; },
                setItem: function (k, v) {
                    _this._memoryFallback.set(k, v);
                },
                removeItem: function (k) {
                    _this._memoryFallback.delete(k);
                },
            };
        }
    }
    /** Serializes and stores `data` in `slot`. */
    SaveManager.prototype.save = function (slot, data) {
        var envelope = {
            version: this._schemaVersion,
            savedAt: new Date().toISOString(),
            data: data,
        };
        this._storage.setItem("".concat(this._prefix).concat(slot), JSON.stringify(envelope));
        return envelope;
    };
    /**
     * Loads and optionally migrates save data from `slot`. Returns `null` if slot is empty.
     */
    SaveManager.prototype.load = function (slot, migrations) {
        if (migrations === void 0) { migrations = {}; }
        var raw = this._storage.getItem("".concat(this._prefix).concat(slot));
        if (!raw)
            return null;
        var parsed = JSON.parse(raw);
        var version = typeof parsed.version === 'number' ? parsed.version : 0;
        var data = parsed.data;
        while (version < this._schemaVersion) {
            var migrate = migrations[version];
            if (!migrate) {
                throw new Error("No save migration found for version ".concat(version, "."));
            }
            data = migrate(data);
            version += 1;
        }
        if (version > this._schemaVersion) {
            throw new Error("Unsupported save version ".concat(version, "."));
        }
        return {
            version: this._schemaVersion,
            savedAt: parsed.savedAt,
            data: data,
        };
    };
    /** Deletes a save slot. */
    SaveManager.prototype.delete = function (slot) {
        this._storage.removeItem("".concat(this._prefix).concat(slot));
    };
    return SaveManager;
}());
/**
 * Detects newly deployed game builds on CDNs (such as Cloudflare Pages) by fetching
 * a `version.json` file with `cache: 'no-store'` and a timestamp cache-buster (`_t=...`).
 */
var VersionChecker = /** @class */ (function () {
    function VersionChecker(options) {
        var _a, _b, _c;
        /** Signal emitted whenever `check()` discovers a newer `version`. */
        this.onUpdate = new Signal();
        this._timerId = null;
        this._latestResult = null;
        this.currentVersion = options.currentVersion;
        this.versionUrl = (_a = options.versionUrl) !== null && _a !== void 0 ? _a : './version.json';
        this.pollIntervalMs = (_b = options.pollIntervalMs) !== null && _b !== void 0 ? _b : 0;
        this._onUpdateAvailable = options.onUpdateAvailable;
        this._fetcher = (_c = options.fetcher) !== null && _c !== void 0 ? _c : (typeof fetch === 'function' ? fetch.bind(globalThis) : null);
    }
    Object.defineProperty(VersionChecker.prototype, "LatestResult", {
        /** Most recent update check result, or `null` if `check()` has not completed yet. */
        get: function () {
            return this._latestResult;
        },
        enumerable: false,
        configurable: true
    });
    /**
     * Fetches `versionUrl` bypassing browser/CDN caches and compares `info.version`
     * against `currentVersion`.
     */
    VersionChecker.prototype.check = function () {
        var _a;
        return __awaiter(this, void 0, void 0, function () {
            var requestUrl, response, info, result;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        if (!this._fetcher) {
                            throw new Error('fetch API is not available in this environment.');
                        }
                        requestUrl = appendCacheBust(this.versionUrl, String(Date.now()), '_t');
                        return [4 /*yield*/, this._fetcher(requestUrl, {
                                cache: 'no-store',
                                headers: {
                                    'Cache-Control': 'no-cache',
                                },
                            })];
                    case 1:
                        response = _b.sent();
                        if (!response.ok) {
                            throw new Error("Failed to check version from '".concat(this.versionUrl, "' (HTTP ").concat(response.status, ")."));
                        }
                        return [4 /*yield*/, response.json()];
                    case 2:
                        info = (_b.sent());
                        if (!info || typeof info.version !== 'string' || info.version.length === 0) {
                            throw new Error("Invalid version payload from '".concat(this.versionUrl, "': missing string 'version'."));
                        }
                        result = {
                            updateAvailable: info.version !== this.currentVersion,
                            currentVersion: this.currentVersion,
                            latestVersion: info.version,
                            info: info,
                        };
                        this._latestResult = result;
                        if (result.updateAvailable) {
                            (_a = this._onUpdateAvailable) === null || _a === void 0 ? void 0 : _a.call(this, result);
                            this.onUpdate.emit(result);
                        }
                        return [2 /*return*/, result];
                }
            });
        });
    };
    /** Starts periodic polling if `pollIntervalMs > 0` (no-op if already started). */
    VersionChecker.prototype.start = function (runImmediately) {
        var _this = this;
        if (runImmediately === void 0) { runImmediately = false; }
        if (runImmediately) {
            void this.check().catch(function () { });
        }
        if (this.pollIntervalMs > 0 && this._timerId === null) {
            this._timerId = setInterval(function () {
                void _this.check().catch(function () { });
            }, this.pollIntervalMs);
        }
    };
    /** Stops periodic polling. */
    VersionChecker.prototype.stop = function () {
        if (this._timerId !== null) {
            clearInterval(this._timerId);
            this._timerId = null;
        }
    };
    /** Stops polling and clears all `onUpdate` listeners. */
    VersionChecker.prototype.dispose = function () {
        this.stop();
        this.onUpdate.clear();
    };
    /**
     * Clears browser Cache Storage entries (if available) and reloads the page to boot
     * the newly deployed build.
     */
    VersionChecker.reloadApp = function (clearCacheStorage) {
        if (clearCacheStorage === void 0) { clearCacheStorage = true; }
        return __awaiter(this, void 0, void 0, function () {
            var keys;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        if (typeof window === 'undefined')
                            return [2 /*return*/];
                        if (!(clearCacheStorage && 'caches' in window && window.caches)) return [3 /*break*/, 5];
                        _b.label = 1;
                    case 1:
                        _b.trys.push([1, 4, , 5]);
                        return [4 /*yield*/, window.caches.keys()];
                    case 2:
                        keys = _b.sent();
                        return [4 /*yield*/, Promise.all(keys.map(function (key) { return window.caches.delete(key); }))];
                    case 3:
                        _b.sent();
                        return [3 /*break*/, 5];
                    case 4:
                        _b.sent();
                        return [3 /*break*/, 5];
                    case 5:
                        window.location.reload();
                        return [2 /*return*/];
                }
            });
        });
    };
    return VersionChecker;
}());

function validateElevatedGridGeometry(grid) {
    var _a, _b;
    if (!grid || !['orthogonal', 'isometric'].includes(grid.orientation) ||
        !Number.isSafeInteger(grid.columns) || grid.columns <= 0 || !Number.isSafeInteger(grid.rows) || grid.rows <= 0 ||
        !Number.isSafeInteger(grid.columns * grid.rows) ||
        !Number.isSafeInteger(grid.tileWidth) || grid.tileWidth <= 0 || !Number.isSafeInteger(grid.tileHeight) || grid.tileHeight <= 0 ||
        !Number.isFinite((_a = grid.origin) === null || _a === void 0 ? void 0 : _a.x) || !Number.isFinite((_b = grid.origin) === null || _b === void 0 ? void 0 : _b.y) ||
        !Number.isSafeInteger(grid.elevationStepPixels) || grid.elevationStepPixels <= 0 ||
        !Array.isArray(grid.elevationSteps) || grid.elevationSteps.length !== grid.columns * grid.rows ||
        grid.elevationSteps.some(function (height) { return !Number.isSafeInteger(height) || height < 0; }) ||
        (grid.orientation === 'isometric' && grid.tileWidth !== 2 * grid.tileHeight)) {
        throw new Error('Invalid elevated grid geometry.');
    }
}
function cellHeight(grid, col, row) {
    if (!Number.isInteger(col) || !Number.isInteger(row) || col < 0 || row < 0 || col >= grid.columns || row >= grid.rows) {
        throw new RangeError("Grid cell (".concat(col, ", ").concat(row, ") is out of bounds."));
    }
    return grid.elevationSteps[row * grid.columns + col];
}
/** Top vertex for isometric cells; top-left corner for orthogonal cells. */
function raisedTopVertex(grid, col, row) {
    var height = cellHeight(grid, col, row) * grid.elevationStepPixels;
    if (grid.orientation === 'isometric') {
        return { x: grid.origin.x + (col - row) * grid.tileWidth / 2,
            y: grid.origin.y + (col + row) * grid.tileHeight / 2 - height };
    }
    return { x: grid.origin.x + col * grid.tileWidth, y: grid.origin.y + row * grid.tileHeight - height };
}
/** Stable ground anchor for visual placement and depth, independent of sprite height. */
function raisedGroundAnchor(grid, col, row) {
    var top = raisedTopVertex(grid, col, row);
    return { x: top.x + (grid.orientation === 'orthogonal' ? grid.tileWidth / 2 : 0), y: top.y + grid.tileHeight / 2 };
}
function flatInverse(grid, x, y) {
    if (grid.orientation === 'orthogonal')
        return { col: Math.floor((x - grid.origin.x) / grid.tileWidth), row: Math.floor((y - grid.origin.y) / grid.tileHeight) };
    var rx = (x - grid.origin.x) / (grid.tileWidth / 2);
    var ry = (y - grid.origin.y) / (grid.tileHeight / 2);
    return { col: Math.floor((rx + ry) / 2), row: Math.floor((ry - rx) / 2) };
}
/** Picks the frontmost visible raised top; returns null when no top contains the world point. */
function pickRaisedTopCell(grid, x, y) {
    if (!Number.isFinite(x) || !Number.isFinite(y))
        throw new Error('Pick coordinates must be finite world pixels.');
    validateElevatedGridGeometry(grid);
    var flat = flatInverse(grid, x, y);
    var hits = [];
    var epsilon = 1e-9;
    for (var row = 0; row < grid.rows; row++)
        for (var col = 0; col < grid.columns; col++) {
            var top_1 = raisedTopVertex(grid, col, row);
            var inside = grid.orientation === 'orthogonal'
                ? x >= top_1.x - epsilon && x <= top_1.x + grid.tileWidth + epsilon && y >= top_1.y - epsilon && y <= top_1.y + grid.tileHeight + epsilon
                : Math.abs((x - top_1.x) / (grid.tileWidth / 2)) + Math.abs((y - top_1.y - grid.tileHeight / 2) / (grid.tileHeight / 2)) <= 1 + epsilon;
            if (inside)
                hits.push({ cell: { col: col, row: row, elevationSteps: cellHeight(grid, col, row), surface: 'top' }, depth: raisedGroundAnchor(grid, col, row).y });
        }
    if (!hits.length)
        return null;
    // Preserve the existing inverse-floor ownership on shared edges at equal elevation.
    if (hits.every(function (hit) { return hit.cell.elevationSteps === hits[0].cell.elevationSteps; })) {
        var owned = hits.find(function (hit) { return hit.cell.col === flat.col && hit.cell.row === flat.row; });
        if (owned)
            return owned.cell;
    }
    hits.sort(function (a, b) { return b.depth - a.depth || b.cell.row - a.cell.row || b.cell.col - a.cell.col; });
    return hits[0].cell;
}
/** Returns a visible raised top or exposed front face. The caller supplies world pixels. */
function pickRaisedSurface(grid, x, y) {
    var _a, _b;
    var top = pickRaisedTopCell(grid, x, y);
    var candidates = [];
    if (top)
        candidates.push({ pick: top, depth: raisedGroundAnchor(grid, top.col, top.row).y, rank: 1 });
    if (grid.orientation === 'isometric') {
        for (var row = 0; row < grid.rows; row++)
            for (var col = 0; col < grid.columns; col++) {
                var height = cellHeight(grid, col, row);
                var vertex = raisedTopVertex(grid, col, row);
                for (var _i = 0, _c = [['west', col - 1, row], ['east', col, row + 1]]; _i < _c.length; _i++) {
                    var _d = _c[_i], side = _d[0], neighborCol = _d[1], neighborRow = _d[2];
                    var neighbor = neighborCol < 0 || neighborRow >= grid.rows ? 0 : cellHeight(grid, neighborCol, neighborRow);
                    var drop = (height - neighbor) * grid.elevationStepPixels;
                    if (drop <= 0)
                        continue;
                    var left = side === 'west'
                        ? { x: vertex.x - grid.tileWidth / 2, y: vertex.y + grid.tileHeight / 2 }
                        : { x: vertex.x, y: vertex.y + grid.tileHeight };
                    var right = side === 'west'
                        ? { x: vertex.x, y: vertex.y + grid.tileHeight }
                        : { x: vertex.x + grid.tileWidth / 2, y: vertex.y + grid.tileHeight / 2 };
                    var cross = function (px, py, ax, bx) {
                        return (bx.x - ax.x) * (py - ax.y) - (bx.y - ax.y) * (px - ax.x);
                    };
                    var upper = cross(x, y, left, right);
                    var lower = cross(x, y, { x: left.x, y: left.y + drop }, { x: right.x, y: right.y + drop });
                    var along = x >= Math.min(left.x, right.x) - 1e-9 && x <= Math.max(left.x, right.x) + 1e-9;
                    if (along && upper >= -1e-9 && lower <= 1e-9) {
                        candidates.push({ pick: { col: col, row: row, elevationSteps: height, surface: side },
                            depth: raisedGroundAnchor(grid, col, row).y, rank: 0 });
                    }
                }
            }
    }
    candidates.sort(function (a, b) { return b.depth - a.depth || b.rank - a.rank || b.pick.row - a.pick.row || b.pick.col - a.pick.col; });
    return (_b = (_a = candidates[0]) === null || _a === void 0 ? void 0 : _a.pick) !== null && _b !== void 0 ? _b : null;
}
/** Clockwise quarter-turn in map grid axes: `(dx,dy) → (-dy,dx)`. */
function rotateFootprintOffset(dx, dy, quarterTurns) {
    if (!Number.isSafeInteger(dx) || !Number.isSafeInteger(dy) || ![0, 1, 2, 3].includes(quarterTurns))
        throw new Error('Invalid footprint offset or quarter-turn.');
    switch (quarterTurns) {
        case 0: return { dx: dx, dy: dy };
        case 1: return { dx: -dy || 0, dy: dx };
        case 2: return { dx: -dx || 0, dy: -dy || 0 };
        case 3: return { dx: dy, dy: -dx || 0 };
    }
}
/** Rotated occupied cells; missing offsets remain passable cutouts. */
function occupiedFootprintCells(anchor, cells, quarterTurns) {
    if (!Number.isSafeInteger(anchor.col) || !Number.isSafeInteger(anchor.row) || !Array.isArray(cells) || !cells.length)
        throw new Error('Invalid footprint anchor or cells.');
    var seen = new Set();
    return cells.map(function (cell) {
        if (!cell || typeof cell.solid !== 'boolean' || typeof cell.interaction !== 'boolean')
            throw new Error('Invalid footprint cell flags.');
        var offset = rotateFootprintOffset(cell.dx, cell.dy, quarterTurns);
        var col = anchor.col + offset.dx, row = anchor.row + offset.dy;
        if (!Number.isSafeInteger(col) || !Number.isSafeInteger(row) || seen.has("".concat(col, ",").concat(row)))
            throw new Error('Duplicate or unsafe rotated footprint cell.');
        seen.add("".concat(col, ",").concat(row));
        return { col: col, row: row, solid: cell.solid, interaction: cell.interaction };
    });
}

/** Maverick-owned scene object for projects whose objects are authored entirely as data. */
var ManagedVisualElement = /** @class */ (function (_super) {
    __extends(ManagedVisualElement, _super);
    function ManagedVisualElement(logger, config, state) {
        if (state === void 0) { state = {}; }
        var _this = _super.call(this, logger, config, state) || this;
        _this.animation = null;
        _this.staticBodyOwner = Symbol('managed-static-body');
        _this.frameSheets = new Map();
        _this.staticFrameKey = null;
        return _this;
    }
    ManagedVisualElement.prototype.onUpdate = function (_game, deltaSeconds) {
        if (this.animation)
            this.animation.update(deltaSeconds);
        else
            this.syncStaticBody();
    };
    /** Registers authored frame metadata for static body regions and later visual clip actions. */
    ManagedVisualElement.prototype.configureManagedFrames = function (sheets) {
        this.frameSheets = new Map(sheets.map(function (sheet) { return [sheet.id, sheet]; }));
        this.staticFrameKey = null;
        if (!this.animation)
            this.syncStaticBody();
    };
    /** Starts a checked managed clip and applies its first frame and body regions. */
    ManagedVisualElement.prototype.playManagedAnimation = function (sheet, clip, restart, direction) {
        var _this = this;
        var _a, _b, _c;
        if (restart === void 0) { restart = false; }
        if (direction === void 0) { direction = 'default'; }
        if (((_a = this.animation) === null || _a === void 0 ? void 0 : _a.Sheet.id) === sheet.id && this.animation.Player.CurrentClipId === clip.id) {
            this.animation.play(clip.id, restart, direction);
            return;
        }
        (_b = this.animation) === null || _b === void 0 ? void 0 : _b.dispose();
        (_c = this.Config.collisions) === null || _c === void 0 ? void 0 : _c.replaceOwnedBoxes(this.staticBodyOwner, []);
        this.staticFrameKey = null;
        this.animation = new FrameAnimationController(this, sheet, [clip]);
        this.animation.onEvent = function (_clipId, cue) { var _a; return (_a = _this.onAnimationEvent) === null || _a === void 0 ? void 0 : _a.call(_this, cue.id); };
        this.animation.play(clip.id, false, direction);
        this.Config.collisions.Active = true;
    };
    /** Stops clip playback before selecting a frame directly. */
    ManagedVisualElement.prototype.setManagedFrame = function (frame) {
        var _a;
        (_a = this.animation) === null || _a === void 0 ? void 0 : _a.dispose();
        this.animation = null;
        this.Config.sprite = frame;
        this.staticFrameKey = null;
        this.syncStaticBody();
    };
    Object.defineProperty(ManagedVisualElement.prototype, "CurrentManagedClipId", {
        get: function () { var _a, _b; return (_b = (_a = this.animation) === null || _a === void 0 ? void 0 : _a.Player.CurrentClipId) !== null && _b !== void 0 ? _b : null; },
        enumerable: false,
        configurable: true
    });
    ManagedVisualElement.prototype.syncStaticBody = function () {
        var _this = this;
        var _a, _b, _c, _d, _e;
        var sprite = (_a = this.Config.sprite) !== null && _a !== void 0 ? _a : '';
        var key = "".concat(sprite, "|").concat((_b = this.Config.spriteScale) !== null && _b !== void 0 ? _b : 1, "|").concat((_c = this.Config.flipX) !== null && _c !== void 0 ? _c : false, "|").concat((_d = this.Config.flipY) !== null && _d !== void 0 ? _d : false);
        if (key === this.staticFrameKey)
            return;
        var separator = sprite.indexOf('/');
        var sheet = this.frameSheets.get(sprite.slice(0, separator));
        var frame = sheet === null || sheet === void 0 ? void 0 : sheet.frames.find(function (candidate) { return candidate.id === sprite.slice(separator + 1); });
        var origin = this.getWorldPosition();
        var boxes = sheet && frame ? frame.regions.filter(function (region) { return region.role === 'body' && region.enabled !== false; })
            .map(function (region) {
            var world = frameRegionToWorld(_this, sheet, frame, region);
            return new CollisionBox(_this, { xOffset: world.x - origin.x, yOffset: world.y - origin.y,
                width: world.width, height: world.height, color: '#22c55e' });
        }) : [];
        (_e = this.Config.collisions) === null || _e === void 0 ? void 0 : _e.replaceOwnedBoxes(this.staticBodyOwner, boxes);
        if (boxes.length)
            this.Config.collisions.Active = true;
        this.staticFrameKey = key;
    };
    ManagedVisualElement.prototype.onDraw = function (game, _deltaSeconds) {
        if (this.Config.sprite)
            return game.Viewport.drawElement(this);
        var pos = this.getWorldPosition(), size = this.Config.size;
        var color = typeof this.State.color === 'string' ? this.State.color : '#38bdf8';
        game.Viewport.drawRect(pos.x, pos.y, size.width * size.scale, size.height * size.scale, color);
    };
    return ManagedVisualElement;
}(GameElement));

/** Registry of reusable entity/prefab factories keyed by `type`. */
var PrefabRegistry = /** @class */ (function () {
    function PrefabRegistry() {
        this._factories = Object.create(null);
    }
    /**
     * Registers a prefab factory under `type`.
     * @param type - Unique prefab type key.
     * @param factory - Factory function creating a `GameElement`.
     * @throws Error if `type` is already registered.
     */
    PrefabRegistry.prototype.register = function (type, factory) {
        if (this._factories[type]) {
            throw new Error("Prefab '".concat(type, "' is already registered."));
        }
        this._factories[type] = factory;
    };
    /** Returns `true` if a prefab factory is registered for `type`. */
    PrefabRegistry.prototype.has = function (type) {
        return Boolean(this._factories[type]);
    };
    /**
     * Instantiates a `GameElement` from a registered prefab `type`.
     * @param type - Registered prefab type key.
     * @param logger - Game logger instance.
     * @param config - Element configuration.
     * @param state - Initial element state.
     * @throws Error if `type` is not registered.
     */
    PrefabRegistry.prototype.create = function (type, logger, config, state) {
        if (state === void 0) { state = {}; }
        var factory = this._factories[type];
        if (!factory) {
            throw new Error("Prefab '".concat(type, "' is not registered."));
        }
        return factory(logger, __assign(__assign({}, config), { type: type }), state);
    };
    return PrefabRegistry;
}());
/** Represents an isolated game scene/level with its own element registry and lifecycle. */
var Scene = /** @class */ (function () {
    /**
     * Creates a scene with its own `GameElementManager`.
     * @param logger - Game logger instance.
     * @param config - Scene identifier, `depthSort` option, and metadata.
     */
    function Scene(logger, config) {
        /** Local clocks advance only while this layer runs. */
        this.Timers = new TimerManager();
        this.Tweens = new TweenManager();
        this._map = null;
        this._camera = null;
        this._objectDefinitions = new Map();
        this._visualBehaviors = new Map();
        this._objectVisualBehaviors = new Map();
        this._visualPhysics = new Map();
        this._visualCollision = new CollisionSystem();
        this._visualBehaviorsActive = false;
        this._logger = logger;
        this._config = __assign({ depthSort: false }, config);
        this._elements = new GameElementManager(logger);
    }
    Object.defineProperty(Scene.prototype, "Loading", {
        get: function () { return this.loadingState; },
        enumerable: false,
        configurable: true
    });
    /** @internal */
    Scene.prototype.setLoading = function (state) { this.loadingState = state; };
    /** @internal Release callbacks when leaving this scene. */
    Scene.prototype.clearClocks = function () {
        this.Timers.clear();
        this.Tweens.clear();
    };
    Object.defineProperty(Scene.prototype, "Id", {
        /** Unique scene identifier. */
        get: function () {
            return this._config.id;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(Scene.prototype, "Config", {
        /** Scene configuration. */
        get: function () {
            return this._config;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(Scene.prototype, "Elements", {
        /** Scene-local `GameElementManager`. */
        get: function () {
            return this._elements;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(Scene.prototype, "Logger", {
        /** Scene logger instance. */
        get: function () {
            return this._logger;
        },
        enumerable: false,
        configurable: true
    });
    /** Attaches a visual rule runner to this scene without changing scripted scene hooks. */
    Scene.prototype.addVisualBehavior = function (runner) {
        if (this._visualBehaviors.has(runner.Id) || runner.IsDisposed)
            throw new Error("Invalid or duplicate visual behavior '".concat(runner.Id, "' in scene '").concat(this.Id, "'."));
        this._visualBehaviors.set(runner.Id, runner);
        if (this._visualBehaviorsActive)
            runner.enter();
    };
    /** Returns an attached rule runner, or undefined when the scene has no such behavior. */
    Scene.prototype.getVisualBehavior = function (id) { return this._visualBehaviors.get(id); };
    /** Queues a named cue for scene rules and, when supplied, rules attached to one exact object. */
    Scene.prototype.emitVisualSignal = function (signal, ownerObject) {
        var _a, _b;
        if (!this._visualBehaviorsActive)
            return;
        for (var _i = 0, _c = Array.from(this._visualBehaviors.values()); _i < _c.length; _i++) {
            var runner = _c[_i];
            runner.emit(signal);
        }
        if (!ownerObject)
            return;
        this.pruneObjectVisualBehaviors();
        for (var _d = 0, _e = Array.from((_b = (_a = this._objectVisualBehaviors.get(ownerObject)) === null || _a === void 0 ? void 0 : _a.values()) !== null && _b !== void 0 ? _b : []); _d < _e.length; _d++) {
            var runner = _e[_d].runner;
            runner.emit(signal);
        }
    };
    /** Attaches a rule program to the exact named object instance currently in this scene. */
    Scene.prototype.addObjectVisualBehavior = function (name, runner) {
        var _a;
        var element = this._elements.get(name);
        var owned = (_a = this._objectVisualBehaviors.get(name)) !== null && _a !== void 0 ? _a : new Map();
        if (owned.has(runner.Id) || runner.IsDisposed)
            throw new Error("Invalid or duplicate visual behavior '".concat(runner.Id, "' on '").concat(name, "'."));
        owned.set(runner.Id, { element: element, runner: runner });
        this._objectVisualBehaviors.set(name, owned);
        if (this._visualBehaviorsActive)
            runner.enter();
    };
    /** Returns the active program attached to one object instance. */
    Scene.prototype.getObjectVisualBehavior = function (name, id) {
        var _a, _b;
        this.pruneObjectVisualBehaviors();
        return (_b = (_a = this._objectVisualBehaviors.get(name)) === null || _a === void 0 ? void 0 : _a.get(id)) === null || _b === void 0 ? void 0 : _b.runner;
    };
    /** Enables opt-in 2D kinematics for one exact Maverick-owned visual object. */
    Scene.prototype.addVisualPhysics = function (name, config) {
        var element = this._elements.get(name);
        if (!(element instanceof ManagedVisualElement) || this._visualPhysics.has(name) || !config ||
            Object.entries(config).some(function (_a) {
                var key = _a[0], value = _a[1];
                return !['vx', 'vy', 'gravityX', 'gravityY', 'frictionX', 'frictionY', 'bounce', 'maxSpeedX', 'maxSpeedY', 'solidMask'].includes(key) || typeof value !== 'number' || !Number.isFinite(value);
            }) ||
            ['frictionX', 'frictionY', 'maxSpeedX', 'maxSpeedY'].some(function (key) { return config[key] !== undefined && config[key] < 0; }) ||
            (config.bounce !== undefined && (config.bounce < 0 || config.bounce > 1)) ||
            (config.solidMask !== undefined && (!Number.isSafeInteger(config.solidMask) || config.solidMask < 0 || config.solidMask > 0xffffffff)))
            throw new Error("Scene '".concat(this.Id, "': invalid visual physics owner '").concat(name, "'."));
        this._visualPhysics.set(name, { element: element, body: new KinematicBody(config), onFloor: false });
    };
    /** Sets selected velocity axes in logical pixels per second. */
    Scene.prototype.setVisualVelocity = function (name, vx, vy) {
        var _a;
        this.pruneVisualPhysics();
        var body = (_a = this._visualPhysics.get(name)) === null || _a === void 0 ? void 0 : _a.body;
        if (!body || (vx === undefined && vy === undefined) || (vx !== undefined && !Number.isFinite(vx)) || (vy !== undefined && !Number.isFinite(vy)))
            throw new Error("Scene '".concat(this.Id, "': unavailable visual body '").concat(name, "'."));
        if (vx !== undefined)
            body.vx = vx;
        if (vy !== undefined)
            body.vy = vy;
    };
    /** Applies an upward jump only after a prior fixed step reported a floor contact. */
    Scene.prototype.jumpVisualObject = function (name, speed) {
        this.pruneVisualPhysics();
        var binding = this._visualPhysics.get(name);
        if (!binding || !Number.isFinite(speed) || speed <= 0)
            throw new Error("Scene '".concat(this.Id, "': unavailable jump body '").concat(name, "'."));
        if (!binding.onFloor)
            return false;
        binding.body.vy = -speed;
        binding.onFloor = false;
        return true;
    };
    /** Read-only motion snapshot for code-owned rules and the Play inspector. */
    Scene.prototype.getVisualPhysics = function (name) {
        this.pruneVisualPhysics();
        var binding = this._visualPhysics.get(name);
        return binding ? { vx: binding.body.vx, vy: binding.body.vy, onFloor: binding.onFloor } : undefined;
    };
    Scene.prototype.pruneVisualPhysics = function () {
        for (var _i = 0, _a = Array.from(this._visualPhysics); _i < _a.length; _i++) {
            var _b = _a[_i], name_1 = _b[0], binding = _b[1];
            if (!this._elements.has(name_1) || this._elements.get(name_1) !== binding.element)
                this._visualPhysics.delete(name_1);
        }
    };
    Scene.prototype.pruneObjectVisualBehaviors = function () {
        for (var _i = 0, _a = Array.from(this._objectVisualBehaviors); _i < _a.length; _i++) {
            var _b = _a[_i], name_2 = _b[0], owned = _b[1];
            var current = this._elements.has(name_2) ? this._elements.get(name_2) : null;
            for (var _c = 0, _d = Array.from(owned); _c < _d.length; _c++) {
                var _e = _d[_c], id = _e[0], binding = _e[1];
                if (current !== binding.element) {
                    binding.runner.dispose();
                    owned.delete(id);
                }
            }
            if (!owned.size)
                this._objectVisualBehaviors.delete(name_2);
        }
    };
    /** @internal Called at the actual scene activation point by SceneManager. */
    Scene.prototype.activateVisualBehaviors = function () {
        if (this._visualBehaviorsActive)
            return;
        this._visualBehaviorsActive = true;
        for (var _i = 0, _a = Array.from(this._visualBehaviors.values()); _i < _a.length; _i++) {
            var runner = _a[_i];
            runner.enter();
        }
        this.pruneObjectVisualBehaviors();
        for (var _b = 0, _c = Array.from(this._objectVisualBehaviors.values()); _b < _c.length; _b++) {
            var owned = _c[_b];
            for (var _d = 0, _e = Array.from(owned.values()); _d < _e.length; _d++) {
                var runner = _e[_d].runner;
                runner.enter();
            }
        }
    };
    /** @internal Called on scene exit, game termination, and preview stop. */
    Scene.prototype.deactivateVisualBehaviors = function () {
        this._visualBehaviorsActive = false;
        for (var _i = 0, _a = Array.from(this._visualBehaviors.values()); _i < _a.length; _i++) {
            var runner = _a[_i];
            runner.leave();
        }
        for (var _b = 0, _c = Array.from(this._objectVisualBehaviors.values()); _b < _c.length; _b++) {
            var owned = _c[_b];
            for (var _d = 0, _e = Array.from(owned.values()); _d < _e.length; _d++) {
                var runner = _e[_d].runner;
                runner.leave();
            }
        }
    };
    /** @internal Runs inside Game.step, before authored onUpdate hooks. */
    Scene.prototype.tickVisualBehaviors = function (deltaSeconds) {
        if (!this._visualBehaviorsActive)
            return;
        this.pruneObjectVisualBehaviors();
        for (var _i = 0, _a = Array.from(this._visualBehaviors.values()); _i < _a.length; _i++) {
            var runner = _a[_i];
            if (!this._visualBehaviorsActive)
                break;
            runner.tick(deltaSeconds);
        }
        for (var _b = 0, _c = Array.from(this._objectVisualBehaviors.values()); _b < _c.length; _b++) {
            var owned = _c[_b];
            for (var _d = 0, _e = Array.from(owned.values()); _d < _e.length; _d++) {
                var runner = _e[_d].runner;
                if (!this._visualBehaviorsActive)
                    return;
                runner.tick(deltaSeconds);
            }
        }
    };
    /** @internal Captures post-movement frame contacts for delivery on the next fixed step. */
    Scene.prototype.captureVisualContacts = function () {
        if (!this._visualBehaviorsActive)
            return;
        this.pruneObjectVisualBehaviors();
        for (var _i = 0, _a = Array.from(this._visualBehaviors.values()); _i < _a.length; _i++) {
            var runner = _a[_i];
            if (!this._visualBehaviorsActive)
                break;
            runner.captureContacts();
        }
        for (var _b = 0, _c = Array.from(this._objectVisualBehaviors.values()); _b < _c.length; _b++) {
            var owned = _c[_b];
            for (var _d = 0, _e = Array.from(owned.values()); _d < _e.length; _d++) {
                var runner = _e[_d].runner;
                if (!this._visualBehaviorsActive)
                    return;
                runner.captureContacts();
            }
        }
    };
    /** @internal Disposes runners when the scene registration is removed. */
    Scene.prototype.disposeVisualBehaviors = function () {
        this.deactivateVisualBehaviors();
        for (var _i = 0, _a = Array.from(this._visualBehaviors.values()); _i < _a.length; _i++) {
            var runner = _a[_i];
            runner.dispose();
        }
        this._visualBehaviors.clear();
        for (var _b = 0, _c = Array.from(this._objectVisualBehaviors.values()); _b < _c.length; _b++) {
            var owned = _c[_b];
            for (var _d = 0, _e = Array.from(owned.values()); _d < _e.length; _d++) {
                var runner = _e[_d].runner;
                runner.dispose();
            }
        }
        this._objectVisualBehaviors.clear();
        this._visualPhysics.clear();
    };
    Object.defineProperty(Scene.prototype, "Map", {
        /** Scene-owned managed ground map, if attached by game code or generated registration. */
        get: function () { return this._map; },
        enumerable: false,
        configurable: true
    });
    /** Attaches a map before scene registration; replacing one releases its cached canvases. */
    Scene.prototype.setMap = function (map) {
        if (this._map && this._map !== map)
            this._map.dispose();
        this._map = map;
    };
    Object.defineProperty(Scene.prototype, "Camera", {
        /** Optional world camera for map and actor drawing in this scene. */
        get: function () { return this._camera; },
        enumerable: false,
        configurable: true
    });
    Scene.prototype.setCamera = function (camera) { this._camera = camera; };
    /** Picks a raised top or exposed face after converting logical screen pixels to world pixels. */
    Scene.prototype.pickMapSurface = function (screenX, screenY) {
        var _a, _b;
        if (!this._map)
            return null;
        var world = (_b = (_a = this._camera) === null || _a === void 0 ? void 0 : _a.screenToWorld({ x: screenX, y: screenY })) !== null && _b !== void 0 ? _b : { x: screenX, y: screenY };
        return this._map.pickSurface(world.x, world.y);
    };
    Scene.prototype.registerObjectDefinition = function (definition) {
        if (definition.schemaVersion !== 1 || this._objectDefinitions.has(definition.id) || !definition.footprint.length) {
            throw new Error("Invalid or duplicate managed object definition '".concat(definition.id, "'."));
        }
        this._objectDefinitions.set(definition.id, __assign(__assign({}, definition), { footprint: definition.footprint.map(function (cell) { return (__assign({}, cell)); }) }));
    };
    Scene.prototype.getObjectDefinition = function (id) { return this._objectDefinitions.get(id); };
    /** Current grid occupants, including cutout and interaction-only cells. */
    Scene.prototype.occupantsAt = function (col, row) {
        var _a;
        var occupants = [];
        for (var _i = 0, _b = this._elements.All; _i < _b.length; _i++) {
            var element = _b[_i];
            var placement = element.Config.gridPlacement;
            var definition = this._objectDefinitions.get((_a = element.Config.type) !== null && _a !== void 0 ? _a : '');
            if (!placement || !definition)
                continue;
            for (var _c = 0, _d = occupiedFootprintCells(placement, definition.footprint, placement.quarterTurns); _c < _d.length; _c++) {
                var cell = _d[_c];
                if (cell.col === col && cell.row === row)
                    occupants.push({ name: element.Config.name, solid: cell.solid, interaction: cell.interaction });
            }
        }
        return occupants;
    };
    /** Terrain plus explicit solid footprint cells. Physics boxes remain independent. */
    Scene.prototype.isCellTraversable = function (col, row, excludeElementName) {
        var _a;
        return !!((_a = this._map) === null || _a === void 0 ? void 0 : _a.isWalkable(col, row)) && !this.occupantsAt(col, row).some(function (item) { return item.solid && item.name !== excludeElementName; });
    };
    /** Move an indexed footprint by whole cells and keep its drawn anchor in sync. */
    Scene.prototype.tryMoveGridObject = function (name, dc, dr) {
        var _this = this;
        var _a;
        var element = this._elements.get(name), placement = element.Config.gridPlacement;
        var definition = this._objectDefinitions.get((_a = element.Config.type) !== null && _a !== void 0 ? _a : '');
        if (!this._map || !placement || !definition || !Number.isSafeInteger(dc) || !Number.isSafeInteger(dr)) {
            throw new Error("Grid movement needs a mapped, placed object and integer cell offset: ".concat(name));
        }
        var next = { col: placement.col + dc, row: placement.row + dr, quarterTurns: placement.quarterTurns };
        if (occupiedFootprintCells(next, definition.footprint, next.quarterTurns)
            .some(function (cell) { return !_this.isCellTraversable(cell.col, cell.row, name); }))
            return false;
        element.Config.gridPlacement = next;
        element.Config.pos = this._map.groundAnchor(next.col, next.row);
        return true;
    };
    /** Check an actor footprint against a nearby interaction-enabled footprint. */
    Scene.prototype.canInteractGrid = function (actorName, targetName) {
        var _a, _b;
        if (!this._map)
            throw new Error('Grid interaction needs a mapped scene.');
        var actor = this._elements.get(actorName), target = this._elements.get(targetName);
        var actorPlacement = actor.Config.gridPlacement, targetPlacement = target.Config.gridPlacement;
        var actorDefinition = this._objectDefinitions.get((_a = actor.Config.type) !== null && _a !== void 0 ? _a : '');
        var targetDefinition = this._objectDefinitions.get((_b = target.Config.type) !== null && _b !== void 0 ? _b : '');
        if (!actorPlacement || !targetPlacement || !actorDefinition || !targetDefinition) {
            throw new Error("Grid interaction needs placed managed objects: ".concat(actorName, ", ").concat(targetName));
        }
        var actorCells = occupiedFootprintCells(actorPlacement, actorDefinition.footprint, actorPlacement.quarterTurns);
        var targetCells = occupiedFootprintCells(targetPlacement, targetDefinition.footprint, targetPlacement.quarterTurns)
            .filter(function (cell) { return cell.interaction; });
        return actorCells.some(function (actorCell) { return targetCells.some(function (targetCell) {
            return Math.abs(actorCell.col - targetCell.col) + Math.abs(actorCell.row - targetCell.row) <= 1;
        }); });
    };
    /** Called when `SceneManager.switchTo` activates this scene. */
    Scene.prototype.onEnter = function (_game) { };
    /** Called when `SceneManager.switchTo` leaves this scene. */
    Scene.prototype.onExit = function (_game) { };
    /** Updates all elements in this scene. */
    Scene.prototype.onUpdate = function (game, timeDelta) {
        var _a;
        this._elements.update(game, timeDelta);
        this.pruneVisualPhysics();
        var _loop_1 = function (name_3, binding) {
            if (!this_1._elements.has(name_3) || this_1._elements.get(name_3) !== binding.element) {
                this_1._visualPhysics.delete(name_3);
                return "continue";
            }
            var solids = this_1._elements.All.filter(function (element) { var _a; return element !== binding.element && ((_a = element.Config.collisions) === null || _a === void 0 ? void 0 : _a.Active); });
            binding.onFloor = binding.body.step(binding.element, solids, timeDelta, this_1._visualCollision).onFloor;
        };
        var this_1 = this;
        for (var _i = 0, _b = Array.from(this._visualPhysics); _i < _b.length; _i++) {
            var _c = _b[_i], name_3 = _c[0], binding = _c[1];
            _loop_1(name_3, binding);
        }
        (_a = this._camera) === null || _a === void 0 ? void 0 : _a.update(timeDelta);
    };
    /** Draws all elements in this scene (depth-sorted when `Config.depthSort` is true). */
    Scene.prototype.onDraw = function (game, timeDelta) {
        if (this._camera)
            game.Viewport.beginCamera(this._camera);
        try {
            this.drawWorld(game, timeDelta);
        }
        finally {
            if (this._camera)
                game.Viewport.endCamera();
        }
    };
    Scene.prototype.drawWorld = function (game, timeDelta) {
        var _a, _b, _c, _d, _e;
        if ((_a = this._map) === null || _a === void 0 ? void 0 : _a.IsElevated) {
            var map_1 = this._map;
            var entries = [];
            var _loop_2 = function (row) {
                var _loop_4 = function (col) {
                    entries.push({ y: map_1.groundAnchor(col, row).y, rank: 0, id: "".concat(row.toString().padStart(8, '0'), ":").concat(col.toString().padStart(8, '0')),
                        draw: function () { return map_1.drawGroundCell(col, row, game.Viewport, game.Sprites); } });
                };
                for (var col = 0; col < map_1.Columns; col++) {
                    _loop_4(col);
                }
            };
            for (var row = 0; row < map_1.Rows; row++) {
                _loop_2(row);
            }
            var _loop_3 = function (element) {
                entries.push({ y: element.Config.gridPlacement
                        ? map_1.groundAnchor(element.Config.gridPlacement.col, element.Config.gridPlacement.row).y
                        : (_c = (_b = element.Config.pos) === null || _b === void 0 ? void 0 : _b.y) !== null && _c !== void 0 ? _c : 0,
                    rank: 1 + ((_d = element.Config.zIndex) !== null && _d !== void 0 ? _d : 0), id: element.Config.name,
                    draw: function () { return element.onDraw(game, timeDelta); } });
            };
            for (var _i = 0, _f = this._elements.All; _i < _f.length; _i++) {
                var element = _f[_i];
                _loop_3(element);
            }
            entries.sort(function (a, b) { return a.y - b.y || a.rank - b.rank || a.id.localeCompare(b.id); });
            for (var _g = 0, entries_1 = entries; _g < entries_1.length; _g++) {
                var entry = entries_1[_g];
                entry.draw();
            }
            map_1.drawForeground(game.Viewport, game.Sprites);
            return;
        }
        (_e = this._map) === null || _e === void 0 ? void 0 : _e.draw(game.Viewport, game.Sprites);
        if (this._config.depthSort) {
            this._elements.redrawSorted(game, timeDelta);
        }
        else {
            this._elements.redraw(game, timeDelta);
        }
    };
    return Scene;
}());

/** Current schema version produced by `SceneSerializer.serialize`. */
var SCENE_SCHEMA_VERSION = 2;
var DEFAULT_MIGRATIONS = {
    0: function (data) {
        var _a;
        return ({
            version: 1,
            id: (_a = data.id) !== null && _a !== void 0 ? _a : 'untitled',
            depthSort: Boolean(data.depthSort),
            metadata: data.metadata,
            elements: Array.isArray(data.elements)
                ? data.elements.map(function (el) {
                    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p;
                    return ({
                        name: (_a = el.name) !== null && _a !== void 0 ? _a : 'Unnamed Element',
                        type: (_b = el.type) !== null && _b !== void 0 ? _b : 'default',
                        parent: el.parent,
                        sprite: el.sprite,
                        pos: { x: (_d = (_c = el.pos) === null || _c === void 0 ? void 0 : _c.x) !== null && _d !== void 0 ? _d : 0, y: (_f = (_e = el.pos) === null || _e === void 0 ? void 0 : _e.y) !== null && _f !== void 0 ? _f : 0 },
                        size: {
                            width: (_h = (_g = el.size) === null || _g === void 0 ? void 0 : _g.width) !== null && _h !== void 0 ? _h : 10,
                            height: (_k = (_j = el.size) === null || _j === void 0 ? void 0 : _j.height) !== null && _k !== void 0 ? _k : 10,
                            scale: (_m = (_l = el.size) === null || _l === void 0 ? void 0 : _l.scale) !== null && _m !== void 0 ? _m : 1,
                        },
                        zIndex: (_o = el.zIndex) !== null && _o !== void 0 ? _o : 0,
                        state: (_p = el.state) !== null && _p !== void 0 ? _p : {},
                    });
                })
                : [],
        });
    },
    1: function (data) { return (__assign(__assign({}, data), { version: 2 })); },
};
/** Serializes and deserializes `Scene` instances with versioned schema migrations. */
var SceneSerializer = /** @class */ (function () {
    function SceneSerializer() {
    }
    /**
     * Populates a newly constructed, unregistered scene from authored data.
     * Validates identity, names, prefab types and parent chains before mutation.
     * Factories must not create external effects before scene entry.
     */
    SceneSerializer.populate = function (scene, raw, prefabs) {
        var _a, _b, _c;
        if (!raw || ![1, SCENE_SCHEMA_VERSION].includes(raw.version)) {
            throw new Error("Scene '".concat(scene.Id, "': authored data must use SceneSerializer v1 or v").concat(SCENE_SCHEMA_VERSION, "."));
        }
        var data = SceneSerializer.migrate(raw);
        if (data.id !== scene.Id || !Array.isArray(data.elements)) {
            throw new Error("Scene '".concat(scene.Id, "': authored data must have matching id and elements."));
        }
        var names = new Set(scene.Elements.All.map(function (element) { return element.Config.name; }));
        var parents = new Map();
        for (var _i = 0, _d = scene.Elements.All; _i < _d.length; _i++) {
            var element = _d[_i];
            parents.set(element.Config.name, element.Config.parent);
        }
        var _loop_1 = function (item) {
            if (!item || typeof item.name !== 'string' || !item.name || typeof item.type !== 'string' || !item.type) {
                throw new Error("Scene '".concat(scene.Id, "': element requires a name and prefab type."));
            }
            if (names.has(item.name))
                throw new Error("Scene '".concat(scene.Id, "': duplicate element '").concat(item.name, "'."));
            if (!prefabs.has(item.type))
                throw new Error("Scene '".concat(scene.Id, "': prefab '").concat(item.type, "' is not registered for '").concat(item.name, "'."));
            if (item.behaviorIds !== undefined && (!Array.isArray(item.behaviorIds) ||
                item.behaviorIds.some(function (id) { return typeof id !== 'string' || !/^[a-z][a-z0-9-]*$/.test(id); }) ||
                new Set(item.behaviorIds).size !== item.behaviorIds.length)) {
                throw new Error("Scene '".concat(scene.Id, "': invalid behavior IDs for '").concat(item.name, "'."));
            }
            if (item.visualPhysics !== undefined && (!item.visualPhysics || typeof item.visualPhysics !== 'object' || Array.isArray(item.visualPhysics) ||
                Object.entries(item.visualPhysics).some(function (_a) {
                    var key = _a[0], value = _a[1];
                    return !['vx', 'vy', 'gravityX', 'gravityY', 'frictionX', 'frictionY', 'bounce', 'maxSpeedX', 'maxSpeedY', 'solidMask'].includes(key) ||
                        typeof value !== 'number' || !Number.isFinite(value);
                }) ||
                ['frictionX', 'frictionY', 'maxSpeedX', 'maxSpeedY'].some(function (key) { var _a; return ((_a = item.visualPhysics) === null || _a === void 0 ? void 0 : _a[key]) !== undefined && item.visualPhysics[key] < 0; }) ||
                (item.visualPhysics.bounce !== undefined && (item.visualPhysics.bounce < 0 || item.visualPhysics.bounce > 1)) ||
                (item.visualPhysics.solidMask !== undefined && (!Number.isSafeInteger(item.visualPhysics.solidMask) || item.visualPhysics.solidMask < 0 || item.visualPhysics.solidMask > 0xffffffff)))) {
                throw new Error("Scene '".concat(scene.Id, "': invalid visual physics for '").concat(item.name, "'."));
            }
            if (!item.pos || !Number.isFinite(item.pos.x) || !Number.isFinite(item.pos.y) ||
                !item.size || !Number.isFinite(item.size.width) || !Number.isFinite(item.size.height) || !Number.isFinite(item.size.scale)) {
                throw new Error("Scene '".concat(scene.Id, "': invalid transform for '").concat(item.name, "'."));
            }
            if (item.spriteScale !== undefined && (!Number.isFinite(item.spriteScale) || item.spriteScale <= 0)) {
                throw new Error("Scene '".concat(scene.Id, "': invalid sprite scale for '").concat(item.name, "'."));
            }
            if (item.gridPlacement !== undefined) {
                var placement = item.gridPlacement;
                var definition = scene.getObjectDefinition(item.type);
                if (!scene.Map || !Number.isSafeInteger(placement === null || placement === void 0 ? void 0 : placement.col) || !Number.isSafeInteger(placement === null || placement === void 0 ? void 0 : placement.row) ||
                    ![0, 1, 2, 3].includes(placement === null || placement === void 0 ? void 0 : placement.quarterTurns) || placement.col < 0 || placement.row < 0 ||
                    placement.col >= scene.Map.Columns || placement.row >= scene.Map.Rows || ((_a = item.rotation) !== null && _a !== void 0 ? _a : 0) !== 0 || !definition) {
                    throw new Error("Scene '".concat(scene.Id, "': invalid grid placement for '").concat(item.name, "'."));
                }
                var cells = occupiedFootprintCells(placement, definition.footprint, placement.quarterTurns);
                if (cells.some(function (cell) { return cell.col < 0 || cell.row < 0 || cell.col >= scene.Map.Columns || cell.row >= scene.Map.Rows; })) {
                    throw new Error("Scene '".concat(scene.Id, "': footprint for '").concat(item.name, "' extends outside the map."));
                }
            }
            names.add(item.name);
            parents.set(item.name, item.parent);
        };
        for (var _e = 0, _f = data.elements; _e < _f.length; _e++) {
            var item = _f[_e];
            _loop_1(item);
        }
        for (var _g = 0, _h = Array.from(names); _g < _h.length; _g++) {
            var name_1 = _h[_g];
            var seen = new Set();
            var current = name_1;
            while (current) {
                if (!names.has(current))
                    throw new Error("Scene '".concat(scene.Id, "': missing parent '").concat(current, "' for '").concat(name_1, "'."));
                if (seen.has(current))
                    throw new Error("Scene '".concat(scene.Id, "': cyclic parent chain at '").concat(current, "'."));
                seen.add(current);
                current = parents.get(current);
            }
        }
        var created = data.elements.map(function (item) {
            var _a;
            return prefabs.create(item.type, scene.Logger, {
                name: item.name,
                type: item.type,
                parent: item.parent,
                behaviorIds: item.behaviorIds ? __spreadArray([], item.behaviorIds, true) : undefined,
                visualPhysics: item.visualPhysics ? __assign({}, item.visualPhysics) : undefined,
                sprite: item.sprite,
                spriteScale: item.spriteScale,
                pos: item.gridPlacement ? scene.Map.groundAnchor(item.gridPlacement.col, item.gridPlacement.row) : __assign({}, item.pos),
                gridPlacement: item.gridPlacement ? __assign({}, item.gridPlacement) : undefined,
                size: __assign({}, item.size),
                rotation: item.rotation,
                flipX: item.flipX,
                flipY: item.flipY,
                alpha: item.alpha,
                zIndex: item.zIndex,
            }, (_a = item.state) !== null && _a !== void 0 ? _a : {});
        });
        created.forEach(function (element, index) {
            var item = data.elements[index];
            if (!(element instanceof GameElement) || element.Config.name !== item.name || element.Config.type !== item.type || element.Config.parent !== item.parent) {
                throw new Error("Scene '".concat(scene.Id, "': prefab '").concat(item.type, "' returned an incompatible element for '").concat(item.name, "'."));
            }
        });
        var added = [];
        try {
            for (var _j = 0, created_1 = created; _j < created_1.length; _j++) {
                var element = created_1[_j];
                scene.Elements.add(element);
                added.push(element.Config.name);
            }
            scene.Config.depthSort = (_b = data.depthSort) !== null && _b !== void 0 ? _b : scene.Config.depthSort;
            scene.Config.metadata = (_c = data.metadata) !== null && _c !== void 0 ? _c : scene.Config.metadata;
        }
        catch (error) {
            for (var _k = 0, _l = added.reverse(); _k < _l.length; _k++) {
                var name_2 = _l[_k];
                scene.Elements.remove(name_2);
            }
            throw error;
        }
    };
    /**
     * Exports a `Scene` and its elements into a `SerializedScene` JSON payload.
     * @param scene - Scene instance to serialize.
     */
    SceneSerializer.serialize = function (scene) {
        return __assign(__assign({ version: SCENE_SCHEMA_VERSION, id: scene.Id, depthSort: Boolean(scene.Config.depthSort) }, (scene.Config.metadata ? { metadata: scene.Config.metadata } : {})), { elements: scene.Elements.All.map(function (el) {
                var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o;
                return (__assign(__assign(__assign(__assign(__assign(__assign(__assign(__assign(__assign(__assign(__assign(__assign(__assign({ name: el.Config.name, type: (_a = el.Config.type) !== null && _a !== void 0 ? _a : 'default' }, (el.Config.parent ? { parent: el.Config.parent } : {})), (((_b = el.Config.behaviorIds) === null || _b === void 0 ? void 0 : _b.length) ? { behaviorIds: __spreadArray([], el.Config.behaviorIds, true) } : {})), (el.Config.visualPhysics ? { visualPhysics: __assign({}, el.Config.visualPhysics) } : {})), (el.Config.sprite ? { sprite: el.Config.sprite } : {})), (el.Config.spriteScale !== undefined && el.Config.spriteScale !== 1 ? { spriteScale: el.Config.spriteScale } : {})), { pos: { x: (_d = (_c = el.Config.pos) === null || _c === void 0 ? void 0 : _c.x) !== null && _d !== void 0 ? _d : 0, y: (_f = (_e = el.Config.pos) === null || _e === void 0 ? void 0 : _e.y) !== null && _f !== void 0 ? _f : 0 }, size: {
                        width: (_h = (_g = el.Config.size) === null || _g === void 0 ? void 0 : _g.width) !== null && _h !== void 0 ? _h : 10,
                        height: (_k = (_j = el.Config.size) === null || _j === void 0 ? void 0 : _j.height) !== null && _k !== void 0 ? _k : 10,
                        scale: (_m = (_l = el.Config.size) === null || _l === void 0 ? void 0 : _l.scale) !== null && _m !== void 0 ? _m : 1,
                    } }), (el.Config.rotation !== undefined && el.Config.rotation !== 0 ? { rotation: el.Config.rotation } : {})), (el.Config.flipX ? { flipX: true } : {})), (el.Config.flipY ? { flipY: true } : {})), (el.Config.alpha !== undefined && el.Config.alpha !== 1 ? { alpha: el.Config.alpha } : {})), { zIndex: (_o = el.Config.zIndex) !== null && _o !== void 0 ? _o : 0 }), (el.Config.gridPlacement ? { gridPlacement: __assign({}, el.Config.gridPlacement) } : {})), { state: __assign({}, el.State) }));
            }) });
    };
    /**
     * Upgrades an older serialized scene payload to `SCENE_SCHEMA_VERSION`.
     * @param raw - Raw parsed JSON object.
     * @param customMigrations - Optional extra migration handlers keyed by source version.
     * @throws Error if a required migration step is missing or version exceeds `SCENE_SCHEMA_VERSION`.
     */
    SceneSerializer.migrate = function (raw, customMigrations) {
        if (customMigrations === void 0) { customMigrations = {}; }
        var migrations = __assign(__assign({}, DEFAULT_MIGRATIONS), customMigrations);
        var data = __assign({}, raw);
        var version = typeof data.version === 'number' ? data.version : 0;
        while (version < SCENE_SCHEMA_VERSION) {
            var step = migrations[version];
            if (!step) {
                throw new Error("No scene migration found for version ".concat(version, "."));
            }
            data = step(data);
            version = typeof data.version === 'number' ? data.version : version + 1;
        }
        if (version > SCENE_SCHEMA_VERSION) {
            throw new Error("Unsupported scene schema version ".concat(version, "."));
        }
        return data;
    };
    /**
     * Migrates and reconstructs a live `Scene` from raw JSON using `prefabs`.
     * @param raw - Raw parsed scene JSON object.
     * @param logger - Game logger instance.
     * @param prefabs - Registry mapping element `type` strings to factories.
     * @param customMigrations - Optional extra migration handlers keyed by source version.
     */
    SceneSerializer.deserialize = function (raw, logger, prefabs, customMigrations) {
        var _a;
        if (customMigrations === void 0) { customMigrations = {}; }
        var migrated = SceneSerializer.migrate(raw, customMigrations);
        var scene = new Scene(logger, {
            id: migrated.id,
            depthSort: migrated.depthSort,
            metadata: migrated.metadata,
        });
        for (var _i = 0, _b = migrated.elements; _i < _b.length; _i++) {
            var item = _b[_i];
            var config = __assign(__assign(__assign(__assign(__assign({ name: item.name, type: item.type, parent: item.parent, sprite: item.sprite, spriteScale: item.spriteScale, pos: item.gridPlacement && scene.Map ? scene.Map.groundAnchor(item.gridPlacement.col, item.gridPlacement.row) : { x: item.pos.x, y: item.pos.y }, gridPlacement: item.gridPlacement ? __assign({}, item.gridPlacement) : undefined, size: { width: item.size.width, height: item.size.height, scale: item.size.scale } }, (item.rotation !== undefined ? { rotation: item.rotation } : {})), (item.flipX !== undefined ? { flipX: item.flipX } : {})), (item.flipY !== undefined ? { flipY: item.flipY } : {})), (item.alpha !== undefined ? { alpha: item.alpha } : {})), { zIndex: item.zIndex });
            var el = prefabs.create(item.type, logger, config, (_a = item.state) !== null && _a !== void 0 ? _a : {});
            scene.Elements.add(el);
        }
        return scene;
    };
    return SceneSerializer;
}());

/** Grid-based 2D/isometric tilemap with chunked offscreen caching. */
var TileMap = /** @class */ (function () {
    /**
     * Creates a `TileMap`.
     * @param config - Grid dimensions, tile pixel size, orientation, and tile palette.
     */
    function TileMap(config) {
        var _a, _b, _c, _d, _e, _f, _g;
        this._layers = new Map();
        this._dirtyChunks = new Set();
        this._chunkCache = new Map();
        this._config = {
            columns: config.columns,
            rows: config.rows,
            tileWidth: config.tileWidth,
            tileHeight: config.tileHeight,
            orientation: (_a = config.orientation) !== null && _a !== void 0 ? _a : 'orthogonal',
            chunkSize: Math.max(1, (_b = config.chunkSize) !== null && _b !== void 0 ? _b : 16),
            tilePalette: __assign({}, ((_c = config.tilePalette) !== null && _c !== void 0 ? _c : {})),
            origin: { x: (_e = (_d = config.origin) === null || _d === void 0 ? void 0 : _d.x) !== null && _e !== void 0 ? _e : 0, y: (_g = (_f = config.origin) === null || _f === void 0 ? void 0 : _f.y) !== null && _g !== void 0 ? _g : 0 },
        };
    }
    Object.defineProperty(TileMap.prototype, "Config", {
        /** Resolved tilemap configuration. */
        get: function () {
            return this._config;
        },
        enumerable: false,
        configurable: true
    });
    /**
     * Adds a tile layer (sized `columns * rows`).
     * @param layer - Layer definition.
     * @throws Error if `layer.name` already exists or data length does not match `columns * rows`.
     */
    TileMap.prototype.addLayer = function (layer) {
        if (this._layers.has(layer.name)) {
            throw new Error("Tile layer '".concat(layer.name, "' already exists."));
        }
        var expected = this._config.columns * this._config.rows;
        if (layer.data.length !== expected) {
            throw new Error("Tile layer '".concat(layer.name, "' expected ").concat(expected, " cells, got ").concat(layer.data.length, "."));
        }
        this._layers.set(layer.name, __assign(__assign({ visible: true, alpha: 1 }, layer), { data: __spreadArray([], layer.data, true) }));
        this.invalidateAllChunks();
    };
    /**
     * Sets a tile ID at `(col, row)` in `layerName` and marks its cache chunk dirty.
     * @param layerName - Target layer name.
     * @param col - Zero-based column index.
     * @param row - Zero-based row index.
     * @param tileId - Tile ID (`0` or `null` clears the cell).
     */
    TileMap.prototype.setTile = function (layerName, col, row, tileId) {
        var layer = this._layers.get(layerName);
        if (!layer) {
            throw new Error("Tile layer '".concat(layerName, "' does not exist."));
        }
        if (col < 0 || col >= this._config.columns || row < 0 || row >= this._config.rows) {
            throw new RangeError("Tile coordinate (".concat(col, ", ").concat(row, ") is out of bounds."));
        }
        layer.data[row * this._config.columns + col] = tileId;
        var chunkX = Math.floor(col / this._config.chunkSize);
        var chunkY = Math.floor(row / this._config.chunkSize);
        this._dirtyChunks.add("".concat(layerName, ":").concat(chunkX, ":").concat(chunkY));
    };
    /**
     * Returns the tile ID at `(col, row)` in `layerName`, or `null` if out of bounds.
     */
    TileMap.prototype.getTile = function (layerName, col, row) {
        var _a;
        var layer = this._layers.get(layerName);
        if (!layer) {
            throw new Error("Tile layer '".concat(layerName, "' does not exist."));
        }
        if (col < 0 || col >= this._config.columns || row < 0 || row >= this._config.rows) {
            return null;
        }
        return (_a = layer.data[row * this._config.columns + col]) !== null && _a !== void 0 ? _a : null;
    };
    /**
     * Converts a tile grid `(col, row)` into world pixel coordinates.
     */
    TileMap.prototype.tileToWorld = function (col, row) {
        if (this._config.orientation === 'isometric') {
            var projected = worldToIso(col, row, 0, {
                tileWidth: this._config.tileWidth,
                tileHeight: this._config.tileHeight,
            });
            return { x: projected.x + this._config.origin.x, y: projected.y + this._config.origin.y };
        }
        return {
            x: this._config.origin.x + col * this._config.tileWidth,
            y: this._config.origin.y + row * this._config.tileHeight,
        };
    };
    /**
     * Converts world pixel coordinates into integer tile grid `(x: col, y: row)`.
     */
    TileMap.prototype.worldToTile = function (worldX, worldY) {
        if (this._config.orientation === 'isometric') {
            var w = isoToWorld(worldX - this._config.origin.x, worldY - this._config.origin.y, {
                tileWidth: this._config.tileWidth,
                tileHeight: this._config.tileHeight,
            });
            return { x: Math.floor(w.x), y: Math.floor(w.y) };
        }
        return {
            x: Math.floor((worldX - this._config.origin.x) / this._config.tileWidth),
            y: Math.floor((worldY - this._config.origin.y) / this._config.tileHeight),
        };
    };
    /** Invalidates all cached offscreen chunks so they rebuild on next `draw`. */
    TileMap.prototype.invalidateAllChunks = function () {
        this._chunkCache.clear();
        this._dirtyChunks.clear();
    };
    /**
     * Draws all visible tile layers onto `viewport`, culling orthogonal chunks when `camera` is provided.
     * @param viewport - Target `GameViewport`.
     * @param sprites - `SpriteManager` used to resolve tile palette sprite IDs.
     * @param camera - Optional `Camera2D` for visibility culling.
     */
    TileMap.prototype.draw = function (viewport, sprites, camera) {
        var _a;
        var ctx = viewport.Canvas2DContext;
        var layers = Array.from(this._layers.values());
        for (var i = 0; i < layers.length; i += 1) {
            var layer = layers[i];
            if (layer.visible === false) {
                continue;
            }
            var prevAlpha = ctx.globalAlpha;
            ctx.globalAlpha = (_a = layer.alpha) !== null && _a !== void 0 ? _a : 1;
            if (!viewport.NativeSurface && this._config.orientation === 'orthogonal' && typeof document !== 'undefined') {
                this.drawOrthogonalChunked(ctx, layer, sprites, camera);
            }
            else {
                this.drawDirect(ctx, layer, sprites, camera);
            }
            ctx.globalAlpha = prevAlpha;
        }
    };
    TileMap.prototype.drawTileToContext = function (ctx, tileId, dx, dy, sprites) {
        var _a, _b;
        if (tileId === null || tileId === 0 || tileId === '') {
            return true;
        }
        var spriteKey = (_a = this._config.tilePalette[String(tileId)]) !== null && _a !== void 0 ? _a : String(tileId);
        if (sprites.hasSprite(spriteKey)) {
            var sprite = sprites.getSprite(spriteKey);
            var img_1 = sprites.getSource(sprite.source);
            if (img_1) {
                var _c = sprite.spriteCoordinates, sx = _c.x, sy = _c.y, sw = _c.width, sh = _c.height;
                var scale = (_b = sprite.scale) !== null && _b !== void 0 ? _b : 1;
                ctx.drawImage(img_1, sx, sy, sw, sh, dx + sprite.renderOffset.x, dy + sprite.renderOffset.y, sw * scale, sh * scale);
                return true;
            }
            return false;
        }
        var img = sprites.getSource(spriteKey);
        if (img) {
            ctx.drawImage(img, dx, dy, this._config.tileWidth, this._config.tileHeight);
            return true;
        }
        return false;
    };
    TileMap.prototype.drawDirect = function (ctx, layer, sprites, camera) {
        for (var row = 0; row < this._config.rows; row += 1) {
            for (var col = 0; col < this._config.columns; col += 1) {
                var tileId = layer.data[row * this._config.columns + col];
                if (tileId === null || tileId === 0 || tileId === '') {
                    continue;
                }
                var pos = this.tileToWorld(col, row);
                var drawX = this._config.orientation === 'isometric' ? pos.x - this._config.tileWidth / 2 : pos.x;
                if (camera &&
                    !camera.isVisible({
                        x: drawX,
                        y: pos.y,
                        width: this._config.tileWidth,
                        height: this._config.tileHeight,
                    })) {
                    continue;
                }
                this.drawTileToContext(ctx, tileId, drawX, pos.y, sprites);
            }
        }
    };
    TileMap.prototype.drawOrthogonalChunked = function (ctx, layer, sprites, camera) {
        var cs = this._config.chunkSize;
        var chunksX = Math.ceil(this._config.columns / cs);
        var chunksY = Math.ceil(this._config.rows / cs);
        var chunkPixelW = cs * this._config.tileWidth;
        var chunkPixelH = cs * this._config.tileHeight;
        for (var cy = 0; cy < chunksY; cy += 1) {
            for (var cx = 0; cx < chunksX; cx += 1) {
                var worldX = this._config.origin.x + cx * chunkPixelW;
                var worldY = this._config.origin.y + cy * chunkPixelH;
                if (camera &&
                    !camera.isVisible({ x: worldX, y: worldY, width: chunkPixelW, height: chunkPixelH })) {
                    continue;
                }
                var key = "".concat(layer.name, ":").concat(cx, ":").concat(cy);
                var chunkCanvas = this._chunkCache.get(key);
                if (!chunkCanvas || this._dirtyChunks.has(key)) {
                    chunkCanvas = chunkCanvas !== null && chunkCanvas !== void 0 ? chunkCanvas : document.createElement('canvas');
                    chunkCanvas.width = chunkPixelW;
                    chunkCanvas.height = chunkPixelH;
                    var chunkCtx = chunkCanvas.getContext('2d');
                    var allSpritesReady = true;
                    if (chunkCtx) {
                        chunkCtx.clearRect(0, 0, chunkPixelW, chunkPixelH);
                        var startCol = cx * cs;
                        var startRow = cy * cs;
                        var endCol = Math.min(this._config.columns, startCol + cs);
                        var endRow = Math.min(this._config.rows, startRow + cs);
                        for (var r = startRow; r < endRow; r += 1) {
                            for (var c = startCol; c < endCol; c += 1) {
                                var tileId = layer.data[r * this._config.columns + c];
                                var drawn = this.drawTileToContext(chunkCtx, tileId, (c - startCol) * this._config.tileWidth, (r - startRow) * this._config.tileHeight, sprites);
                                if (!drawn)
                                    allSpritesReady = false;
                            }
                        }
                    }
                    if (allSpritesReady) {
                        this._chunkCache.set(key, chunkCanvas);
                        this._dirtyChunks.delete(key);
                    }
                }
                ctx.drawImage(chunkCanvas, worldX, worldY);
            }
        }
    };
    /**
     * Returns `true` if `(col, row)` in `layerName` is not in `solidTileIds` (useful with `GridPathfinder.findPath`).
     */
    TileMap.prototype.isWalkable = function (layerName, col, row, solidTileIds) {
        if (solidTileIds === void 0) { solidTileIds = [1]; }
        var val = this.getTile(layerName, col, row);
        if (val === null || val === 0 || val === '')
            return true;
        return !solidTileIds.includes(val);
    };
    /**
     * Imports a Tiled JSON (`.tmj`) map into a `TileMap` instance.
     * @param tiledJson - Parsed Tiled JSON object (`width`, `height`, `tilewidth`, `tileheight`, `layers`).
     * @param tilePalette - Optional mapping from Tiled GID strings to registered sprite/source IDs.
     */
    TileMap.fromTiled = function (tiledJson, tilePalette) {
        var _a, _b, _c, _d, _e;
        if (tilePalette === void 0) { tilePalette = {}; }
        var columns = Number((_a = tiledJson.width) !== null && _a !== void 0 ? _a : 0);
        var rows = Number((_b = tiledJson.height) !== null && _b !== void 0 ? _b : 0);
        var tileWidth = Number((_c = tiledJson.tilewidth) !== null && _c !== void 0 ? _c : 32);
        var tileHeight = Number((_d = tiledJson.tileheight) !== null && _d !== void 0 ? _d : 32);
        if (columns <= 0 || rows <= 0 || tileWidth <= 0 || tileHeight <= 0) {
            throw new Error('Invalid Tiled JSON: positive width, height, tilewidth, and tileheight are required.');
        }
        var orientation = tiledJson.orientation === 'isometric' ? 'isometric' : 'orthogonal';
        var map = new TileMap({ columns: columns, rows: rows, tileWidth: tileWidth, tileHeight: tileHeight, orientation: orientation, tilePalette: tilePalette });
        var layers = Array.isArray(tiledJson.layers) ? tiledJson.layers : [];
        for (var i = 0; i < layers.length; i += 1) {
            var layer = layers[i];
            if ((layer === null || layer === void 0 ? void 0 : layer.type) !== 'tilelayer' || !Array.isArray(layer.data))
                continue;
            map.addLayer({
                name: String((_e = layer.name) !== null && _e !== void 0 ? _e : "layer_".concat(i)),
                data: layer.data.map(function (gid) { return (typeof gid === 'number' ? gid : 0); }),
                visible: layer.visible !== false,
                alpha: typeof layer.opacity === 'number' ? layer.opacity : 1,
            });
        }
        return map;
    };
    /**
     * Imports a single LDtk level JSON object into an orthogonal `TileMap` instance.
     * Supports both `gridTiles` and `intGridCsv` layers (ordered bottom-to-top).
     */
    TileMap.fromLDtk = function (ldtkLevel, tilePalette) {
        var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k;
        if (tilePalette === void 0) { tilePalette = {}; }
        var rawLayers = Array.isArray(ldtkLevel.layerInstances) ? ldtkLevel.layerInstances : [];
        // LDtk stores layerInstances top-to-bottom; reverse so base layers draw first
        var ordered = __spreadArray([], rawLayers, true).reverse();
        var firstGrid = ordered.find(function (l) { return (l === null || l === void 0 ? void 0 : l.__cWid) > 0 && (l === null || l === void 0 ? void 0 : l.__cHei) > 0 && (l === null || l === void 0 ? void 0 : l.__gridSize) > 0; });
        var tileSize = Number((_a = firstGrid === null || firstGrid === void 0 ? void 0 : firstGrid.__gridSize) !== null && _a !== void 0 ? _a : 16);
        var columns = Number((_b = firstGrid === null || firstGrid === void 0 ? void 0 : firstGrid.__cWid) !== null && _b !== void 0 ? _b : Math.max(1, Math.floor(Number((_c = ldtkLevel.pxWid) !== null && _c !== void 0 ? _c : tileSize) / tileSize)));
        var rows = Number((_d = firstGrid === null || firstGrid === void 0 ? void 0 : firstGrid.__cHei) !== null && _d !== void 0 ? _d : Math.max(1, Math.floor(Number((_e = ldtkLevel.pxHei) !== null && _e !== void 0 ? _e : tileSize) / tileSize)));
        var map = new TileMap({
            columns: columns,
            rows: rows,
            tileWidth: tileSize,
            tileHeight: tileSize,
            orientation: 'orthogonal',
            tilePalette: tilePalette,
        });
        for (var i = 0; i < ordered.length; i += 1) {
            var l = ordered[i];
            if (!l)
                continue;
            var layerW = Number((_f = l.__cWid) !== null && _f !== void 0 ? _f : columns);
            var layerH = Number((_g = l.__cHei) !== null && _g !== void 0 ? _g : rows);
            var gridSize = Number((_h = l.__gridSize) !== null && _h !== void 0 ? _h : tileSize);
            var data = new Array(columns * rows).fill(0);
            if (Array.isArray(l.gridTiles) && l.gridTiles.length > 0) {
                for (var t = 0; t < l.gridTiles.length; t += 1) {
                    var tile = l.gridTiles[t];
                    if (!Array.isArray(tile === null || tile === void 0 ? void 0 : tile.px))
                        continue;
                    var col = Math.floor(tile.px[0] / gridSize);
                    var row = Math.floor(tile.px[1] / gridSize);
                    if (col >= 0 && col < columns && row >= 0 && row < rows) {
                        data[row * columns + col] = typeof tile.t === 'number' ? tile.t + 1 : 1;
                    }
                }
            }
            else if (Array.isArray(l.intGridCsv) && l.intGridCsv.length > 0) {
                for (var r = 0; r < Math.min(rows, layerH); r += 1) {
                    for (var c = 0; c < Math.min(columns, layerW); c += 1) {
                        data[r * columns + c] = Number((_j = l.intGridCsv[r * layerW + c]) !== null && _j !== void 0 ? _j : 0);
                    }
                }
            }
            else {
                continue;
            }
            map.addLayer({
                name: String((_k = l.__identifier) !== null && _k !== void 0 ? _k : "layer_".concat(i)),
                data: data,
                visible: l.visible !== false,
                alpha: typeof l.opacity === 'number' ? l.opacity : 1,
            });
        }
        return map;
    };
    return TileMap;
}());

/** A scene-owned map with tile drawing and explicit solid-tile walkability. */
var ManagedTileMap = /** @class */ (function () {
    function ManagedTileMap(data) {
        var _a, _b;
        this.definitions = new Map();
        if (![1, 2].includes(data.schemaVersion) || !Number.isInteger(data.columns) || data.columns <= 0 || !Number.isInteger(data.rows) || data.rows <= 0 || !Number.isFinite((_a = data.origin) === null || _a === void 0 ? void 0 : _a.x) || !Number.isFinite((_b = data.origin) === null || _b === void 0 ? void 0 : _b.y)) {
            throw new Error("Invalid managed map '".concat(data.id, "'."));
        }
        if (data.schemaVersion === 2)
            validateElevatedGridGeometry(data);
        this.Id = data.id;
        this.elevated = data.schemaVersion === 2 ? __assign(__assign({}, data), { elevationSteps: __spreadArray([], data.elevationSteps, true) }) : null;
        this.layers = data.layers.map(function (layer) { return (__assign(__assign({}, layer), { data: __spreadArray([], layer.data, true) })); });
        var tilePalette = Object.create(null);
        for (var _i = 0, _c = data.palette; _i < _c.length; _i++) {
            var tile = _c[_i];
            if (this.definitions.has(tile.id))
                throw new Error("Map '".concat(data.id, "' has duplicate tile '").concat(tile.id, "'."));
            this.definitions.set(tile.id, __assign({}, tile));
            tilePalette[tile.id] = tile.sprite;
        }
        this.TileMap = new TileMap({ columns: data.columns, rows: data.rows, tileWidth: data.tileWidth, tileHeight: data.tileHeight,
            orientation: data.orientation, origin: data.origin, tilePalette: tilePalette });
        for (var _d = 0, _e = this.layers; _d < _e.length; _d++) {
            var layer = _e[_d];
            this.TileMap.addLayer({ name: layer.id, data: layer.data, visible: layer.visible, alpha: layer.alpha });
        }
    }
    ManagedTileMap.prototype.tileToWorld = function (col, row) { return this.elevated ? raisedTopVertex(this.elevated, col, row) : this.TileMap.tileToWorld(col, row); };
    ManagedTileMap.prototype.worldToTile = function (x, y) {
        var cell = this.elevated ? pickRaisedTopCell(this.elevated, x, y) : null;
        return cell ? { x: cell.col, y: cell.row } : this.TileMap.worldToTile(x, y);
    };
    /** Raised top hit, or null outside every visible top. World pixels are expected. */
    ManagedTileMap.prototype.pickTopCell = function (x, y) { return this.elevated ? pickRaisedTopCell(this.elevated, x, y) : null; };
    /** Identifies visible top or exposed west/east face for editor inspection. */
    ManagedTileMap.prototype.pickSurface = function (x, y) { return this.elevated ? pickRaisedSurface(this.elevated, x, y) : null; };
    /** World-pixel pivot for an actor anchored to a grid cell. */
    ManagedTileMap.prototype.groundAnchor = function (col, row) {
        if (this.elevated)
            return raisedGroundAnchor(this.elevated, col, row);
        var top = this.TileMap.tileToWorld(col, row);
        return { x: top.x + (this.TileMap.Config.orientation === 'orthogonal' ? this.TileMap.Config.tileWidth / 2 : 0), y: top.y + this.TileMap.Config.tileHeight / 2 };
    };
    Object.defineProperty(ManagedTileMap.prototype, "IsElevated", {
        get: function () { return this.elevated !== null; },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(ManagedTileMap.prototype, "Columns", {
        get: function () { return this.TileMap.Config.columns; },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(ManagedTileMap.prototype, "Rows", {
        get: function () { return this.TileMap.Config.rows; },
        enumerable: false,
        configurable: true
    });
    ManagedTileMap.prototype.getTile = function (layerId, col, row) {
        var tile = this.TileMap.getTile(layerId, col, row);
        return typeof tile === 'string' ? tile : null;
    };
    ManagedTileMap.prototype.isWalkable = function (col, row) {
        var _this = this;
        if (!Number.isInteger(col) || !Number.isInteger(row) || col < 0 || row < 0 || col >= this.TileMap.Config.columns || row >= this.TileMap.Config.rows)
            return false;
        return !this.layers.some(function (layer) { var _a, _b; return layer.collisionEnabled && ((_b = _this.definitions.get((_a = _this.getTile(layer.id, col, row)) !== null && _a !== void 0 ? _a : '')) === null || _b === void 0 ? void 0 : _b.solid) === true; });
    };
    ManagedTileMap.prototype.draw = function (viewport, sprites, camera) {
        if (!this.elevated) {
            this.TileMap.draw(viewport, sprites, camera);
            return;
        }
        for (var row = 0; row < this.Rows; row++)
            for (var col = 0; col < this.Columns; col++)
                this.drawGroundCell(col, row, viewport, sprites);
        this.drawForeground(viewport, sprites);
    };
    /** Draws one raised ground cell; scene depth passes may interleave actors. */
    ManagedTileMap.prototype.drawGroundCell = function (col, row, viewport, sprites) {
        var _a;
        if (!this.elevated)
            return;
        var top = raisedTopVertex(this.elevated, col, row);
        var ctx = viewport.Canvas2DContext;
        var _b = this.elevated, width = _b.tileWidth, height = _b.tileHeight, orientation = _b.orientation;
        var x = top.x - (orientation === 'isometric' ? width / 2 : 0);
        this.drawFaces(col, row, viewport, sprites);
        for (var _i = 0, _c = this.layers; _i < _c.length; _i++) {
            var layer = _c[_i];
            if (!layer.visible || layer.pass === 'foreground')
                continue;
            var tile = this.definitions.get((_a = layer.data[row * this.Columns + col]) !== null && _a !== void 0 ? _a : '');
            if (!tile)
                continue;
            var alpha = ctx.globalAlpha;
            ctx.globalAlpha *= layer.alpha;
            this.drawSprite(tile.sprite, x, top.y, width, height, ctx, sprites);
            ctx.globalAlpha = alpha;
        }
    };
    ManagedTileMap.prototype.drawForeground = function (viewport, sprites) {
        var _a;
        if (!this.elevated)
            return;
        var ctx = viewport.Canvas2DContext;
        for (var _i = 0, _b = this.layers; _i < _b.length; _i++) {
            var layer = _b[_i];
            if (!layer.visible || layer.pass !== 'foreground')
                continue;
            var alpha = ctx.globalAlpha;
            ctx.globalAlpha *= layer.alpha;
            for (var row = 0; row < this.Rows; row++)
                for (var col = 0; col < this.Columns; col++) {
                    var tile = this.definitions.get((_a = layer.data[row * this.Columns + col]) !== null && _a !== void 0 ? _a : '');
                    if (!tile)
                        continue;
                    var top_1 = raisedTopVertex(this.elevated, col, row);
                    this.drawSprite(tile.sprite, top_1.x - (this.elevated.orientation === 'isometric' ? this.elevated.tileWidth / 2 : 0), top_1.y, this.elevated.tileWidth, this.elevated.tileHeight, ctx, sprites);
                }
            ctx.globalAlpha = alpha;
        }
    };
    ManagedTileMap.prototype.drawFaces = function (col, row, viewport, sprites) {
        var grid = this.elevated;
        if (!grid || grid.orientation !== 'isometric' || !grid.cliffFaceFrames)
            return;
        var top = raisedTopVertex(grid, col, row);
        var height = grid.elevationSteps[row * grid.columns + col];
        var ctx = viewport.Canvas2DContext;
        for (var _i = 0, _a = [['west', col - 1, row], ['east', col, row + 1]]; _i < _a.length; _i++) {
            var _b = _a[_i], side = _b[0], neighborCol = _b[1], neighborRow = _b[2];
            var frame = grid.cliffFaceFrames[side];
            if (!frame)
                continue;
            var neighbor = neighborCol < 0 || neighborRow >= grid.rows ? 0 : grid.elevationSteps[neighborRow * grid.columns + neighborCol];
            var faceHeight = (height - neighbor) * grid.elevationStepPixels;
            if (faceHeight <= 0)
                continue;
            var startX = side === 'west' ? top.x - grid.tileWidth / 2 : top.x;
            var startY = side === 'west' ? top.y + grid.tileHeight / 2 : top.y + grid.tileHeight;
            var endY = side === 'west' ? top.y + grid.tileHeight : top.y + grid.tileHeight / 2;
            ctx.save();
            ctx.beginPath();
            ctx.moveTo(startX, startY);
            ctx.lineTo(startX + grid.tileWidth / 2, endY);
            ctx.lineTo(startX + grid.tileWidth / 2, endY + faceHeight);
            ctx.lineTo(startX, startY + faceHeight);
            ctx.closePath();
            ctx.clip();
            this.drawSprite(frame, startX, Math.min(startY, endY), grid.tileWidth / 2, grid.tileHeight / 2 + faceHeight, ctx, sprites);
            ctx.restore();
        }
    };
    ManagedTileMap.prototype.drawSprite = function (key, x, y, width, height, ctx, sprites) {
        var _a, _b;
        if (sprites.hasSprite(key)) {
            var sprite = sprites.getSprite(key);
            var image_1 = sprites.getSource(sprite.source);
            if (!image_1)
                return;
            var _c = sprite.spriteCoordinates, sx = _c.x, sy = _c.y, sw = _c.width, sh = _c.height;
            ctx.drawImage(image_1, sx, sy, sw, sh, x + sprite.renderOffset.x, y + sprite.renderOffset.y, sw * ((_a = sprite.scale) !== null && _a !== void 0 ? _a : 1), sh * ((_b = sprite.scale) !== null && _b !== void 0 ? _b : 1));
            return;
        }
        var image = sprites.getSource(key);
        if (image)
            ctx.drawImage(image, x, y, width, height);
    };
    /** Releases cached canvases; the map can rebuild them on its next draw. */
    ManagedTileMap.prototype.dispose = function () { this.TileMap.invalidateAllChunks(); };
    return ManagedTileMap;
}());

// A background browser window may change activeElement without firing a focus event.
var focusOwners = new WeakMap();
function focusControl(element) {
    var _a;
    element.focus();
    if (element.ownerDocument.activeElement === element) {
        var owner = element.closest('[data-maverick-node]');
        if (owner)
            (_a = focusOwners.get(owner)) === null || _a === void 0 ? void 0 : _a();
    }
}
var modalHosts = new WeakMap();
function setHostModal(host, entry, active) {
    var state = modalHosts.get(host);
    if (!state) {
        state = { roots: [], original: new Map() };
        modalHosts.set(host, state);
    }
    var index = state.roots.indexOf(entry);
    var wasTop = index >= 0 && index === state.roots.length - 1;
    if (active)
        state.roots.push(entry);
    else if (index >= 0) {
        state.roots.splice(index, 1);
        var next = state.roots[index];
        if (next && entry.root.contains(next.previous))
            next.previous = entry.previous;
        state.original.delete(entry.root);
    }
    for (var _i = 0, _a = Array.from(host.children); _i < _a.length; _i++) {
        var child = _a[_i];
        if (!state.original.has(child))
            state.original.set(child, child.inert);
        child.inert = state.roots.length ? child !== state.roots[state.roots.length - 1].root : state.original.get(child);
    }
    if (!state.roots.length)
        modalHosts.delete(host);
    return wasTop;
}
/** Connects a mounted managed layout to native browser controls for assistive technology. */
function mountManagedUIAccessibility(game, layout, mounted, host) {
    var _a, _b, _c, _d;
    var document = host.ownerDocument;
    var root = document.createElement('section');
    root.setAttribute('aria-label', layout.id);
    if (layout.modal) {
        root.tabIndex = -1;
        root.setAttribute('role', 'dialog');
        root.setAttribute('aria-modal', 'true');
    }
    var elements = new Map();
    var previouslyFocused = document.activeElement instanceof ((_b = (_a = document.defaultView) === null || _a === void 0 ? void 0 : _a.HTMLElement) !== null && _b !== void 0 ? _b : HTMLElement) ? document.activeElement : null;
    var entry = { root: root, previous: previouslyFocused };
    var disposed = false;
    var parents = new Map();
    for (var _i = 0, _e = layout.nodes; _i < _e.length; _i++) {
        var item = _e[_i];
        if (item.type === 'scroll') {
            for (var _f = 0, _g = (_c = item.children) !== null && _c !== void 0 ? _c : []; _f < _g.length; _f++) {
                var child = _g[_f];
                parents.set(child, mounted.nodes.get(item.id));
            }
        }
    }
    var childIds = new Set(layout.nodes.filter(function (item) { return item.type === 'scroll'; }).flatMap(function (item) { var _a; return (_a = item.children) !== null && _a !== void 0 ? _a : []; }));
    var make = function (id) {
        var _a;
        var item = layout.nodes.find(function (value) { return value.id === id; });
        var node = mounted.nodes.get(id);
        var parent = parents.get(id);
        var acceptsInput = function () { return !disposed && !root.inert && node.enabled && node.visible &&
            (!parent || (parent.enabled && parent.visible)); };
        var element;
        if (node instanceof UIButton) {
            var button = document.createElement('button');
            button.type = 'button';
            button.addEventListener('click', function () { var _a; if (acceptsInput())
                (_a = node.onClick) === null || _a === void 0 ? void 0 : _a.call(node); });
            element = button;
        }
        else if (node instanceof UICheckbox) {
            var input_1 = document.createElement('input');
            input_1.type = 'checkbox';
            input_1.addEventListener('change', function () { if (acceptsInput() && input_1.checked !== node.checked)
                node.onClick(); });
            element = input_1;
        }
        else if (node instanceof UISlider) {
            var input_2 = document.createElement('input');
            input_2.type = 'range';
            input_2.addEventListener('input', function () { if (acceptsInput())
                node.Value = Number(input_2.value); });
            element = input_2;
        }
        else if (node instanceof UITextInput) {
            var input_3 = document.createElement('input');
            input_3.type = 'text';
            input_3.addEventListener('input', function () { var _a; if (acceptsInput() && node.value !== input_3.value) {
                node.value = input_3.value.slice(0, node.maxLength);
                (_a = node.onChange) === null || _a === void 0 ? void 0 : _a.call(node, node.value);
            } });
            element = input_3;
        }
        else if (node instanceof UIProgressBar)
            element = document.createElement('progress');
        else if (node instanceof UIDialogBox) {
            var dialog_1 = document.createElement('div');
            dialog_1.setAttribute('role', 'group');
            var text = document.createElement('p');
            text.dataset.dialogText = 'true';
            dialog_1.append(text);
            var advance = document.createElement('button');
            advance.type = 'button';
            advance.textContent = 'Continue';
            advance.addEventListener('click', function () { if (acceptsInput())
                node.skipOrAdvance(); });
            dialog_1.append(advance);
            node.choices.forEach(function (choice, index) { var button = document.createElement('button'); button.type = 'button'; button.textContent = choice.label; button.addEventListener('click', function () { if (acceptsInput())
                node.selectChoice(index); }); dialog_1.append(button); });
            element = dialog_1;
        }
        else if (node instanceof UILabel)
            element = document.createElement('p');
        else {
            element = document.createElement('div');
            if (node instanceof UIScrollView) {
                element.setAttribute('role', 'region');
                element.tabIndex = 0;
                for (var _i = 0, _b = (_a = item.children) !== null && _a !== void 0 ? _a : []; _i < _b.length; _i++) {
                    var child = _b[_i];
                    element.append(make(child));
                }
            }
        }
        elements.set(id, element);
        element.dataset.maverickNode = id;
        if (item.focusOrder !== undefined && (node instanceof UIButton || node instanceof UICheckbox || node instanceof UISlider || node instanceof UITextInput || node instanceof UIScrollView))
            element.tabIndex = item.focusOrder + 1;
        var activate = function () { if (acceptsInput())
            game.UI.setFocus(node); };
        focusOwners.set(element, activate);
        element.addEventListener(node instanceof UIDialogBox ? 'focusin' : 'focus', activate);
        if (node instanceof UIScrollView) {
            element.addEventListener('keydown', function (event) {
                var _a;
                if (event.target === element && acceptsInput() && ((_a = node.onKeyDown) === null || _a === void 0 ? void 0 : _a.call(node, event.key)))
                    event.preventDefault();
            });
        }
        return element;
    };
    for (var _h = 0, _j = layout.nodes; _h < _j.length; _h++) {
        var item = _j[_h];
        if (!childIds.has(item.id))
            root.append(make(item.id));
    }
    host.append(root);
    if (layout.modal)
        setHostModal(host, entry, true);
    else if (modalHosts.has(host)) {
        modalHosts.get(host).original.set(root, root.inert);
        root.inert = true;
    }
    var focusTargets = function () {
        var candidates = Array.from(root.querySelectorAll('button:not([disabled]),input:not([disabled]),[tabindex]')).filter(function (element) { return element.tabIndex >= 0 && !element.matches(':disabled') && !element.closest('[hidden],[inert]'); });
        candidates.sort(function (a, b) { return (a.tabIndex > 0 ? a.tabIndex : Number.MAX_SAFE_INTEGER) - (b.tabIndex > 0 ? b.tabIndex : Number.MAX_SAFE_INTEGER); });
        return candidates;
    };
    var trapFocus = function (event) {
        if (!layout.modal || root.inert || event.key !== 'Tab')
            return;
        var candidates = focusTargets();
        if (!candidates.length) {
            event.preventDefault();
            root.focus();
            return;
        }
        var index = candidates.indexOf(document.activeElement);
        var next = index < 0 ? (event.shiftKey ? candidates.length - 1 : 0) : (index + (event.shiftKey ? -1 : 1) + candidates.length) % candidates.length;
        event.preventDefault();
        focusControl(candidates[next]);
    };
    root.addEventListener('keydown', trapFocus);
    var sync = function () {
        var _a, _b;
        if (disposed)
            return;
        var hadFocus = root.contains(document.activeElement);
        var _loop_1 = function (item) {
            var node = mounted.nodes.get(item.id), element = elements.get(item.id);
            element.hidden = !node.visible;
            var parent_1 = parents.get(item.id);
            var disabled = !node.enabled || !!(parent_1 && !parent_1.enabled);
            if (node instanceof UIScrollView) {
                element.inert = disabled;
                element.setAttribute('aria-disabled', String(disabled));
            }
            var name_1 = node.ariaLabel || (node instanceof UIButton || node instanceof UICheckbox ? node.label : node instanceof UILabel ? node.text : '') || item.text || item.id;
            element.setAttribute('aria-label', name_1);
            if (node instanceof UIButton || node instanceof UICheckbox || node instanceof UISlider || node instanceof UITextInput)
                element.disabled = disabled;
            if (node instanceof UIButton)
                element.textContent = node.label;
            else if (node instanceof UILabel)
                element.textContent = node.text;
            else if (node instanceof UICheckbox)
                element.checked = node.checked;
            else if (node instanceof UISlider) {
                var input = element;
                input.min = String(node.min);
                input.max = String(node.max);
                input.step = node.step ? String(node.step) : 'any';
                input.value = String(node.Value);
            }
            else if (node instanceof UITextInput) {
                var input = element;
                input.maxLength = node.maxLength;
                input.placeholder = node.placeholder;
                if (input.value !== node.value)
                    input.value = node.value;
            }
            else if (node instanceof UIProgressBar) {
                var progress = element;
                progress.max = 1;
                progress.value = node.Value;
            }
            else if (node instanceof UIDialogBox) {
                var text = element.querySelector('[data-dialog-text]');
                if (text)
                    text.textContent = [node.speaker, node.VisibleText].filter(Boolean).join(': ');
                var buttons = element.querySelectorAll('button');
                var _loop_2 = function () {
                    var index = buttons.length - 1, button = document.createElement('button');
                    button.type = 'button';
                    button.addEventListener('click', function () {
                        if (!disposed && !root.inert && !button.hidden && !button.disabled && node.visible && node.enabled)
                            node.selectChoice(index);
                    });
                    element.append(button);
                    buttons = element.querySelectorAll('button');
                };
                while (buttons.length < node.choices.length + 1) {
                    _loop_2();
                }
                buttons.forEach(function (button, index) { button.disabled = disabled || (index > 0 && node.IsTyping); if (index === 0)
                    button.hidden = !node.IsTyping && node.choices.length > 0;
                else {
                    button.hidden = index > node.choices.length;
                    if (node.choices[index - 1])
                        button.textContent = node.choices[index - 1].label;
                } });
            }
        };
        for (var _i = 0, _c = layout.nodes; _i < _c.length; _i++) {
            var item = _c[_i];
            _loop_1(item);
        }
        if (hadFocus && !root.inert) {
            var focused = layout.nodes.find(function (item) { var _a; return (_a = mounted.nodes.get(item.id)) === null || _a === void 0 ? void 0 : _a.isFocused; });
            var element = focused && elements.get(focused.id);
            if (element && !element.contains(document.activeElement) && !element.closest('[hidden],[inert]')) {
                var target = element.tabIndex >= 0 ? element : element.querySelector('button:not([disabled]):not([hidden])');
                target === null || target === void 0 ? void 0 : target.focus();
            }
            if (layout.modal && (!root.contains(document.activeElement) || document.activeElement === root ||
                ((_a = document.activeElement) === null || _a === void 0 ? void 0 : _a.closest('[hidden],[inert],:disabled'))))
                focusControl((_b = focusTargets()[0]) !== null && _b !== void 0 ? _b : root);
        }
    };
    var dispose = function () {
        var _a;
        if (disposed)
            return;
        disposed = true;
        root.removeEventListener('keydown', trapFocus);
        root.remove();
        if (!layout.modal) {
            (_a = modalHosts.get(host)) === null || _a === void 0 ? void 0 : _a.original.delete(root);
            return;
        }
        if (!setHostModal(host, entry, false))
            return;
        var previous = entry.previous;
        if ((previous === null || previous === void 0 ? void 0 : previous.isConnected) && !previous.closest('[hidden],[inert],:disabled'))
            focusControl(previous);
    };
    try {
        sync();
        if (layout.modal)
            focusControl((_d = focusTargets()[0]) !== null && _d !== void 0 ? _d : root);
    }
    catch (error) {
        dispose();
        throw error;
    }
    return { sync: sync, dispose: dispose };
}

var idPattern = /^[a-z][a-z0-9-]*$/;
var keyPattern = /^[a-z][a-z0-9.-]*$/;
var widgetTypes = new Set(['panel', 'label', 'button', 'progress', 'slider', 'checkbox', 'text-input', 'scroll', 'dialog']);
var interactive = new Set(['button', 'slider', 'checkbox', 'text-input', 'scroll', 'dialog']);
/** Validates a versioned layout without executing authored strings. */
function validateManagedUILayout(value) {
    var _a, _b;
    var data = value;
    if (!data || data.schemaVersion !== 1 || !idPattern.test(data.id) || !Array.isArray(data.nodes) || !data.nodes.length) {
        throw new Error('Managed UI layout requires schema v1, a lowercase ID and at least one node.');
    }
    if (data.referenceSize !== undefined && (!data.referenceSize || ![data.referenceSize.width, data.referenceSize.height].every(Number.isFinite) || data.referenceSize.width <= 0 || data.referenceSize.height <= 0))
        throw new Error("ui:".concat(data.id, ": invalid referenceSize"));
    if (data.modal !== undefined && typeof data.modal !== 'boolean')
        throw new Error("ui:".concat(data.id, ": invalid modal flag"));
    var ids = new Set();
    for (var _i = 0, _c = data.nodes; _i < _c.length; _i++) {
        var node = _c[_i];
        var label = "ui:".concat(data.id, ":").concat(String(node === null || node === void 0 ? void 0 : node.id));
        if (!node || !idPattern.test(node.id) || ids.has(node.id) || !widgetTypes.has(node.type))
            throw new Error("".concat(label, ": invalid or duplicate widget ID/type"));
        ids.add(node.id);
        var rect = node.bounds;
        if (!rect || ![rect.x, rect.y, rect.width, rect.height].every(Number.isFinite) || rect.width <= 0 || rect.height <= 0)
            throw new Error("".concat(label, ": invalid bounds"));
        if (node.anchors !== undefined) {
            var anchors = node.anchors;
            if (!data.referenceSize || !anchors || typeof anchors !== 'object' || Array.isArray(anchors) || Object.keys(anchors).some(function (key) { return !['horizontal', 'vertical'].includes(key); }) ||
                (anchors.horizontal !== undefined && !['left', 'center', 'right', 'stretch'].includes(anchors.horizontal)) ||
                (anchors.vertical !== undefined && !['top', 'center', 'bottom', 'stretch'].includes(anchors.vertical)))
                throw new Error("".concat(label, ": invalid anchors or missing referenceSize"));
        }
        if (node.zIndex !== undefined && !Number.isFinite(node.zIndex))
            throw new Error("".concat(label, ": invalid zIndex"));
        if (node.focusOrder !== undefined && (!interactive.has(node.type) || !Number.isSafeInteger(node.focusOrder) || node.focusOrder < 0))
            throw new Error("".concat(label, ": focusOrder requires an interactive widget and a nonnegative integer"));
        if (node.visible !== undefined && typeof node.visible !== 'boolean')
            throw new Error("".concat(label, ": invalid visible flag"));
        if (node.enabled !== undefined && typeof node.enabled !== 'boolean')
            throw new Error("".concat(label, ": invalid enabled flag"));
        if (node.ariaLabel !== undefined && typeof node.ariaLabel !== 'string')
            throw new Error("".concat(label, ": invalid accessibility label"));
        if (node.text !== undefined && typeof node.text !== 'string')
            throw new Error("".concat(label, ": invalid text"));
        if (node.variableBinding !== undefined && (node.type !== 'label' || typeof node.variableBinding !== 'string' || !/^[a-z][a-z0-9-]*\.[a-z][a-z0-9-]*$/.test(node.variableBinding) || node.text === undefined))
            throw new Error("".concat(label, ": variableBinding needs a label text prefix and behavior.variable ID"));
        if (node.textKey !== undefined && (typeof node.textKey !== 'string' || !keyPattern.test(node.textKey)))
            throw new Error("".concat(label, ": invalid localization key"));
        if (node.text !== undefined && node.textKey !== undefined)
            throw new Error("".concat(label, ": use text or textKey, not both"));
        if (node.fontId !== undefined && (typeof node.fontId !== 'string' || !idPattern.test(node.fontId) || !['label', 'button', 'dialog'].includes(node.type)))
            throw new Error("".concat(label, ": invalid font ID"));
        if (node.color !== undefined && (typeof node.color !== 'string' || !/^#[0-9a-fA-F]{6}$/.test(node.color) || !['panel', 'progress'].includes(node.type)))
            throw new Error("".concat(label, ": invalid color"));
        if (['button', 'slider', 'checkbox', 'text-input'].includes(node.type) && (typeof node.command !== 'string' || !idPattern.test(node.command)))
            throw new Error("".concat(label, ": interactive widget requires a command ID"));
        if (!['button', 'slider', 'checkbox', 'text-input', 'dialog'].includes(node.type) && node.command !== undefined)
            throw new Error("".concat(label, ": command is not supported on ").concat(node.type));
        if (node.type === 'dialog' && node.command !== undefined && (typeof node.command !== 'string' || !idPattern.test(node.command)))
            throw new Error("".concat(label, ": invalid dialog advance command"));
        if (['label', 'button', 'dialog'].includes(node.type) && node.text === undefined && node.textKey === undefined)
            throw new Error("".concat(label, ": text or textKey is required"));
        if (node.type === 'slider' && ((node.min !== undefined && !Number.isFinite(node.min)) || (node.max !== undefined && !Number.isFinite(node.max)) || (node.step !== undefined && (!Number.isFinite(node.step) || node.step < 0)) || (node.value !== undefined && (typeof node.value !== 'number' || !Number.isFinite(node.value))) || ((_a = node.min) !== null && _a !== void 0 ? _a : 0) >= ((_b = node.max) !== null && _b !== void 0 ? _b : 1)))
            throw new Error("".concat(label, ": invalid slider range"));
        if (node.type === 'progress' && (node.value !== undefined && (typeof node.value !== 'number' || !Number.isFinite(node.value) || node.value < 0 || node.value > 1)))
            throw new Error("".concat(label, ": progress value must be 0..1"));
        if (node.type === 'checkbox' && node.checked !== undefined && typeof node.checked !== 'boolean')
            throw new Error("".concat(label, ": invalid checked flag"));
        if (node.type === 'text-input' && ((node.value !== undefined && typeof node.value !== 'string') || (node.placeholder !== undefined && typeof node.placeholder !== 'string') || (node.maxLength !== undefined && (!Number.isInteger(node.maxLength) || node.maxLength < 1 || node.maxLength > 1024))))
            throw new Error("".concat(label, ": invalid text input"));
        if (node.type === 'scroll' && (!Array.isArray(node.children) || node.children.length === 0 || node.children.some(function (id) { return typeof id !== 'string' || !idPattern.test(id); }) || !Number.isFinite(node.contentHeight) || node.contentHeight < rect.height))
            throw new Error("".concat(label, ": scroll needs child IDs and contentHeight at least its height"));
        if (node.type !== 'scroll' && (node.children !== undefined || node.contentHeight !== undefined))
            throw new Error("".concat(label, ": scroll fields require a scroll widget"));
        if (node.type === 'dialog' && ((node.speaker !== undefined && typeof node.speaker !== 'string') || (node.charsPerSecond !== undefined && (!Number.isFinite(node.charsPerSecond) || node.charsPerSecond <= 0)) || !Array.isArray(node.choices) || node.choices.length > 6 || node.choices.some(function (choice) { return !choice || typeof choice.label !== 'string' || !choice.label.trim() || typeof choice.command !== 'string' || !idPattern.test(choice.command); }) || (!node.choices.length && !node.command)))
            throw new Error("".concat(label, ": dialog needs valid choices or an advance command"));
        if (node.type !== 'dialog' && (node.speaker !== undefined || node.charsPerSecond !== undefined || node.choices !== undefined))
            throw new Error("".concat(label, ": dialog fields require a dialog widget"));
        if (node.nineSlice !== undefined && (node.type !== 'panel' || !node.nineSlice || typeof node.nineSlice.frame !== 'string' || !/^[a-z][a-z0-9-]*\/[a-z][a-z0-9-]*$/.test(node.nineSlice.frame) || !Number.isSafeInteger(node.nineSlice.border) || node.nineSlice.border < 1))
            throw new Error("".concat(label, ": invalid nine-slice frame or border"));
    }
    var childOwners = new Set();
    for (var _d = 0, _e = data.nodes; _d < _e.length; _d++) {
        var node = _e[_d];
        if (node.type === 'scroll') {
            var _loop_1 = function (id) {
                var child = data.nodes.find(function (candidate) { return candidate.id === id; });
                if (!child || child.type === 'scroll' || id === node.id || childOwners.has(id))
                    throw new Error("ui:".concat(data.id, ":").concat(node.id, ": invalid or multiply owned scroll child ").concat(id));
                childOwners.add(id);
            };
            for (var _f = 0, _g = node.children; _f < _g.length; _f++) {
                var id = _g[_f];
                _loop_1(id);
            }
        }
    }
    return data;
}
function resolveValidatedBounds(layout, target) {
    var _a, _b;
    if (!target || ![target.width, target.height].every(Number.isFinite) || target.width <= 0 || target.height <= 0)
        throw new Error("ui:".concat(layout.id, ": invalid target viewport"));
    var result = new Map();
    for (var _i = 0, _c = layout.nodes; _i < _c.length; _i++) {
        var item = _c[_i];
        var bounds = __assign({}, item.bounds);
        if (item.anchors) {
            var dx = target.width - layout.referenceSize.width;
            var dy = target.height - layout.referenceSize.height;
            var horizontal = (_a = item.anchors.horizontal) !== null && _a !== void 0 ? _a : 'left';
            var vertical = (_b = item.anchors.vertical) !== null && _b !== void 0 ? _b : 'top';
            if (horizontal === 'center')
                bounds.x += dx / 2;
            if (horizontal === 'right')
                bounds.x += dx;
            if (horizontal === 'stretch')
                bounds.width += dx;
            if (vertical === 'center')
                bounds.y += dy / 2;
            if (vertical === 'bottom')
                bounds.y += dy;
            if (vertical === 'stretch')
                bounds.height += dy;
            if (![bounds.x, bounds.y, bounds.width, bounds.height].every(Number.isFinite) || bounds.width <= 0 || bounds.height <= 0)
                throw new Error("ui:".concat(layout.id, ":").concat(item.id, ": anchors resolve to invalid or nonpositive bounds"));
        }
        result.set(item.id, bounds);
    }
    return result;
}
/** Resolves a layout's logical bounds for a target viewport without changing source data. */
function resolveManagedUIBounds(source, target) {
    return resolveValidatedBounds(validateManagedUILayout(source), target);
}
/** Mounts one layout into game.UI and returns an identity-safe disposal handle. */
function mountManagedUI(game, source, bindings) {
    var _a, _b, _c, _d;
    var layout = validateManagedUILayout(source);
    var bounds = resolveValidatedBounds(layout, { width: (_a = game.Viewport.Config.width) !== null && _a !== void 0 ? _a : 360, height: (_b = game.Viewport.Config.height) !== null && _b !== void 0 ? _b : 270 });
    if (!bindings || !bindings.commands || typeof bindings.commands !== 'object')
        throw new Error("ui:".concat(layout.id, ": command bindings are required"));
    var nodes = new Map();
    for (var _i = 0, _e = layout.nodes; _i < _e.length; _i++) {
        var item = _e[_i];
        var label = "ui:".concat(layout.id, ":").concat(item.id);
        var id = "".concat(layout.id, "/").concat(item.id);
        if (game.UI.has(id))
            throw new Error("".concat(label, ": widget ID already registered"));
        if (item.command && typeof bindings.commands[item.command] !== 'function')
            throw new Error("".concat(label, ": missing command ").concat(item.command));
        for (var _f = 0, _g = (_c = item.choices) !== null && _c !== void 0 ? _c : []; _f < _g.length; _f++) {
            var choice = _g[_f];
            if (typeof bindings.commands[choice.command] !== 'function')
                throw new Error("".concat(label, ": missing choice command ").concat(choice.command));
        }
        if (item.textKey && typeof bindings.resolveText !== 'function')
            throw new Error("".concat(label, ": missing text resolver for ").concat(item.textKey));
        if (item.fontId && !game.Fonts.has(item.fontId))
            throw new Error("".concat(label, ": unknown font ").concat(item.fontId));
        if (item.nineSlice) {
            if (!game.Sprites.hasSprite(item.nineSlice.frame))
                throw new Error("".concat(label, ": unknown nine-slice frame ").concat(item.nineSlice.frame));
            var frame = game.Sprites.getSprite(item.nineSlice.frame).spriteCoordinates;
            if (item.nineSlice.border * 2 >= Math.min(frame.width, frame.height))
                throw new Error("".concat(label, ": nine-slice border exceeds frame center"));
        }
    }
    var caption = function (item) { var _a; return item.textKey ? bindings.resolveText(item.textKey) : (_a = item.text) !== null && _a !== void 0 ? _a : ''; };
    var _loop_2 = function (item) {
        var id = "".concat(layout.id, "/").concat(item.id);
        var base = { id: id, bounds: bounds.get(item.id), zIndex: item.zIndex, focusOrder: item.focusOrder, visible: item.visible, enabled: item.enabled, ariaLabel: item.ariaLabel };
        var run = function (value) { return bindings.commands[item.command](value, item.id); };
        var font = item.fontId ? game.Fonts.get(item.fontId) : undefined;
        var node = void 0;
        switch (item.type) {
            case 'panel': {
                if (!item.nineSlice)
                    node = new UIPanel(__assign(__assign({}, base), { consumePointer: false, backgroundColor: item.color }));
                else {
                    var skin_1 = item.nineSlice;
                    node = new /** @class */ (function (_super) {
                        __extends(class_1, _super);
                        function class_1() {
                            return _super !== null && _super.apply(this, arguments) || this;
                        }
                        class_1.prototype.draw = function (viewport) {
                            if (!this.visible)
                                return;
                            var frame = game.Sprites.getSprite(skin_1.frame);
                            var image = game.Sprites.getSource(frame.source);
                            if (!image) {
                                _super.prototype.draw.call(this, viewport);
                                return;
                            }
                            drawNineSlice(viewport.Canvas2DContext, { image: image, border: skin_1.border, source: frame.spriteCoordinates }, this.bounds);
                        };
                        return class_1;
                    }(UIPanel))(__assign(__assign({}, base), { consumePointer: false, backgroundColor: item.color }));
                }
                break;
            }
            case 'label':
                node = new UILabel(__assign(__assign({}, base), { text: caption(item), font: font }));
                break;
            case 'button':
                node = new UIButton(__assign(__assign({}, base), { label: caption(item), font: font, onClick: function () { return run(undefined); } }));
                break;
            case 'progress':
                node = new UIProgressBar(__assign(__assign({}, base), { value: item.value, fillColor: item.color }));
                break;
            case 'slider':
                node = new UISlider(__assign(__assign({}, base), { min: item.min, max: item.max, step: item.step, value: item.value, onChange: run }));
                break;
            case 'checkbox':
                node = new UICheckbox(__assign(__assign({}, base), { label: caption(item), checked: item.checked, onChange: run }));
                break;
            case 'text-input':
                node = new UITextInput(__assign(__assign({}, base), { value: item.value, placeholder: item.placeholder, maxLength: item.maxLength, onChange: run }));
                break;
            case 'scroll':
                node = new UIScrollView(__assign(__assign({}, base), { consumePointer: true, contentHeight: item.contentHeight }));
                break;
            case 'dialog': {
                var dialog = new UIDialogBox(__assign(__assign({}, base), { charsPerSecond: item.charsPerSecond, font: font, onAdvance: item.command ? function () { return run(undefined); } : undefined }));
                dialog.show(caption(item), (_d = item.speaker) !== null && _d !== void 0 ? _d : '', item.choices.map(function (choice) { return ({ label: choice.label,
                    onSelect: function () { return bindings.commands[choice.command](undefined, item.id); } }); }));
                node = dialog;
                break;
            }
        }
        nodes.set(item.id, node);
    };
    for (var _h = 0, _j = layout.nodes; _h < _j.length; _h++) {
        var item = _j[_h];
        _loop_2(item);
    }
    var childIds = new Set(layout.nodes.filter(function (item) { return item.type === 'scroll'; }).flatMap(function (item) { var _a; return (_a = item.children) !== null && _a !== void 0 ? _a : []; }));
    var _loop_3 = function (item) {
        if (item.type === 'scroll') {
            var scroll_1 = nodes.get(item.id);
            var children_2 = item.children.map(function (id) { return nodes.get(id); });
            for (var _u = 0, children_1 = children_2; _u < children_1.length; _u++) {
                var child = children_1[_u];
                scroll_1.addChild(child);
            }
            var down_1 = null, lastY_1 = 0, moved_1 = false;
            var selected_1;
            var hit_1 = function (x, y) { var _a; return (_a = children_2.slice().reverse().find(function (child) { return child.visible && child.enabled && child.containsPoint(x, y + scroll_1.ScrollY); })) !== null && _a !== void 0 ? _a : null; };
            scroll_1.onPointerDown = function (x, y) { var _a; lastY_1 = y; moved_1 = false; down_1 = hit_1(x, y); (_a = down_1 === null || down_1 === void 0 ? void 0 : down_1.onPointerDown) === null || _a === void 0 ? void 0 : _a.call(down_1, x, y + scroll_1.ScrollY); };
            scroll_1.onPointerMove = function (x, y) {
                var _a, _b;
                if (scroll_1.isPressed) {
                    if (Math.abs(y - lastY_1) > 2)
                        moved_1 = true;
                    if (moved_1)
                        scroll_1.scrollBy(lastY_1 - y);
                    lastY_1 = y;
                }
                else
                    (_b = (_a = hit_1(x, y)) === null || _a === void 0 ? void 0 : _a.onPointerMove) === null || _b === void 0 ? void 0 : _b.call(_a, x, y + scroll_1.ScrollY);
            };
            scroll_1.onPointerUp = function (x, y) {
                var _a, _b;
                var target = hit_1(x, y);
                if (!moved_1 && target && target === down_1) {
                    (_a = target.onPointerUp) === null || _a === void 0 ? void 0 : _a.call(target, x, y + scroll_1.ScrollY);
                    (_b = target.onClick) === null || _b === void 0 ? void 0 : _b.call(target);
                }
                down_1 = null;
                moved_1 = false;
            };
            scroll_1.onKeyDown = function (key) {
                var _a, _b;
                if (key === 'PageDown' || key === 'PageUp') {
                    scroll_1.scrollBy((key === 'PageDown' ? 1 : -1) * scroll_1.bounds.height * 0.8);
                    return true;
                }
                var interactiveChildren = children_2.filter(function (child) { return child.consumePointer && child.enabled && child.visible; });
                var current = selected_1 ? interactiveChildren.indexOf(selected_1) : -1;
                if ((key === 'ArrowDown' || key === 'ArrowUp') && interactiveChildren.length) {
                    var index = key === 'ArrowDown' ? current + 1 : current <= 0 ? interactiveChildren.length - 1 : current - 1;
                    var child = selected_1 = interactiveChildren[index % interactiveChildren.length];
                    if (child.bounds.y < scroll_1.bounds.y + scroll_1.ScrollY)
                        scroll_1.scrollTo(child.bounds.y - scroll_1.bounds.y);
                    if (child.bounds.y + child.bounds.height > scroll_1.bounds.y + scroll_1.ScrollY + scroll_1.bounds.height)
                        scroll_1.scrollTo(child.bounds.y + child.bounds.height - scroll_1.bounds.y - scroll_1.bounds.height);
                    return true;
                }
                if ((key === 'Enter' || key === ' ') && current >= 0) {
                    var child = interactiveChildren[current];
                    if (!((_a = child.onKeyDown) === null || _a === void 0 ? void 0 : _a.call(child, key)))
                        (_b = child.onClick) === null || _b === void 0 ? void 0 : _b.call(child);
                    return true;
                }
                return false;
            };
        }
    };
    for (var _k = 0, _l = layout.nodes; _k < _l.length; _k++) {
        var item = _l[_k];
        _loop_3(item);
    }
    var added = [];
    try {
        for (var _m = 0, _o = Array.from(nodes); _m < _o.length; _m++) {
            var _p = _o[_m], id = _p[0], node = _p[1];
            if (!childIds.has(id)) {
                game.UI.add(node);
                added.push(node.id);
            }
        }
    }
    catch (error) {
        for (var _q = 0, _r = added.reverse(); _q < _r.length; _q++) {
            var id = _r[_q];
            game.UI.remove(id);
        }
        throw error;
    }
    var closeModal = layout.modal ? game.UI.pushModal(added.map(function (id) { return game.UI.get(id); })) : undefined;
    var accessibility;
    try {
        if (bindings.accessibilityHost)
            accessibility = mountManagedUIAccessibility(game, layout, { nodes: nodes }, bindings.accessibilityHost);
    }
    catch (error) {
        closeModal === null || closeModal === void 0 ? void 0 : closeModal();
        for (var _s = 0, _t = added.reverse(); _s < _t.length; _s++) {
            var id = _t[_s];
            game.UI.remove(id);
        }
        throw error;
    }
    var disposed = false;
    var prepareReflow = function (target) {
        var next = resolveValidatedBounds(layout, target);
        return function () {
            for (var _i = 0, _a = Array.from(nodes); _i < _a.length; _i++) {
                var _b = _a[_i], id = _b[0], node = _b[1];
                node.bounds = next.get(id);
            }
            for (var _c = 0, _d = Array.from(nodes.values()); _c < _d.length; _c++) {
                var node = _d[_c];
                if (node instanceof UIScrollView)
                    node.scrollTo(node.ScrollY);
            }
            accessibility === null || accessibility === void 0 ? void 0 : accessibility.sync();
        };
    };
    var unsubscribeResize = game.Viewport.onResize(prepareReflow);
    return { nodes: nodes, reflow: function (target) {
            if (disposed)
                throw new Error("ui:".concat(layout.id, ": cannot reflow a disposed layout"));
            prepareReflow(target)();
        }, update: function (dt) { for (var _i = 0, _a = Array.from(nodes.values()); _i < _a.length; _i++) {
            var node = _a[_i];
            if (node instanceof UIDialogBox)
                node.update(dt);
        } accessibility === null || accessibility === void 0 ? void 0 : accessibility.sync(); }, dispose: function () {
            if (disposed)
                return;
            disposed = true;
            unsubscribeResize();
            // Restore the previous scope before its native control receives focus.
            closeModal === null || closeModal === void 0 ? void 0 : closeModal();
            accessibility === null || accessibility === void 0 ? void 0 : accessibility.dispose();
            for (var _i = 0, _a = Array.from(nodes); _i < _a.length; _i++) {
                var _b = _a[_i], id = _b[0], node = _b[1];
                if (!childIds.has(id) && game.UI.has(node.id) && game.UI.get(node.id) === node)
                    game.UI.remove(node.id);
            }
        } };
}

function validateManagedLighting(value) {
    var data = value;
    if (!data || typeof data !== 'object' || data.format !== 'maverick-lighting-v1' || !/^#[0-9a-f]{6}$/i.test(data.ambientColor) || !Number.isFinite(data.ambientAlpha) || data.ambientAlpha < 0 || data.ambientAlpha > 1 || !Array.isArray(data.lights) || data.lights.length > 64)
        throw new Error('Invalid scene lighting.');
    var ids = new Set();
    for (var _i = 0, _a = data.lights; _i < _a.length; _i++) {
        var light = _a[_i];
        if (!light || !/^[a-z][a-z0-9-]*$/.test(light.id) || ids.has(light.id) || !Number.isFinite(light.x) || !Number.isFinite(light.y) || !Number.isFinite(light.radius) || light.radius <= 0 || (light.color !== undefined && !/^#[0-9a-f]{6}$/i.test(light.color)) || (light.intensity !== undefined && (!Number.isFinite(light.intensity) || light.intensity < 0 || light.intensity > 1)) || (light.enabled !== undefined && typeof light.enabled !== 'boolean'))
            throw new Error("Invalid scene light ".concat(String(light === null || light === void 0 ? void 0 : light.id), "."));
        ids.add(light.id);
    }
    return data;
}
/** Creates a lighting renderer without retaining mutable authored data. */
function createManagedLighting(value) {
    var data = validateManagedLighting(value);
    var lighting = new Lighting2D({ ambientColor: data.ambientColor, ambientAlpha: data.ambientAlpha });
    for (var _i = 0, _a = data.lights; _i < _a.length; _i++) {
        var light = _a[_i];
        lighting.addLight(__assign({}, light));
    }
    return lighting;
}

var ID = /^[a-z][a-z0-9-]*$/;
var MAX_EVENTS_PER_TICK = 128;
var MAX_ACTIONS_PER_TICK = 512;
function fail(message) { throw new Error("Visual behavior: ".concat(message)); }
function scalarType(value) {
    if (typeof value === 'string')
        return 'string';
    if (typeof value === 'boolean')
        return 'boolean';
    return typeof value === 'number' && Number.isFinite(value) ? 'number' : null;
}
function id(value, label) {
    if (typeof value !== 'string' || !ID.test(value))
        fail("".concat(label, " must be a stable lowercase ID"));
}
function valueFor(variable, value, label) {
    if (scalarType(value) !== variable.type)
        fail("".concat(label, " must be ").concat(variable.type));
}
/** Validates a program and all extension references before it is used. */
function validateVisualBehavior(program, extensions) {
    var _a, _b, _c, _d;
    if (extensions === void 0) { extensions = {}; }
    if (!program || program.schemaVersion !== 1)
        fail('unsupported program schema');
    id(program.id, 'Program ID');
    if (!Array.isArray(program.variables) || !Array.isArray(program.rules))
        fail("".concat(program.id, ": variables and rules must be arrays"));
    var declaredExtensions = new Map();
    if (program.requiredExtensions !== undefined) {
        if (!Array.isArray(program.requiredExtensions))
            fail("".concat(program.id, ": requiredExtensions must be an array"));
        for (var _i = 0, _e = program.requiredExtensions; _i < _e.length; _i++) {
            var entry = _e[_i];
            id(entry === null || entry === void 0 ? void 0 : entry.id, "".concat(program.id, " extension ID"));
            if (declaredExtensions.has(entry.id) || !entry.parameters || typeof entry.parameters !== 'object' || Array.isArray(entry.parameters))
                fail("".concat(program.id, ": invalid extension declaration ").concat(String(entry === null || entry === void 0 ? void 0 : entry.id)));
            for (var _f = 0, _g = Object.entries(entry.parameters); _f < _g.length; _f++) {
                var _h = _g[_f], name_1 = _h[0], type = _h[1];
                id(name_1, "".concat(program.id, "/").concat(entry.id, " parameter ID"));
                if (!['string', 'number', 'boolean'].includes(type))
                    fail("".concat(program.id, "/").concat(entry.id, ": invalid parameter type ").concat(name_1));
            }
            declaredExtensions.set(entry.id, entry.parameters);
            var runtime = extensions[entry.id];
            if (!runtime || typeof runtime.run !== 'function' || JSON.stringify(Object.entries((_a = runtime.parameters) !== null && _a !== void 0 ? _a : {}).sort()) !== JSON.stringify(Object.entries(entry.parameters).sort()))
                fail("".concat(program.id, ": missing or incompatible extension ").concat(entry.id));
        }
    }
    var variables = new Map();
    for (var _j = 0, _k = program.variables; _j < _k.length; _j++) {
        var variable = _k[_j];
        id(variable === null || variable === void 0 ? void 0 : variable.id, "".concat(program.id, " variable ID"));
        if (variables.has(variable.id))
            fail("".concat(program.id, ": duplicate variable ").concat(variable.id));
        if (!['string', 'number', 'boolean'].includes(variable.type) || !['scene', 'save'].includes(variable.scope))
            fail("".concat(program.id, ": invalid variable ").concat(variable.id));
        valueFor(variable, variable.initial, "".concat(program.id, " variable ").concat(variable.id, " initial value"));
        variables.set(variable.id, variable);
    }
    var timelines = new Set();
    if (program.timelines !== undefined) {
        if (!Array.isArray(program.timelines))
            fail("".concat(program.id, ": timelines must be an array"));
        for (var _l = 0, _m = program.timelines; _l < _m.length; _l++) {
            var timeline = _m[_l];
            id(timeline === null || timeline === void 0 ? void 0 : timeline.id, "".concat(program.id, " timeline ID"));
            if (timelines.has(timeline.id) || !Number.isFinite(timeline.duration) || timeline.duration <= 0 || timeline.duration > 3600 ||
                typeof timeline.loop !== 'boolean' || !Array.isArray(timeline.tracks) || !Array.isArray(timeline.cues) ||
                !timeline.tracks.length && !timeline.cues.length || timeline.tracks.length > 64 || timeline.cues.length > 128)
                fail("".concat(program.id, ": invalid timeline ").concat(timeline.id));
            timelines.add(timeline.id);
            var targets = new Set();
            for (var _o = 0, _p = timeline.tracks; _o < _p.length; _o++) {
                var track = _p[_o];
                id(track === null || track === void 0 ? void 0 : track.object, "".concat(program.id, "/").concat(timeline.id, " track object"));
                var key = "".concat(track.object, "/").concat(track.property);
                if (!['x', 'y', 'alpha', 'rotation', 'scale'].includes(track.property) || targets.has(key) || !Array.isArray(track.keyframes) || !track.keyframes.length || track.keyframes.length > 128)
                    fail("".concat(program.id, "/").concat(timeline.id, ": invalid or duplicate track ").concat(key));
                targets.add(key);
                var previous = -1;
                for (var _q = 0, _r = track.keyframes; _q < _r.length; _q++) {
                    var frame = _r[_q];
                    if (!Number.isFinite(frame === null || frame === void 0 ? void 0 : frame.time) || !Number.isFinite(frame === null || frame === void 0 ? void 0 : frame.value) || frame.time < 0 || frame.time > timeline.duration || frame.time <= previous ||
                        (previous < 0 && frame.time !== 0) || (track.property === 'alpha' && (frame.value < 0 || frame.value > 1)) || (track.property === 'scale' && frame.value <= 0))
                        fail("".concat(program.id, "/").concat(timeline.id, ": invalid keyframe for ").concat(key));
                    previous = frame.time;
                }
            }
            for (var _s = 0, _t = timeline.cues; _s < _t.length; _s++) {
                var cue = _t[_s];
                if (!Number.isFinite(cue === null || cue === void 0 ? void 0 : cue.time) || cue.time < 0 || cue.time > timeline.duration)
                    fail("".concat(program.id, "/").concat(timeline.id, ": invalid cue time"));
                id(cue.signal, "".concat(program.id, "/").concat(timeline.id, " cue signal"));
            }
        }
    }
    var ruleIds = new Set();
    var signalEdges = new Map();
    var timers = new Set();
    for (var _u = 0, _v = program.rules; _u < _v.length; _u++) {
        var rule = _v[_u];
        if (((_b = rule === null || rule === void 0 ? void 0 : rule.event) === null || _b === void 0 ? void 0 : _b.kind) === 'timer') {
            id(rule.event.id, "".concat(program.id, "/").concat(rule.id, " timer ID"));
            if (timers.has(rule.event.id) || !Number.isFinite(rule.event.seconds) || rule.event.seconds <= 0 ||
                typeof rule.event.repeat !== 'boolean' || (rule.event.autostart !== undefined && typeof rule.event.autostart !== 'boolean'))
                fail("".concat(program.id, "/").concat(rule.id, ": invalid or duplicate timer"));
            timers.add(rule.event.id);
        }
    }
    for (var _w = 0, _x = program.rules; _w < _x.length; _w++) {
        var rule = _x[_w];
        id(rule === null || rule === void 0 ? void 0 : rule.id, "".concat(program.id, " rule ID"));
        if (ruleIds.has(rule.id))
            fail("".concat(program.id, ": duplicate rule ").concat(rule.id));
        ruleIds.add(rule.id);
        if (!rule.event || !['enter', 'exit', 'tick', 'signal', 'input', 'contact', 'timer'].includes(rule.event.kind))
            fail("".concat(program.id, "/").concat(rule.id, ": invalid event"));
        if (rule.event.kind === 'signal')
            id(rule.event.id, "".concat(program.id, "/").concat(rule.id, " signal ID"));
        if (rule.event.kind === 'input') {
            id(rule.event.action, "".concat(program.id, "/").concat(rule.id, " input action"));
            if (!['pressed', 'just-pressed', 'just-released'].includes(rule.event.phase))
                fail("".concat(program.id, "/").concat(rule.id, ": invalid input phase"));
        }
        if (rule.event.kind === 'contact') {
            id(rule.event.left, "".concat(program.id, "/").concat(rule.id, " contact left object"));
            id(rule.event.right, "".concat(program.id, "/").concat(rule.id, " contact right object"));
            if (rule.event.left === rule.event.right || !['body', 'hurt', 'hit', 'trigger', 'interaction'].includes(rule.event.leftRole) ||
                !['body', 'hurt', 'hit', 'trigger', 'interaction'].includes(rule.event.rightRole) || !['enter', 'stay', 'exit'].includes(rule.event.phase))
                fail("".concat(program.id, "/").concat(rule.id, ": invalid contact event"));
        }
        if (!Array.isArray(rule.conditions) || !Array.isArray(rule.actions))
            fail("".concat(program.id, "/").concat(rule.id, ": conditions and actions must be arrays"));
        for (var _y = 0, _z = rule.conditions; _y < _z.length; _y++) {
            var condition = _z[_y];
            var variable = variables.get(condition === null || condition === void 0 ? void 0 : condition.variable);
            if (!variable)
                fail("".concat(program.id, "/").concat(rule.id, ": unknown condition variable ").concat(String(condition === null || condition === void 0 ? void 0 : condition.variable)));
            if (!['eq', 'ne', 'lt', 'lte', 'gt', 'gte'].includes(condition.operator))
                fail("".concat(program.id, "/").concat(rule.id, ": invalid condition operator"));
            valueFor(variable, condition.value, "".concat(program.id, "/").concat(rule.id, " condition value"));
            if (!['eq', 'ne'].includes(condition.operator) && variable.type !== 'number')
                fail("".concat(program.id, "/").concat(rule.id, ": ordered comparison requires a number"));
        }
        for (var _0 = 0, _1 = rule.actions; _0 < _1.length; _0++) {
            var action = _1[_0];
            if (rule.event.kind === 'exit' && (action === null || action === void 0 ? void 0 : action.kind) === 'switch-scene')
                fail("".concat(program.id, "/").concat(rule.id, ": exit cannot switch scenes"));
            if ((action === null || action === void 0 ? void 0 : action.kind) === 'set' || (action === null || action === void 0 ? void 0 : action.kind) === 'add') {
                var variable = variables.get(action.variable);
                if (!variable)
                    fail("".concat(program.id, "/").concat(rule.id, ": unknown action variable ").concat(String(action.variable)));
                if (action.kind === 'set')
                    valueFor(variable, action.value, "".concat(program.id, "/").concat(rule.id, " set value"));
                else if (variable.type !== 'number' || !Number.isFinite(action.value))
                    fail("".concat(program.id, "/").concat(rule.id, ": add requires a finite numeric variable and value"));
            }
            else if ((action === null || action === void 0 ? void 0 : action.kind) === 'emit') {
                id(action.signal, "".concat(program.id, "/").concat(rule.id, " emitted signal"));
                if (rule.event.kind === 'signal') {
                    var edges = (_c = signalEdges.get(rule.event.id)) !== null && _c !== void 0 ? _c : new Set();
                    edges.add(action.signal);
                    signalEdges.set(rule.event.id, edges);
                }
            }
            else if ((action === null || action === void 0 ? void 0 : action.kind) === 'move-object') {
                id(action.object, "".concat(program.id, "/").concat(rule.id, " object name"));
                if (!Number.isFinite(action.vx) || !Number.isFinite(action.vy))
                    fail("".concat(program.id, "/").concat(rule.id, ": move-object needs finite speeds"));
            }
            else if ((action === null || action === void 0 ? void 0 : action.kind) === 'move-grid-object') {
                id(action.object, "".concat(program.id, "/").concat(rule.id, " grid object"));
                if (!Number.isSafeInteger(action.dc) || !Number.isSafeInteger(action.dr) ||
                    Math.abs(action.dc) + Math.abs(action.dr) !== 1)
                    fail("".concat(program.id, "/").concat(rule.id, ": move-grid-object needs one cardinal cell"));
            }
            else if ((action === null || action === void 0 ? void 0 : action.kind) === 'interact-grid') {
                id(action.actor, "".concat(program.id, "/").concat(rule.id, " grid actor"));
                id(action.target, "".concat(program.id, "/").concat(rule.id, " grid target"));
                id(action.signal, "".concat(program.id, "/").concat(rule.id, " interaction signal"));
                if (rule.event.kind === 'signal') {
                    var edges = (_d = signalEdges.get(rule.event.id)) !== null && _d !== void 0 ? _d : new Set();
                    edges.add(action.signal);
                    signalEdges.set(rule.event.id, edges);
                }
            }
            else if ((action === null || action === void 0 ? void 0 : action.kind) === 'switch-scene') {
                id(action.scene, "".concat(program.id, "/").concat(rule.id, " scene ID"));
            }
            else if ((action === null || action === void 0 ? void 0 : action.kind) === 'play-sound') {
                id(action.sound, "".concat(program.id, "/").concat(rule.id, " sound ID"));
            }
            else if ((action === null || action === void 0 ? void 0 : action.kind) === 'set-sprite') {
                id(action.object, "".concat(program.id, "/").concat(rule.id, " sprite object"));
                if (typeof action.frame !== 'string' || !/^[a-z][a-z0-9-]*\/[a-z][a-z0-9-]*$/.test(action.frame))
                    fail("".concat(program.id, "/").concat(rule.id, ": invalid managed frame ID"));
            }
            else if ((action === null || action === void 0 ? void 0 : action.kind) === 'play-animation') {
                id(action.object, "".concat(program.id, "/").concat(rule.id, " animation object"));
                id(action.clip, "".concat(program.id, "/").concat(rule.id, " animation clip"));
                if (action.restart !== undefined && typeof action.restart !== 'boolean')
                    fail("".concat(program.id, "/").concat(rule.id, ": restart must be boolean"));
            }
            else if ((action === null || action === void 0 ? void 0 : action.kind) === 'set-velocity') {
                id(action.object, "".concat(program.id, "/").concat(rule.id, " velocity object"));
                if (!['x', 'y'].includes(action.axis) || !Number.isFinite(action.value))
                    fail("".concat(program.id, "/").concat(rule.id, ": invalid set-velocity action"));
            }
            else if ((action === null || action === void 0 ? void 0 : action.kind) === 'jump-object') {
                id(action.object, "".concat(program.id, "/").concat(rule.id, " jump object"));
                if (!Number.isFinite(action.speed) || action.speed <= 0)
                    fail("".concat(program.id, "/").concat(rule.id, ": jump speed must be positive"));
            }
            else if ((action === null || action === void 0 ? void 0 : action.kind) === 'start-timer') {
                id(action.timer, "".concat(program.id, "/").concat(rule.id, " timer"));
                if (!timers.has(action.timer) || (action.restart !== undefined && typeof action.restart !== 'boolean'))
                    fail("".concat(program.id, "/").concat(rule.id, ": unknown or invalid timer ").concat(action.timer));
            }
            else if ((action === null || action === void 0 ? void 0 : action.kind) === 'stop-timer') {
                id(action.timer, "".concat(program.id, "/").concat(rule.id, " timer"));
                if (!timers.has(action.timer))
                    fail("".concat(program.id, "/").concat(rule.id, ": unknown timer ").concat(action.timer));
            }
            else if ((action === null || action === void 0 ? void 0 : action.kind) === 'save-state' || (action === null || action === void 0 ? void 0 : action.kind) === 'load-state') {
                id(action.slot, "".concat(program.id, "/").concat(rule.id, " save slot"));
            }
            else if ((action === null || action === void 0 ? void 0 : action.kind) === 'play-timeline' || (action === null || action === void 0 ? void 0 : action.kind) === 'stop-timeline') {
                id(action.timeline, "".concat(program.id, "/").concat(rule.id, " timeline ID"));
                if (!timelines.has(action.timeline) || action.kind === 'play-timeline' && action.restart !== undefined && typeof action.restart !== 'boolean')
                    fail("".concat(program.id, "/").concat(rule.id, ": unknown or invalid timeline ").concat(action.timeline));
            }
            else if ((action === null || action === void 0 ? void 0 : action.kind) === 'extension') {
                id(action.id, "".concat(program.id, "/").concat(rule.id, " extension ID"));
                if (program.requiredExtensions !== undefined && !declaredExtensions.has(action.id))
                    fail("".concat(program.id, "/").concat(rule.id, ": undeclared extension ").concat(action.id));
                var extension = extensions[action.id];
                if (!extension || typeof extension.run !== 'function' || !extension.parameters || typeof extension.parameters !== 'object')
                    fail("".concat(program.id, "/").concat(rule.id, ": missing extension ").concat(action.id));
                var expected = Object.keys(extension.parameters).sort();
                var supplied = action.args && typeof action.args === 'object' ? Object.keys(action.args).sort() : [];
                if (expected.join('|') !== supplied.join('|'))
                    fail("".concat(program.id, "/").concat(rule.id, ": extension ").concat(action.id, " arguments do not match its contract"));
                for (var _2 = 0, expected_1 = expected; _2 < expected_1.length; _2++) {
                    var key = expected_1[_2];
                    if (scalarType(action.args[key]) !== extension.parameters[key])
                        fail("".concat(program.id, "/").concat(rule.id, ": extension ").concat(action.id, ".").concat(key, " has the wrong type"));
                }
            }
            else
                fail("".concat(program.id, "/").concat(rule.id, ": unknown action kind"));
        }
    }
    var visited = new Set(), visiting = new Set();
    var visit = function (signal) {
        var _a;
        if (visiting.has(signal))
            fail("".concat(program.id, ": signal cycle involving ").concat(signal));
        if (visited.has(signal))
            return;
        visiting.add(signal);
        for (var _i = 0, _b = Array.from((_a = signalEdges.get(signal)) !== null && _a !== void 0 ? _a : []); _i < _b.length; _i++) {
            var target = _b[_i];
            visit(target);
        }
        visiting.delete(signal);
        visited.add(signal);
    };
    for (var _3 = 0, _4 = Array.from(signalEdges.keys()); _3 < _4.length; _3++) {
        var signal = _4[_3];
        visit(signal);
    }
}
/** Fixed-step rule runner. Signals queue until the next tick; they never reenter a rule. */
var VisualBehaviorRunner = /** @class */ (function () {
    function VisualBehaviorRunner(program, extensions, host) {
        if (extensions === void 0) { extensions = {}; }
        if (host === void 0) { host = {}; }
        var _a, _b;
        this.values = new Map();
        this.queue = [];
        this.contactState = new Map();
        this.timerState = new Map();
        this.timelineState = new Map();
        this.active = false;
        this.disposed = false;
        validateVisualBehavior(program, extensions);
        if (program.rules.some(function (rule) { return rule.event.kind === 'input'; }) && !host.input)
            fail("".concat(program.id, ": input rules need an input host"));
        for (var _i = 0, _c = program.rules; _i < _c.length; _i++) {
            var rule = _c[_i];
            if (rule.event.kind === 'input' && ((_a = host.input) === null || _a === void 0 ? void 0 : _a.hasAction) && !host.input.hasAction(rule.event.action))
                fail("".concat(program.id, "/").concat(rule.id, ": input action ").concat(rule.event.action, " is not bound"));
        }
        for (var _d = 0, _e = program.rules; _d < _e.length; _d++) {
            var rule = _e[_d];
            for (var _f = 0, _g = rule.actions; _f < _g.length; _f++) {
                var action = _g[_f];
                if (action.kind === 'move-object' && !host.moveObject)
                    fail("".concat(program.id, ": move-object needs a scene host"));
                if (action.kind === 'move-grid-object' && !host.moveGridObject)
                    fail("".concat(program.id, ": move-grid-object needs a map host"));
                if (action.kind === 'interact-grid' && !host.interactGrid)
                    fail("".concat(program.id, ": interact-grid needs a map host"));
                if (action.kind === 'switch-scene' && !host.switchScene)
                    fail("".concat(program.id, ": switch-scene needs a scene host"));
                if (action.kind === 'play-sound' && !host.playSound)
                    fail("".concat(program.id, ": play-sound needs an audio host"));
                if (action.kind === 'set-sprite' && !host.setSprite)
                    fail("".concat(program.id, ": set-sprite needs a scene host"));
                if (action.kind === 'play-animation' && !host.playAnimation)
                    fail("".concat(program.id, ": play-animation needs an animation host"));
                if (action.kind === 'set-velocity' && !host.setVelocity)
                    fail("".concat(program.id, ": set-velocity needs a kinematic host"));
                if (action.kind === 'jump-object' && !host.jumpObject)
                    fail("".concat(program.id, ": jump-object needs a kinematic host"));
                if (action.kind === 'save-state' && !host.saveState)
                    fail("".concat(program.id, ": save-state needs a persistence host"));
                if (action.kind === 'load-state' && !host.loadState)
                    fail("".concat(program.id, ": load-state needs a persistence host"));
            }
        }
        if (program.rules.some(function (rule) { return rule.event.kind === 'contact'; }) && !host.contact)
            fail("".concat(program.id, ": contact rules need a frame-region host"));
        if (((_b = program.timelines) === null || _b === void 0 ? void 0 : _b.length) && !host.setTimelineProperty)
            fail("".concat(program.id, ": timelines need an object property host"));
        this.program = structuredClone(program);
        this.extensions = __assign({}, extensions);
        this.host = host;
        this.definitions = new Map(this.program.variables.map(function (variable) { return [variable.id, variable]; }));
        for (var _h = 0, _j = this.program.variables; _h < _j.length; _h++) {
            var variable = _j[_h];
            this.values.set(variable.id, variable.initial);
        }
    }
    Object.defineProperty(VisualBehaviorRunner.prototype, "Id", {
        get: function () { return this.program.id; },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(VisualBehaviorRunner.prototype, "IsActive", {
        get: function () { return this.active; },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(VisualBehaviorRunner.prototype, "IsDisposed", {
        get: function () { return this.disposed; },
        enumerable: false,
        configurable: true
    });
    VisualBehaviorRunner.prototype.enter = function () {
        if (this.disposed)
            fail("".concat(this.Id, ": cannot enter a disposed runner"));
        if (this.active)
            return;
        for (var _i = 0, _a = this.program.variables; _i < _a.length; _i++) {
            var variable = _a[_i];
            if (variable.scope === 'scene')
                this.values.set(variable.id, variable.initial);
        }
        this.queue.length = 0;
        this.contactState.clear();
        this.timerState.clear();
        this.timelineState.clear();
        for (var _b = 0, _c = this.program.rules; _b < _c.length; _b++) {
            var rule = _c[_b];
            if (rule.event.kind === 'timer')
                this.timerState.set(rule.event.id, { remaining: rule.event.seconds, active: rule.event.autostart !== false });
        }
        this.active = true;
        this.queue.push({ event: { kind: 'enter' }, deltaSeconds: 0 });
    };
    VisualBehaviorRunner.prototype.leave = function () {
        var _this = this;
        var _a;
        if (this.active) {
            try {
                var event_1 = { kind: 'exit' };
                for (var _i = 0, _b = this.program.rules; _i < _b.length; _i++) {
                    var rule = _b[_i];
                    if (rule.event.kind === 'exit' && rule.conditions.every(function (condition) { return _this.check(condition); })) {
                        (_a = this.onTrace) === null || _a === void 0 ? void 0 : _a.call(this, rule.id, event_1);
                        for (var _c = 0, _d = rule.actions; _c < _d.length; _c++) {
                            var action = _d[_c];
                            this.run(action, 0);
                        }
                    }
                }
            }
            finally {
                this.clearActive();
            }
        }
        else
            this.clearActive();
    };
    VisualBehaviorRunner.prototype.clearActive = function () {
        this.active = false;
        this.queue.length = 0;
        this.contactState.clear();
        this.timerState.clear();
        for (var _i = 0, _a = Array.from(this.timelineState.values()); _i < _a.length; _i++) {
            var timeline = _a[_i];
            timeline.stop();
        }
        this.timelineState.clear();
    };
    VisualBehaviorRunner.prototype.dispose = function () { this.leave(); this.disposed = true; this.onTrace = undefined; };
    VisualBehaviorRunner.prototype.get = function (variable) {
        if (!this.definitions.has(variable))
            fail("".concat(this.Id, ": unknown variable ").concat(variable));
        return this.values.get(variable);
    };
    VisualBehaviorRunner.prototype.set = function (variable, value) {
        var definition = this.definitions.get(variable);
        if (!definition)
            fail("".concat(this.Id, ": unknown variable ").concat(variable));
        valueFor(definition, value, "".concat(this.Id, " variable ").concat(variable));
        this.values.set(variable, value);
    };
    VisualBehaviorRunner.prototype.emit = function (signal) {
        id(signal, "".concat(this.Id, " signal ID"));
        if (this.active) {
            if (this.queue.length >= MAX_EVENTS_PER_TICK) {
                this.clearActive();
                fail("".concat(this.Id, ": signal queue budget exceeded"));
            }
            this.queue.push({ event: { kind: 'signal', id: signal }, deltaSeconds: 0 });
        }
    };
    /** Samples managed frame contacts after authored movement; matching events run next fixed step. */
    VisualBehaviorRunner.prototype.captureContacts = function () {
        var _a;
        if (!this.active || this.disposed)
            return;
        var samples = new Map();
        for (var _i = 0, _b = this.program.rules; _i < _b.length; _i++) {
            var rule = _b[_i];
            if (rule.event.kind === 'contact') {
                var event_2 = rule.event;
                var key = [event_2.left, event_2.right, event_2.leftRole, event_2.rightRole].join('|');
                if (!samples.has(key))
                    samples.set(key, { event: event_2, touching: this.host.contact(event_2.left, event_2.right, event_2.leftRole, event_2.rightRole) });
            }
        }
        var _loop_1 = function (key, sample) {
            var wasTouching = (_a = this_1.contactState.get(key)) !== null && _a !== void 0 ? _a : false;
            var phase = sample.touching ? wasTouching ? 'stay' : 'enter' : wasTouching ? 'exit' : null;
            this_1.contactState.set(key, sample.touching);
            if (!phase)
                return "continue";
            var event_3 = __assign(__assign({}, sample.event), { phase: phase });
            if (!this_1.program.rules.some(function (rule) { return rule.event.kind === 'contact' && rule.event.left === event_3.left && rule.event.right === event_3.right &&
                rule.event.leftRole === event_3.leftRole && rule.event.rightRole === event_3.rightRole && rule.event.phase === phase; }))
                return "continue";
            if (this_1.queue.length >= MAX_EVENTS_PER_TICK) {
                this_1.clearActive();
                fail("".concat(this_1.Id, ": contact queue budget exceeded"));
            }
            this_1.queue.push({ event: event_3, deltaSeconds: 0 });
        };
        var this_1 = this;
        for (var _c = 0, _d = Array.from(samples.entries()); _c < _d.length; _c++) {
            var _e = _d[_c], key = _e[0], sample = _e[1];
            _loop_1(key, sample);
        }
    };
    VisualBehaviorRunner.prototype.tick = function (deltaSeconds) {
        var _this = this;
        var _a;
        if (!this.active || this.disposed)
            return;
        if (!Number.isFinite(deltaSeconds) || deltaSeconds < 0)
            fail("".concat(this.Id, ": invalid fixed delta"));
        var ready = this.queue.splice(0);
        var _loop_2 = function (rule) {
            if (rule.event.kind === 'input') {
                var _m = rule.event, action_1 = _m.action, phase_1 = _m.phase;
                var input = this_2.host.input;
                var active = phase_1 === 'pressed' ? input.isActionPressed(action_1) : phase_1 === 'just-pressed' ? input.isActionJustPressed(action_1) : input.isActionJustReleased(action_1);
                if (active && !ready.some(function (item) { return item.event.kind === 'input' && item.event.action === action_1 && item.event.phase === phase_1; }))
                    ready.push({ event: rule.event, deltaSeconds: deltaSeconds });
            }
        };
        var this_2 = this;
        for (var _i = 0, _b = this.program.rules; _i < _b.length; _i++) {
            var rule = _b[_i];
            _loop_2(rule);
        }
        for (var _c = 0, _d = this.program.rules; _c < _d.length; _c++) {
            var rule = _d[_c];
            if (rule.event.kind === 'timer') {
                var state = this.timerState.get(rule.event.id);
                if (!state.active)
                    continue;
                state.remaining -= deltaSeconds;
                if (state.remaining > 0)
                    continue;
                ready.push({ event: rule.event, deltaSeconds: deltaSeconds });
                if (rule.event.repeat)
                    state.remaining = rule.event.seconds - ((-state.remaining) % rule.event.seconds);
                else
                    state.active = false;
            }
        }
        ready.push({ event: { kind: 'tick' }, deltaSeconds: deltaSeconds });
        var events = 0, actions = 0;
        try {
            for (var _e = 0, _f = Array.from(this.timelineState.values()); _e < _f.length; _e++) {
                var timeline = _f[_e];
                timeline.update(deltaSeconds);
            }
            for (var _g = 0, ready_1 = ready; _g < ready_1.length; _g++) {
                var current = ready_1[_g];
                if (!this.active)
                    break;
                if (++events > MAX_EVENTS_PER_TICK)
                    fail("".concat(this.Id, ": event budget exceeded"));
                for (var _h = 0, _j = this.program.rules; _h < _j.length; _h++) {
                    var rule = _j[_h];
                    if (!this.active)
                        break;
                    if (rule.event.kind !== current.event.kind || (rule.event.kind === 'signal' && rule.event.id !== current.event.id) ||
                        (rule.event.kind === 'input' && (rule.event.action !== current.event.action || rule.event.phase !== current.event.phase)) ||
                        (rule.event.kind === 'timer' && rule.event.id !== current.event.id) ||
                        (rule.event.kind === 'contact' && (rule.event.left !== current.event.left || rule.event.right !== current.event.right ||
                            rule.event.leftRole !== current.event.leftRole || rule.event.rightRole !== current.event.rightRole ||
                            rule.event.phase !== current.event.phase)))
                        continue;
                    if (!rule.conditions.every(function (condition) { return _this.check(condition); }))
                        continue;
                    (_a = this.onTrace) === null || _a === void 0 ? void 0 : _a.call(this, rule.id, current.event);
                    for (var _k = 0, _l = rule.actions; _k < _l.length; _k++) {
                        var action = _l[_k];
                        if (!this.active)
                            break;
                        if (++actions > MAX_ACTIONS_PER_TICK)
                            fail("".concat(this.Id, ": action budget exceeded at ").concat(rule.id));
                        try {
                            this.run(action, current.deltaSeconds);
                        }
                        catch (error) {
                            throw new Error("".concat(this.Id, "/").concat(rule.id, ": ").concat(error instanceof Error ? error.message : String(error)));
                        }
                    }
                }
            }
        }
        catch (error) {
            this.clearActive();
            throw error;
        }
    };
    VisualBehaviorRunner.prototype.snapshot = function () {
        var variables = {};
        for (var _i = 0, _a = this.program.variables; _i < _a.length; _i++) {
            var definition = _a[_i];
            if (definition.scope === 'save')
                variables[definition.id] = this.get(definition.id);
        }
        return { schemaVersion: 1, programId: this.Id, variables: variables };
    };
    VisualBehaviorRunner.prototype.restore = function (snapshot) {
        if ((snapshot === null || snapshot === void 0 ? void 0 : snapshot.schemaVersion) !== 1 || snapshot.programId !== this.Id || !snapshot.variables || typeof snapshot.variables !== 'object')
            fail("".concat(this.Id, ": incompatible saved state"));
        var saved = this.program.variables.filter(function (variable) { return variable.scope === 'save'; });
        if (Object.keys(snapshot.variables).sort().join('|') !== saved.map(function (variable) { return variable.id; }).sort().join('|'))
            fail("".concat(this.Id, ": saved variable set changed"));
        for (var _i = 0, saved_1 = saved; _i < saved_1.length; _i++) {
            var variable = saved_1[_i];
            valueFor(variable, snapshot.variables[variable.id], "".concat(this.Id, " saved ").concat(variable.id));
        }
        for (var _a = 0, saved_2 = saved; _a < saved_2.length; _a++) {
            var variable = saved_2[_a];
            this.values.set(variable.id, snapshot.variables[variable.id]);
        }
    };
    VisualBehaviorRunner.prototype.check = function (condition) {
        var left = this.get(condition.variable), right = condition.value;
        switch (condition.operator) {
            case 'eq': return left === right;
            case 'ne': return left !== right;
            case 'lt': return left < right;
            case 'lte': return left <= right;
            case 'gt': return left > right;
            case 'gte': return left >= right;
        }
    };
    VisualBehaviorRunner.prototype.getTimeline = function (id) {
        var _this = this;
        var existing = this.timelineState.get(id);
        if (existing)
            return existing;
        var definition = this.program.timelines.find(function (item) { return item.id === id; });
        var timeline = new AnimationTimeline(definition.duration, definition.loop);
        var _loop_3 = function (track) {
            var target = {};
            Object.defineProperty(target, 'value', { set: function (value) { return _this.host.setTimelineProperty(track.object, track.property, value); } });
            timeline.addTrack({ target: target, property: 'value', keyframes: track.keyframes });
        };
        for (var _i = 0, _a = definition.tracks; _i < _a.length; _i++) {
            var track = _a[_i];
            _loop_3(track);
        }
        var _loop_4 = function (cue) {
            timeline.addCue(cue.time, function () { return _this.emit(cue.signal); });
        };
        for (var _b = 0, _c = definition.cues; _b < _c.length; _b++) {
            var cue = _c[_b];
            _loop_4(cue);
        }
        this.timelineState.set(id, timeline);
        return timeline;
    };
    VisualBehaviorRunner.prototype.run = function (action, deltaSeconds) {
        var _this = this;
        var _a, _b;
        if (action.kind === 'set')
            this.set(action.variable, action.value);
        else if (action.kind === 'add')
            this.set(action.variable, this.get(action.variable) + action.value);
        else if (action.kind === 'emit')
            this.emit(action.signal);
        else if (action.kind === 'move-object')
            this.host.moveObject(action.object, action.vx * deltaSeconds, action.vy * deltaSeconds);
        else if (action.kind === 'move-grid-object')
            this.host.moveGridObject(action.object, action.dc, action.dr);
        else if (action.kind === 'interact-grid') {
            if (this.host.interactGrid(action.actor, action.target))
                this.emit(action.signal);
        }
        else if (action.kind === 'switch-scene')
            this.host.switchScene(action.scene);
        else if (action.kind === 'play-sound')
            this.host.playSound(action.sound);
        else if (action.kind === 'set-sprite')
            this.host.setSprite(action.object, action.frame);
        else if (action.kind === 'play-animation')
            this.host.playAnimation(action.object, action.clip, (_a = action.restart) !== null && _a !== void 0 ? _a : false, action.direction);
        else if (action.kind === 'set-velocity')
            this.host.setVelocity(action.object, action.axis, action.value);
        else if (action.kind === 'jump-object')
            this.host.jumpObject(action.object, action.speed);
        else if (action.kind === 'start-timer') {
            var timer = this.timerState.get(action.timer);
            if (!timer.active || action.restart) {
                timer.remaining = this.program.rules.find(function (rule) { return rule.event.kind === 'timer' && rule.event.id === action.timer; }).event.seconds;
                timer.active = true;
            }
        }
        else if (action.kind === 'stop-timer')
            this.timerState.get(action.timer).active = false;
        else if (action.kind === 'play-timeline')
            this.getTimeline(action.timeline).play((_b = action.restart) !== null && _b !== void 0 ? _b : true);
        else if (action.kind === 'stop-timeline')
            this.getTimeline(action.timeline).stop();
        else if (action.kind === 'save-state')
            this.host.saveState(action.slot, this.snapshot());
        else if (action.kind === 'load-state') {
            var saved = this.host.loadState(action.slot, this.Id);
            if (!saved)
                fail("".concat(this.Id, ": no saved state in slot ").concat(action.slot));
            this.restore(saved);
        }
        else
            this.extensions[action.id].run({ deltaSeconds: deltaSeconds, get: function (name) { return _this.get(name); }, set: function (name, value) { return _this.set(name, value); }, emit: function (signal) { return _this.emit(signal); } }, Object.freeze(__assign({}, action.args)));
    };
    return VisualBehaviorRunner;
}());

/** Data-only scene that owns one managed UI layout and forwards its commands to visual rules. */
var ManagedVisualScene = /** @class */ (function (_super) {
    __extends(ManagedVisualScene, _super);
    function ManagedVisualScene(logger, id, game, layout, behaviorIds) {
        var _this = _super.call(this, logger, { id: id }) || this;
        _this.game = game;
        _this.layout = layout;
        _this.behaviorIds = behaviorIds;
        _this.mountedUi = null;
        return _this;
    }
    ManagedVisualScene.prototype.activateVisualBehaviors = function () {
        var _this = this;
        var _a;
        if (this.mountedUi)
            return;
        _super.prototype.activateVisualBehaviors.call(this);
        try {
            var commands = {};
            var _loop_1 = function (node) {
                if (node.command) {
                    commands[node.command] = function () {
                        var _a;
                        for (var _i = 0, _b = _this.behaviorIds; _i < _b.length; _i++) {
                            var id = _b[_i];
                            (_a = _this.getVisualBehavior(id)) === null || _a === void 0 ? void 0 : _a.emit(node.command);
                        }
                    };
                }
            };
            for (var _i = 0, _b = this.layout.nodes; _i < _b.length; _i++) {
                var node = _b[_i];
                _loop_1(node);
            }
            for (var _c = 0, _d = this.layout.nodes; _c < _d.length; _c++) {
                var node = _d[_c];
                var _loop_2 = function (choice) {
                    commands[choice.command] = function () {
                        var _a;
                        for (var _i = 0, _b = _this.behaviorIds; _i < _b.length; _i++) {
                            var id = _b[_i];
                            (_a = _this.getVisualBehavior(id)) === null || _a === void 0 ? void 0 : _a.emit(choice.command);
                        }
                    };
                };
                for (var _e = 0, _f = (_a = node.choices) !== null && _a !== void 0 ? _a : []; _e < _f.length; _e++) {
                    var choice = _f[_e];
                    _loop_2(choice);
                }
            }
            this.mountedUi = mountManagedUI(this.game, this.layout, { commands: commands, accessibilityHost: this.game.Config.accessibilityHost });
        }
        catch (error) {
            _super.prototype.deactivateVisualBehaviors.call(this);
            throw error;
        }
    };
    ManagedVisualScene.prototype.deactivateVisualBehaviors = function () {
        var _a;
        (_a = this.mountedUi) === null || _a === void 0 ? void 0 : _a.dispose();
        this.mountedUi = null;
        _super.prototype.deactivateVisualBehaviors.call(this);
    };
    ManagedVisualScene.prototype.onUpdate = function (game, deltaSeconds) {
        var _a;
        _super.prototype.onUpdate.call(this, game, deltaSeconds);
        (_a = this.mountedUi) === null || _a === void 0 ? void 0 : _a.update(deltaSeconds);
    };
    ManagedVisualScene.prototype.onDraw = function (game, deltaSeconds) {
        _super.prototype.onDraw.call(this, game, deltaSeconds);
        this.refreshVisualLabels();
        game.UI.draw(game.Viewport);
    };
    /** @internal Synchronizes attached visual variables before UI drawing. */
    ManagedVisualScene.prototype.refreshVisualLabels = function () {
        var _a, _b;
        for (var _i = 0, _c = this.layout.nodes; _i < _c.length; _i++) {
            var node = _c[_i];
            if (node.variableBinding) {
                var _d = node.variableBinding.split('.'), behaviorId = _d[0], variableId = _d[1];
                var runner = this.getVisualBehavior(behaviorId);
                var label = (_a = this.mountedUi) === null || _a === void 0 ? void 0 : _a.nodes.get(node.id);
                if (!runner || !(label instanceof UILabel))
                    throw new Error("Visual UI ".concat(this.Id, "/").concat(node.id, ": unavailable binding ").concat(node.variableBinding));
                label.text = ((_b = node.text) !== null && _b !== void 0 ? _b : '') + String(runner.get(variableId));
            }
        }
    };
    return ManagedVisualScene;
}(Scene));

/** Binds built-in visual rules to one scene and the existing fixed-step game input. */
function createVisualSceneHost(game, scene, playSound, frameSheets, saves, ownerObject, clips) {
    if (frameSheets === void 0) { frameSheets = []; }
    if (clips === void 0) { clips = []; }
    var resolve = function (name) { return name === 'self' && ownerObject ? ownerObject : name; };
    var sheets = new Map(frameSheets.map(function (sheet) { return [sheet.id, sheet]; }));
    var animations = new Map(clips.map(function (clip) { return [clip.id, clip]; }));
    var worldRegions = function (name) {
        var element = scene.Elements.get(resolve(name));
        var sprite = element.Config.sprite;
        if (!sprite)
            return [];
        var separator = sprite.indexOf('/');
        var sheet = sheets.get(sprite.slice(0, separator));
        var frame = sheet === null || sheet === void 0 ? void 0 : sheet.frames.find(function (candidate) { return candidate.id === sprite.slice(separator + 1); });
        if (!sheet || !frame)
            throw new Error("Visual contact ".concat(name, ": unknown managed frame ").concat(sprite));
        return frame.regions.map(function (region) { return frameRegionToWorld(element, sheet, frame, region); });
    };
    return {
        input: game.Input,
        moveObject: function (name, dx, dy) {
            var _a;
            var element = scene.Elements.get(resolve(name));
            var pos = (_a = element.Config.pos) !== null && _a !== void 0 ? _a : { x: 0, y: 0 };
            element.Config.pos = { x: pos.x + dx, y: pos.y + dy };
        },
        moveGridObject: function (name, dc, dr) { return scene.tryMoveGridObject(resolve(name), dc, dr); },
        interactGrid: function (actor, target) { return scene.canInteractGrid(resolve(actor), resolve(target)); },
        switchScene: function (id) { if (game.Loading)
            game.Scenes.loadTo(id, game);
        else
            game.Scenes.switchTo(id, game); },
        playSound: playSound !== null && playSound !== void 0 ? playSound : (function (id) { void game.Sounds.play(id).catch(function (error) { return game.Logger.warn("Visual sound ".concat(id, ": ").concat(String(error))); }); }),
        setSprite: function (name, frame) {
            var element = scene.Elements.get(resolve(name));
            if (element instanceof ManagedVisualElement)
                element.setManagedFrame(frame);
            else
                element.Config.sprite = frame;
        },
        playAnimation: function (name, clipId, restart, direction) {
            var _a;
            var element = scene.Elements.get(resolve(name));
            var clip = animations.get(clipId);
            var sheet = clip && sheets.get((_a = clip.frames[0]) === null || _a === void 0 ? void 0 : _a.split('/')[0]);
            if (!(element instanceof ManagedVisualElement) || !clip || !sheet)
                throw new Error("Visual animation ".concat(name, ": unavailable managed clip ").concat(clipId));
            element.onAnimationEvent = function (id) { return scene.emitVisualSignal(id, element.Config.name); };
            element.playManagedAnimation(sheet, clip, restart, direction);
        },
        setVelocity: function (name, axis, value) { scene.setVisualVelocity(resolve(name), axis === 'x' ? value : undefined, axis === 'y' ? value : undefined); },
        jumpObject: function (name, speed) { return scene.jumpVisualObject(resolve(name), speed); },
        setTimelineProperty: function (name, property, value) {
            var _a, _b;
            var resolved = resolve(name);
            if (!scene.Elements.has(resolved))
                return; // The target may have been removed during a running scene.
            var config = scene.Elements.get(resolved).Config;
            if (property === 'x' || property === 'y') {
                (_a = config.pos) !== null && _a !== void 0 ? _a : (config.pos = { x: 0, y: 0 });
                config.pos[property] = value;
            }
            else if (property === 'scale') {
                (_b = config.size) !== null && _b !== void 0 ? _b : (config.size = { width: 10, height: 10, scale: 1 });
                config.size.scale = value;
            }
            else
                config[property] = value;
        },
        contact: function (left, right, leftRole, rightRole) {
            var _a, _b, _c, _d, _e, _f, _g, _h;
            var a = scene.Elements.get(resolve(left)), b = scene.Elements.get(resolve(right));
            return frameRegionsOverlap(worldRegions(left), worldRegions(right), leftRole, rightRole, (_b = (_a = a.Config.collisions) === null || _a === void 0 ? void 0 : _a.layer) !== null && _b !== void 0 ? _b : 1, (_d = (_c = a.Config.collisions) === null || _c === void 0 ? void 0 : _c.mask) !== null && _d !== void 0 ? _d : 0xffffffff, (_f = (_e = b.Config.collisions) === null || _e === void 0 ? void 0 : _e.layer) !== null && _f !== void 0 ? _f : 1, (_h = (_g = b.Config.collisions) === null || _g === void 0 ? void 0 : _g.mask) !== null && _h !== void 0 ? _h : 0xffffffff);
        },
        saveState: saves ? function (slot, snapshot) { saves.save("".concat(scene.Id, "/").concat(ownerObject ? "".concat(encodeURIComponent(ownerObject), "/") : '').concat(snapshot.programId, "/").concat(slot), snapshot); } : undefined,
        loadState: saves ? function (slot, programId) { var _a, _b; return (_b = (_a = saves.load("".concat(scene.Id, "/").concat(ownerObject ? "".concat(encodeURIComponent(ownerObject), "/") : '').concat(programId, "/").concat(slot))) === null || _a === void 0 ? void 0 : _a.data) !== null && _b !== void 0 ? _b : null; } : undefined,
    };
}

export { AnimationPlayer, AnimationTimeline, AssetManifestLoader, Blackboard, Camera2D, CollisionBox, CollisionSets, CollisionSystem, DialogRunner, Easing, FrameAnimationController, Game, GameElement, GameElementManager, GameFontManager, GameLog, GameLogLevels, GameMouseButtons, GameViewport, GridPathfinder, InputManager, KinematicBody, Lighting2D, LoadingBatch, LoadingError, LoadingScreen, LoadingSession, LocalizationManager, ManagedTileMap, ManagedVisualElement, ManagedVisualScene, ObjectPool, ParallaxLayer, ParticleEmitter, PhysicsContacts2D, PrefabRegistry, SCENE_SCHEMA_VERSION, SaveManager, Scene, SceneManager, SceneSerializer, Signal, SoundChannel, SoundMixer, SpatialHash, SpriteManager, StateMachine, TileMap, TimerManager, TweenManager, UIButton, UICheckbox, UIDialogBox, UILabel, UIManager, UINode, UIPanel, UIProgressBar, UIScrollView, UISlider, UIStack, UITextInput, VersionChecker, VisualBehaviorRunner, WebGL2Renderer, appendCacheBust, boxesOverlap, createManagedLighting, createVisualSceneHost, drawNineSlice, frameRegionToWorld, frameRegionToWorldAt, frameRegionsOverlap, generateConfig, isoToWorld, mountGameShell, mountManagedUI, mountManagedUIAccessibility, occupiedFootprintCells, parseCssColorRgba, pickRaisedSurface, pickRaisedTopCell, raisedGroundAnchor, raisedTopVertex, resolveManagedUIBounds, rotateFootprintOffset, sampleFramePhysics2D, samplePhysics2D, validateElevatedGridGeometry, validateManagedLighting, validateManagedUILayout, validateVisualBehavior, worldToIso };
//# sourceMappingURL=index.js.map
