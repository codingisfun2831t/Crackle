import { Crackle } from "./crackle";
import { API } from "./api";

export class Addon {
    addonCode: string | undefined;
    id: "unnammed-addon" | undefined;
    name: "Unnamed Addon" | undefined;
    author: "John Doe" | undefined;
    version: "1.0" | undefined;
    description: "No Description Provided" | undefined;
    do_menu: false | undefined;
    crackle: Crackle | null
    api: API | null;
    
    constructor(crackle: Crackle) {
        this.crackle = crackle;
        this.api = new API(this);
    }

    onLoad() {}
    onUnload() {}

    // sparkle compatibility:
    cleanupFunc() {}
}