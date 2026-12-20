import { PronunciationSpeed, TranslationResult } from "../types";

/**
 * Supported languages.
 */
const LANGUAGES: [string, string][] = [
    ["auto", "auto"],
    ["bg", "bg"],
    ["et", "et"],
    ["pl", "pl"],
    ["da", "da"],
    ["de", "de"],
    ["ru", "ru"],
    ["fr", "fr"],
    ["fi", "fi"],
    ["nl", "nl"],
    ["zh-CN", "zh"],
    ["cs", "cs"],
    ["lv", "lv"],
    ["lt", "lt"],
    ["ro", "ro"],
    ["pt", "pt"],
    ["ja", "ja"],
    ["sv", "sv"],
    ["sk", "sk"],
    ["sl", "sl"],
    ["es", "es"],
    ["el", "el"],
    ["hu", "hu"],
    ["it", "it"],
    ["en", "en"],
];

/**
 * DeepL translator interface.
 */
class DeepLTranslator {
    /**
     * DeepL translate home page.
     */
    HOME_PAGE = "https://www.deepl.com/translator";

    /**
     * Language to translator language code.
     */
    LAN_TO_CODE = new Map(LANGUAGES);

    /**
     * Translator language code to language.
     */
    CODE_TO_LAN = new Map(LANGUAGES.map(([lan, code]) => [code, lan]));
    langDetector: any;
    TTSEngine: any;
    deepLIframe: HTMLIFrameElement | null = null;

    constructor(langDetector: any, TTSEngine: any) {
        /**
         * DeepL needs help from other translators.
         */
        this.langDetector = langDetector;
        this.TTSEngine = TTSEngine;
    }

    /**
     * Create the iframe.
     */
    private createIframe(): HTMLIFrameElement {
        if (typeof document === "undefined" || typeof window === "undefined" || !document.body) {
            throw new Error("DeepL iframe translation requires a document context.");
        }
        if (this.deepLIframe) return this.deepLIframe;
        this.deepLIframe = document.createElement("iframe");
        document.body.appendChild(this.deepLIframe);
        this.deepLIframe.src = this.HOME_PAGE;
        return this.deepLIframe;
    }

    /**
     * Get supported languages of this API.
     *
     * @returns supported languages
     */
    supportedLanguages() {
        return new Set(this.LAN_TO_CODE.keys());
    }

    /**
     * Detect language of given text.
     *
     * @param text text to detect
     *
     * @returns detected language Promise
     */
    async detect(text: string) {
        return await this.langDetector.detect(text);
    }

    /**
     * Translate given text.
     *
     * @param text text to translate
     * @param from source language
     * @param to target language
     *
     * @returns translation Promise
     */
    async translate(text: string, from: string, to: string) {
        try {
            const iframe = this.createIframe();
            const result = await new Promise<string>((resolve, reject) => {
                let listener: (msg: MessageEvent) => void;
                /**
                 * Prevent infinitely waiting for the result.
                 */
                const timeoutId = setTimeout(() => {
                    window.removeEventListener("message", listener);
                    reject({ status: 408, errorMsg: "Request timeout!" });
                }, 10000);

                /**
                 * Wait for the iframe to send back translate result.
                 */
                listener = (msg: MessageEvent) => {
                    if (msg.origin !== "https://www.deepl.com") return;
                    if (!msg.data || typeof msg.data !== "object") return;
                    if (msg.data.type !== "edge_translate_deepl_response") return;

                    window.removeEventListener("message", listener);
                    clearTimeout(timeoutId);

                    if (msg.data.status === 200) resolve(msg.data.result as string);
                    else reject(msg.data);
                };
                window.addEventListener("message", listener);

                /**
                 * Request the iframe to start translating.
                 */
                iframe.contentWindow!.postMessage(
                    {
                        type: "edge_translate_deepl_request",
                        url: `${this.HOME_PAGE}#${this.LAN_TO_CODE.get(
                            from
                        )}/${this.LAN_TO_CODE.get(to)}/${encodeURIComponent(
                            text.replaceAll("/", "\\/") // Escape '/', or the text will be truncated at the first '/'.
                        )}`,
                    },
                    this.HOME_PAGE
                );
            });

            return { mainMeaning: result, originalText: text } as TranslationResult;
        } catch (error: any) {
            /**
             * Status 408 means we can not communicate with the iframe. Thus we have to recreate it.
             */
            if (error.status === 408) {
                if (this.deepLIframe?.parentNode) {
                    this.deepLIframe.parentNode.removeChild(this.deepLIframe);
                }
                this.deepLIframe = null;
                this.createIframe();
            }

            error.errorCode = error.status || 0;
            error.errorMsg = error.errorMsg || error.message;
            error.errorAct = {
                api: "deepl",
                action: "translate",
                text,
                from,
                to,
            };
            throw error;
        }
    }

    /**
     * Pronounce given text.
     *
     * @param text text to pronounce
     * @param language language of text
     * @param speed "fast" or "slow"
     *
     * @returns pronounce finished
     */
    async pronounce(text: string, language: string, speed: PronunciationSpeed) {
        return await this.TTSEngine.pronounce(text, language, speed);
    }

    /**
     * Pause pronounce.
     */
    stopPronounce() {
        this.TTSEngine.stopPronounce();
    }
}

export default DeepLTranslator;
