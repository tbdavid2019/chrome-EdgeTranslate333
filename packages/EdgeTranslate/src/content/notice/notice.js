/**
 * module: content
 * part: notice
 * function: do some i18n for notice.html
 */

import {
    resolveAppearanceState,
    watchSystemTheme,
} from "common/scripts/appearance.js";
import { i18nHTML } from "common/scripts/common.js";
import {
    DEFAULT_SETTINGS,
    getOrSetDefaultSettings,
} from "common/scripts/settings.js";

window.onload = () => {
    i18nHTML();
    document.documentElement.lang = chrome.i18n.getUILanguage();

    const matchMediaFn =
        typeof window !== "undefined" && typeof window.matchMedia === "function"
            ? window.matchMedia.bind(window)
            : undefined;
    const applyAppearance = (appearance) => {
        const state = resolveAppearanceState(appearance, {
            matchMedia: matchMediaFn,
        });
        document.documentElement.classList.toggle("dark", !!state.isDark);
    };

    getOrSetDefaultSettings("Appearance", DEFAULT_SETTINGS).then((result) => {
        applyAppearance(result.Appearance);
    });

    chrome.storage.onChanged.addListener((changes, area) => {
        if (area !== "sync" || !changes.Appearance) return;
        applyAppearance(changes.Appearance.newValue);
    });

    watchSystemTheme(() => {
        getOrSetDefaultSettings("Appearance", DEFAULT_SETTINGS).then((result) => {
            if (
                resolveAppearanceState(result.Appearance, {
                    matchMedia: matchMediaFn,
                }).themeMode === "auto"
            ) {
                applyAppearance(result.Appearance);
            }
        });
    }, matchMediaFn);

    document.getElementById("permissionPage").addEventListener("click", (event) => {
        event.preventDefault();
        chrome.tabs.create({
            url: `chrome://extensions/?id=${chrome.runtime.id}`,
        });
    });

    const reasonsList = document.getElementById("reasonsList");
    if (BROWSER_ENV === "firefox") {
        const chromeReason = document.getElementById("chromeReason");
        reasonsList.removeChild(chromeReason);
    } else {
        const firefoxReason = document.getElementById("firefoxReason");
        reasonsList.removeChild(firefoxReason);
    }
};
