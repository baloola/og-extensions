import { Control, LonLat, ui } from "@openglobus/og";
import type { IControlParams } from "@openglobus/og";
import { addStyle, releaseStyle } from "./style";

const ICON_BUTTON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm8.94 3A8.99 8.99 0 0 0 13 3.06V1h-2v2.06A8.99 8.99 0 0 0 3.06 11H1v2h2.06A8.99 8.99 0 0 0 11 20.94V23h2v-2.06A8.99 8.99 0 0 0 20.94 13H23v-2h-2.06zM12 19a7 7 0 1 1 0-14 7 7 0 0 1 0 14z"/></svg>`;

const TITLE = "My location";

const PENDING_CLASS = "og-mylocation-button__pending";
const ERROR_CLASS = "og-mylocation-button__error";
const MESSAGE_CLASS = "og-mylocation-message";

const MESSAGE_DURATION = 5000;

const DEFAULT_MAX_ALTITUDE = 5000;

/**
 * Free space around the accuracy circle.
 */
const ACCURACY_MARGIN = 1.2;

const DEFAULT_POSITION_OPTIONS: PositionOptions = {
    enableHighAccuracy: true,
    timeout: 10000
};

/**
 * Messages by GeolocationPositionError.code
 */
const ERROR_MESSAGES: Record<number, string> = {
    1: "Location access is denied",
    2: "Location is unavailable",
    3: "Location request timed out"
};

export interface IMyLocationParams extends IControlParams {
    maxAltitude?: number;
    positionOptions?: PositionOptions;
}

/**
 * Map button that requests the current position of the device and centers the map on it.
 *
 * The position is requested only by a click. Browsers provide it only to secure pages (https or localhost).
 * @param {IMyLocationParams} [options] - Control options:
 * @param {number} [options.maxAltitude=5000] - Maximal camera altitude over the terrain at the position, in meters.
 * A camera that is already lower keeps its altitude. When the position is not accurate, the camera goes higher
 * than that, to show the whole area where the device can be.
 * @param {PositionOptions} [options.positionOptions] - Browser geolocation request options.
 */
export class MyLocation extends Control {
    public maxAltitude: number;

    protected _positionOptions: PositionOptions;
    protected _btn: ui.Button | null;
    protected _message: HTMLElement | null;
    protected _messageTimer: ReturnType<typeof setTimeout> | undefined;
    protected _isPending: boolean;

    /**
     * Identifies the last request, answers to the previous ones are ignored.
     */
    protected _requestId: number;

    constructor(options: IMyLocationParams = {}) {
        super({ name: "MyLocation", ...options });

        this.maxAltitude = options.maxAltitude ?? DEFAULT_MAX_ALTITUDE;
        this._positionOptions = { ...DEFAULT_POSITION_OPTIONS, ...options.positionOptions };
        this._btn = null;
        this._message = null;
        this._messageTimer = undefined;
        this._isPending = false;
        this._requestId = 0;
    }

    public override oninit() {
        addStyle();

        this._btn = new ui.Button({
            classList: ["og-map-button", "og-mylocation-button"],
            icon: ICON_BUTTON_SVG,
            title: TITLE
        });

        this._btn.appendTo(this.renderer!.topRightContainer());
        this._btn.events.on("click", this.locate);
    }

    public override onremove() {
        this._requestId++;
        this._isPending = false;
        this._hideMessage();

        if (this._btn) {
            this._btn.remove();
            this._btn = null;
            releaseStyle();
        }
    }

    /**
     * Requests the current position and flies to it. Does nothing while the previous request is not answered.
     */
    public locate = () => {
        if (this._isPending || !this.planet) return;

        this._clearError();

        if (!navigator.geolocation) {
            this._showError("Location is not supported");
            return;
        }

        const requestId = ++this._requestId;
        this._setPending(true);

        navigator.geolocation.getCurrentPosition(
            (position: GeolocationPosition) => {
                if (requestId !== this._requestId) return;
                this._setPending(false);
                void this._flyTo(position.coords, requestId);
            },
            (error: GeolocationPositionError) => {
                if (requestId !== this._requestId) return;
                this._setPending(false);
                this._showError(ERROR_MESSAGES[error.code] || ERROR_MESSAGES[2], error.message);
            },
            this._positionOptions
        );
    };

    protected async _flyTo({ longitude, latitude, accuracy }: GeolocationCoordinates, requestId: number) {
        const ground = await this.planet!.getHeightAboveELL(new LonLat(longitude, latitude));

        // The control was removed or the button was clicked again while the terrain was loading
        if (requestId !== this._requestId || !this.planet) return;

        const altitude = Math.max(
            Math.min(this.planet.camera.getAltitude(), this.maxAltitude),
            this._getAccuracyAltitude(accuracy)
        );
        this.planet.flyLonLat(new LonLat(longitude, latitude, ground + altitude));
    }

    /**
     * Returns the altitude that fits the accuracy circle in the view.
     */
    protected _getAccuracyAltitude(accuracy: number): number {
        const camera = this.planet!.camera;
        const viewAngle = Math.min(camera.verticalViewAngle, camera.horizontalViewAngle);
        return ((accuracy || 0) * ACCURACY_MARGIN) / Math.tan((viewAngle * Math.PI) / 360);
    }

    protected _setPending(isPending: boolean) {
        this._isPending = isPending;
        this._btn?.el?.classList.toggle(PENDING_CLASS, isPending);
    }

    protected _showError(message: string, details: string = "") {
        console.warn(`MyLocation: ${message}${details && ` (${details})`}`);

        const el = this._btn?.el;
        if (!el) return;

        el.classList.add(ERROR_CLASS);
        el.title = `${TITLE}: ${message}`;

        this._message = document.createElement("div");
        this._message.className = MESSAGE_CLASS;
        this._message.setAttribute("role", "alert");
        this._message.textContent = message;
        el.appendChild(this._message);

        this._messageTimer = setTimeout(() => this._hideMessage(), MESSAGE_DURATION);
    }

    protected _clearError() {
        this._hideMessage();

        const el = this._btn?.el;
        if (el) {
            el.classList.remove(ERROR_CLASS);
            el.title = TITLE;
        }
    }

    protected _hideMessage() {
        clearTimeout(this._messageTimer);
        this._message?.remove();
        this._message = null;
    }
}
