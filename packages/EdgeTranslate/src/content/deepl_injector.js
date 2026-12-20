/**
 * Update the href of the frame to get the translate result and send it back to translator.
 *
 * @returns {void} nothing
 */
(() => {
    /**
     * Do not inject in normal page.
     */
    if (window === window.parent) return;

    window.addEventListener("message", (msg) => {
        if (msg.source !== window.parent) return;
        if (!msg.data || typeof msg.data !== "object") return;
        if (msg.data.type !== "edge_translate_deepl_request") return;

        // Only allow requests from a valid web page or extension origin.
        let replyOrigin;
        try {
            const senderUrl = new URL(msg.origin);
            const allowedProtocols = [
                "https:",
                "http:",
                "chrome-extension:",
                "moz-extension:",
                "safari-web-extension:",
            ];
            if (!allowedProtocols.includes(senderUrl.protocol)) return;
            replyOrigin = senderUrl.origin === "null" ? msg.origin : senderUrl.origin;
        } catch {
            return;
        }

        let targetUrl;
        try {
            targetUrl = new URL(msg.data.url);
        } catch {
            return;
        }
        if (
            targetUrl.origin !== "https://www.deepl.com" ||
            !targetUrl.pathname.startsWith("/translator")
        ) {
            return;
        }

        /**
         * Count the time that we have waited for.
         */
        let checkCnt = 0;

        /**
         * Update the href of the frame to get the translate result.
         */
        window.location.href = targetUrl.href;

        /**
         * Periodically check whether the translating has been finished.
         */
        const intervalId = setInterval(() => {
            /**
             * "lmt__target_textarea" is the element which holds the translate result.
             */
            const targetTextAreas = document.getElementsByClassName("lmt__target_textarea");
            const targetEl = targetTextAreas && targetTextAreas.length > 0 ? targetTextAreas[0] : null;
            const rawText = targetEl ? (targetEl.value ?? targetEl.innerText) : "";
            const result = typeof rawText === "string" ? rawText.trim() : "";

            if (result.length > 0) {
                /**
                 * Got the translating result, send it back.
                 */
                window.parent.postMessage(
                    { type: "edge_translate_deepl_response", status: 200, result },
                    replyOrigin
                );
                clearInterval(intervalId);
            } else if (++checkCnt > 10) {
                /**
                 * Waited for too long, stop waiting and signal translator.
                 */
                window.parent.postMessage(
                    {
                        type: "edge_translate_deepl_response",
                        status: 504,
                        errorMsg: "Wait result timeout!",
                    },
                    replyOrigin
                );
                clearInterval(intervalId);
            }
        }, 500);
    });
})();
