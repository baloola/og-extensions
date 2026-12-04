import { createEvents, ui, utils, type EventsHandler } from "@openglobus/og";
import { IObject3dItem } from "./Object3dCollection";

type Object3dItemViewEvents = ["click"];

const EVENT_NAMES: Object3dItemViewEvents = ["click"];

const ITEM_TEMPLATE = `<button class="og-object3d-collection__item">
        <div class="og-object3d-collection__item_name">{name}</div>
    </button>`;

export class Object3dItemView extends ui.View<IObject3dItem> {
    public override events: EventsHandler<Object3dItemViewEvents> & EventsHandler<ui.ViewEventsList>;

    constructor(params: ui.IViewParams) {
        super({
            template: utils.stringTemplate(ITEM_TEMPLATE, {
                name: params.model.name
            }),
            ...params
        });

        //@ts-ignore
        this.events = createEvents<Object3dItemViewEvents>(EVENT_NAMES);
    }

    public override render(params?: any): this {
        super.render(params);
        this.el?.addEventListener("click", (e) => {
            this.events.dispatch(this.events.click, this.model, this, e);
        });
        return this;
    }
}
