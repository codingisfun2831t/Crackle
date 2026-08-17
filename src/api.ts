import { Crackle } from "./crackle";
import { Addon } from "./addon";

export class API {
    addon: Addon | null;
    world: WorldMorph | null;
    ide: IDE_Morph | null;
    crackle: Crackle | null;
    
    constructor(addon: Addon) {
        this.addon = addon;
        this.crackle = addon.crackle!;
        this.ide = this.crackle.ide;
        this.world = this.crackle.world;
    }
}