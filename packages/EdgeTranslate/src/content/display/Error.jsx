/** @jsx h */
import { h } from "preact";
import styled from "styled-components";
import { useEffect, useRef } from "preact/hooks";
import { ContentWrapperCenterClassName } from "./Panel.jsx";
import { CircleAlert as ErrorIcon } from "lucide-preact";
import { translationColors as colors } from "common/scripts/uiTheme.js";
import Channel from "common/scripts/channel.js";

const channel = new Channel();

function formatErrorValue(value) {
    if (value === undefined || value === null || value === "") return "";
    if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
        return String(value);
    }
    try {
        return JSON.stringify(value);
    } catch {
        return String(value);
    }
}

/**
 * @param {{
 *   error: {
 *     errorType: "API_ERR" | "NET_ERR",
 *     errorCode: Number,
 *     errorMsg: string,
 *     errorAct: Object?,
 *   },
 *   onRetry?: () => void,
 * }} props error info
 *
 * @returns {h.JSX.Element} element
 */
export default function Error(props) {
    const errorElRef = useRef();
    const error = props.error || {};
    /**
     * To align the error content align in the vertical center.
     */
    useEffect(() => {
        const wrapperElement = errorElRef.current?.parentElement?.parentElement;
        if (!wrapperElement) return undefined;
        wrapperElement.classList.add(ContentWrapperCenterClassName);
        return () => {
            wrapperElement.classList.remove(ContentWrapperCenterClassName);
        };
    }, []);
    const codeText = formatErrorValue(error.errorCode);
    const msgText = formatErrorValue(error.errorMsg);
    const actText = error.errorAct ? formatErrorValue(error.errorAct) : "";
    return (
        <ErrorContainer ref={errorElRef} role="alert" aria-live="assertive">
            <ErrorInfo>
                <StyledErrorIcon aria-hidden="true" />
                <ErrorType>
                    {error.errorType === "API_ERR"
                        ? chrome.i18n.getMessage("APIERR")
                        : chrome.i18n.getMessage("NETERR")}
                </ErrorType>
                {codeText && (
                    <ErrorMessage>
                        {`${chrome.i18n.getMessage("ERR_CODE")}: ${codeText}`}
                    </ErrorMessage>
                )}
                {msgText && (
                    <ErrorMessage>
                        {`${chrome.i18n.getMessage("ERR_MSG")}: ${msgText}`}
                    </ErrorMessage>
                )}
                {actText && (
                    <ErrorDetails>
                        <summary>{chrome.i18n.getMessage("ERR_ACT")}</summary>
                        <ErrorDetailCode>{actText}</ErrorDetailCode>
                    </ErrorDetails>
                )}
                <ErrorActions>
                    {typeof props.onRetry === "function" && (
                        <PrimaryActionButton type="button" onClick={props.onRetry}>
                            {chrome.i18n.getMessage("Retranslate") || "Retry"}
                        </PrimaryActionButton>
                    )}
                    <SecondaryActionButton
                        type="button"
                        onClick={() => channel.emit("open_options_page")}
                    >
                        {chrome.i18n.getMessage("Settings") || "Settings"}
                    </SecondaryActionButton>
                </ErrorActions>
            </ErrorInfo>
        </ErrorContainer>
    );
}

const ErrorContainer = styled.div`
    height: 100%;
    display: flex;
    flex-direction: column;

    // "justify-content: center;" may cause part of content hidden when overflowing, so we use pseudo elements to simulate its effect.
    &::before,
    &::after {
        content: "";
        flex: 1;
    }
`;

const ErrorInfo = styled.div`
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
    margin: 8% 6%;
`;

const StyledErrorIcon = styled(ErrorIcon)`
    width: 48px;
    height: 48px;
    display: block;
    align-self: center;
    margin-bottom: 4px;
    color: ${(props) => (props.theme?.isDark ? colors.saffron : colors.clay)};

    &:hover {
        color: ${(props) => (props.theme?.isDark ? colors.saffron : colors.clay)};
    }
`;

const ErrorType = styled.p`
    margin: 0;
    font-weight: bold;
    font-size: 20px;
    color: ${(props) => props.theme?.isDark ? colors.darkText : colors.ink};
`;

const ErrorMessage = styled.p`
    margin: 0;
    font-size: 14px;
    line-height: 1.55;
    word-break: break-word;
    color: ${(props) => props.theme?.isDark ? colors.darkMuted : colors.muted};
`;

const ErrorDetails = styled.details`
    width: 100%;
    font-size: 13px;
    color: ${(props) => (props.theme?.isDark ? colors.darkMuted : colors.muted)};
    summary {
        cursor: pointer;
    }
`;

const ErrorDetailCode = styled.pre`
    margin: 6px 0 0;
    padding: 8px;
    border-radius: 6px;
    overflow-x: auto;
    font-size: 12px;
    background: ${(props) =>
        props.theme?.isDark ? "rgba(255, 249, 232, 0.08)" : "rgba(43, 37, 26, 0.06)"};
    color: ${(props) => (props.theme?.isDark ? colors.darkText : colors.ink)};
`;

const ErrorActions = styled.div`
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-top: 8px;
`;

const PrimaryActionButton = styled.button`
    min-height: 36px;
    padding: 6px 14px;
    border-radius: 8px;
    border: 1px solid ${colors.deepBlue};
    background: ${colors.saffron};
    color: ${colors.ink};
    font: inherit;
    font-size: 14px;
    font-weight: 700;
    cursor: pointer;
    &:focus-visible {
        outline: 2px solid ${(props) => (props.theme?.isDark ? colors.saffron : colors.deepBlue)};
        outline-offset: 2px;
    }
`;

const SecondaryActionButton = styled.button`
    min-height: 36px;
    padding: 6px 14px;
    border-radius: 8px;
    border: 1px solid ${(props) => (props.theme?.isDark ? colors.darkMuted : colors.inputBorder)};
    background: transparent;
    color: ${(props) => (props.theme?.isDark ? colors.darkText : colors.ink)};
    font: inherit;
    font-size: 14px;
    cursor: pointer;
    &:focus-visible {
        outline: 2px solid ${(props) => (props.theme?.isDark ? colors.saffron : colors.deepBlue)};
        outline-offset: 2px;
    }
`;
