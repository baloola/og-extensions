import { Ruler, type IRulerParams } from "./Ruler";
import { HeightRulerScene } from "./HeightRulerScene";

export interface IHeightRulerParams extends IRulerParams {}

export class HeightRuler extends Ruler {
    constructor(options: IHeightRulerParams = {}) {
        super(options);
        this._rulerScene = new HeightRulerScene({
            name: `heightRulerScene:${this.__id}`,
            ignoreTerrain: false
        });
    }
}
