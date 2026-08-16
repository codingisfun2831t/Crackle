import { isPushButton, isSymbol } from "./typeguards";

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

export class Addon extends EventTarget {
    addonCode: string | undefined;
    main: Function | undefined;
    cleanupFunc: Function | undefined;
    id: "unnammed-addon" | undefined;
    name: "Unnamed Addon" | undefined;
    author: "John Doe" | undefined;
    description: "No Description Provided" | undefined;
    do_menu: false | undefined;
    crackle: Crackle | null
    api: API | null;
    constructor(crackle: Crackle) {
        super();
        this.crackle = crackle;
        this.api = new API(this);
    }
}

window.Mod = Addon;
window.Addon = Addon;

export class Crackle {
    private static BUTTON_SPACING = 5;

    static CRACKLE_VERSION = "0.1"
    static CRACKLE_SOURCE = "//git.hermits.cc/codingisfun2831t/Crackle/"
    static CRACKLE_MOD_SAVE_KEY = "__crackle_saved_addons"

    static STORAGE = {
        get: (e: string) => localStorage.getItem(e),
        set: (e: string, t: string | null | undefined) => 
            t == null ? localStorage.removeItem(e) : localStorage.setItem(e, t)
    }

    world: WorldMorph | null;
    ide: IDE_Morph | null;

    addonButton: PushButtonMorph | null;

    loadedAddons: Addon[];

    constructor() {
        this.world = null;
        this.ide = null;
        this.addonButton = null;
        this.loadedAddons = [];
    }

    public findAddonById(id: string) {
        return this.loadedAddons.find((addon) => addon.id == id);
    }

    public loadAddon(code: string | null) {
        if (typeof code !== "string") {
            return;
        };
        let mod = new (Function(code!)())(this);
        mod.addonCode = code;
        mod.main();
        this.loadedAddons.push(mod);
        this.saveAddons();
        console.log(`Addon ${mod.name} loaded!`);

        return mod;
    }

    public deleteMod(id: string) {
        let mod = this.findAddonById(id);
        if (mod!.cleanupFunc) mod!.cleanupFunc();

        this.loadedAddons = this.loadedAddons.filter(
            (addon) => addon.id != id,
        );

        this.saveAddons();
    };

    public saveAddons() {
        Crackle.STORAGE.set(
            Crackle.CRACKLE_MOD_SAVE_KEY, 
            JSON.stringify(this.loadedAddons.map((addon) => addon.addonCode))
        );
    }

    public loadSavedAddons() {
        let modCodes = JSON.parse((Crackle.STORAGE.get(Crackle.CRACKLE_MOD_SAVE_KEY) || "[]")!);
        if (modCodes.length < 1) {
            return;
        }
        for (let index in modCodes) {
            this.loadAddon(modCodes[index]);
        }
    }

    private async waitForSnapReady(): Promise<[WorldMorph, IDE_Morph]> {
        return new Promise((resolve) => {
            const check = setInterval(() => {
                if (typeof window.world !== "undefined" && window.world.children.length > 0) {
                    clearInterval(check); 
                    
                    const ideInstance = window.world.children[0] as IDE_Morph;
                    
                    resolve([window.world, ideInstance]);
                }
            }, 100);
        });
    }

    private crackleError(text: string, error: any): void {
        let contents = text;
        if (error instanceof Error) {
            contents = text + "\n\n" + error.name + ": " + error.message;
        }

        if (this.world != null) {
            new window.DialogBoxMorph()
                .inform("Crackle Error", contents, this.world);
        } else {
            alert(contents);
        }

        console.error(text, error);
    }

    private createAddonButton(source: PushButtonMorph): PushButtonMorph {
        let addonButton = source.fullCopy();

        if (addonButton.children.length == 0) throw new Error("No children!");

        let child = addonButton.children[0];
        if (!isSymbol(child)) throw new Error("Child isn't a SymbolMorph");

        child.name = "cross";

        addonButton.target = this;
        addonButton.action = "modMenu";

        return addonButton;
    }

    public about() {
        new window.DialogBoxMorph().inform("About Crackle", 
            "Crackle, a modding framework for Snap! and its forks\n" +
            "Created by codingisfun2831t and d016\n" +    
            "Inspired by tethrarxitet\n" +
            `Version ${Crackle.CRACKLE_VERSION}\n`,
        this.world!);
    }

