import css from "./style.css?inline";

let style: HTMLStyleElement | null = null;
let users = 0;

/**
 * Adds the styles of the control to the page, the first control adds them.
 */
export function addStyle() {
    if (users++ === 0) {
        style = document.createElement("style");
        style.textContent = css;
        document.head.appendChild(style);
    }
}

/**
 * Removes the styles from the page when the last control is removed.
 */
export function releaseStyle() {
    if (users > 0 && --users === 0) {
        style?.remove();
        style = null;
    }
}