    public download() {
        window.open(Crackle.CRACKLE_SOURCE, "_blank");
    }

    public loadAddonFromCode() {
        new window.DialogBoxMorph(
            this,
            (input: string) => {
                let mod;

                try {
                    mod = this.loadAddon(input);
                    this.ide!.showMessage(`Addon ${mod.name} loaded successfully!`);
                } catch (e) {
                    this.ide!.showMessage(
                        `Failed to load addon:\n${e}. Check the console for more details.`,
                    );
                    console.log(e);
                }
            },
            this,
        ).promptCode(
            "Load addon from code",
            "// Paste your addon code here",
            this.world!,
        );
    }

    public loadAddonFile() {
        const input = document.createElement("input");
        input.type = "file";
        input.accept = ".js,text/javascript,application/javascript";
        input.onchange = (e: any) => {
            const file = e.target.files[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = (e: any) => {
                let mod;
                try {
                    mod = this.loadAddon(e.target.result);
                    this.ide!.showMessage(`Addon ${mod.name} loaded!`);
                } catch (e) {
                    this.ide!.showMessage(`Failed to load addon:\n${e}`);
                }
            };
            reader.readAsText(file);
        };
        input.click();
    }

    public modMenu() {
        let menu = new window.MenuMorph(this);
        menu.addItem("About Crackle", "about");
        menu.addItem("Download source...", "download");
        menu.addLine();
        menu.addItem("Import Addon from Code...", "loadAddonFromCode");
        menu.addItem("Import Addon from File...", "loadAddonFile");

        menu.popup(this.world!, this.addonButton!.bottomLeft());
    }

    public async run() {
        // Wait for Snap to load, then store the references
        const [world, ide] = await this.waitForSnapReady();
        this.world = world;
        this.ide = ide;

        let controlBar = ide.controlBar;

        // we use the type varaibles for safety, but ensure they exist
        let settingsButton: PushButtonMorph;
        try {
            settingsButton = controlBar.settingsButton;
        } catch (e) {
            this.crackleError("Failed to get settings button.", e);
            return;
        }

        let label: StringMorph;
        try {
            label = controlBar.label;
        } catch (e) {
            this.crackleError("Failed to get label.", e);
            return;
        }

        let myself = this;

        function addAddonButton() {
            let addonButton: PushButtonMorph;
            try {
                addonButton = myself.createAddonButton(settingsButton);
            } catch (e) {
                myself.crackleError("Failed to create addon button.", e);
                return;
            }
            controlBar.add(addonButton);

            controlBar.addonButton = addonButton;
            myself.addonButton = addonButton;
        }

        function positionAddonButton() {
            controlBar.addonButton.setLeft(settingsButton.right() + Crackle.BUTTON_SPACING);
            controlBar.addonButton.setTop(settingsButton.top());
        }

        function positionLabel() {
            let label = controlBar.label,
            labelString = controlBar.label.children[0];
            label.setLeft(label.left() + Crackle.BUTTON_SPACING + controlBar.addonButton.width());
            label.setTop(label.top());
            label.setWidth(controlBar.steppingButton.left() - controlBar.addonButton.right() - 5 * 2);
            label.setHeight(labelString.height());

            labelString.setPosition(label.position());
        }

        function addControlBarAttachments() {
            controlBar.updateLabel = new Proxy(controlBar.updateLabel, {
                apply(target, ctx, args) {
                    Reflect.apply(target, ctx, args);
                    positionLabel();
                },
            });
            controlBar.fixLayout = new Proxy(controlBar.fixLayout, {
                apply(target, ctx, args) {
                    Reflect.apply(target, ctx, args);
                    positionAddonButton();
                },
            });
            ide.createControlBar = new Proxy(ide.createControlBar, {
                apply(target, ctx, args) {
                    Reflect.apply(target, ctx, args);
                    addAddonButton();
                },
            });
        };


        addAddonButton();
        addControlBarAttachments();
        controlBar.fixLayout();
        console.log("Crackle loaded!");


        this.loadSavedAddons();
    }
}