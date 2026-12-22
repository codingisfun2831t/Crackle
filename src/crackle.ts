import { isPushButton, isSymbol } from "./typeguards";

import { Addon } from "./addon";
import { API } from "./api";
import { AddonManagerDialogMorph } from "./addonManager";
import { AddonLibraryDialogMorph } from "./addonLibrary";



window.Addon = Addon;

export class Crackle {
    private static BUTTON_SPACING = 5;

    static CRACKLE_VERSION = "0.1"
    static CRACKLE_SOURCE = "//github.com/codingisfun2831t/Crackle"
    static CRACKLE_MOD_SAVE_KEY = "__crackle_saved_addons"

    static STORAGE = {
        get: (e: string) => localStorage.getItem(e),
        set: (e: string, t: string | null | undefined) => 
            t == null ? localStorage.removeItem(e) : localStorage.setItem(e, t)
    }

    world: WorldMorph | null;
    ide: IDE_Morph | null;
    hookedObjects: any[] = [];

    addonButton: PushButtonMorph | null;

    loadedAddons: Addon[];

    private currentMenu: string | null;

    constructor() {
        this.world = null;
        this.ide = null;
        this.addonButton = null;
        this.loadedAddons = [];
        this.currentMenu = null;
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
        mod.onLoad();
        this.loadedAddons.push(mod);
        this.saveAddons();
        console.log(`Addon ${mod.name} loaded!`);

        return mod;
    }

    public deleteMod(id: string) {
        let mod = this.findAddonById(id);
        mod!.onUnload();

        this.loadedAddons = this.loadedAddons.filter(
            (addon) => addon.id != id,
        );

        this.saveAddons();

        // remove all hooks from that mod
        this.hookedObjects.forEach(object => {
            let hooks = object[API.OBJ_FUNCS_HOOKS];
            if (hooks == null) return;

            hooks.after = hooks.after?.filter((a: any) => a.addon != mod);
            hooks.before = hooks.before?.filter((a: any) => a.addon != mod);

            if (hooks.instead?.addon == mod) hooks.instead = null;
        });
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

        child.name = "blocks";

        addonButton.target = this;
        addonButton.action = "modMenu";

        return addonButton;
    }

    public about() {
        new window.DialogBoxMorph().inform("About Crackle", 
            "Crackle, a modding framework for Snap! and its forks\n" +
            "Created by codingisfun2831t and d016\n" +    
            "Inspired by tethrarxitet\n" +
            `Version ${Crackle.CRACKLE_VERSION}`,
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

    public manageAddons() {
        new AddonManagerDialogMorph(this)
            .popUp(this.world!);
    }

    public loadAddonFromLibrary() {
        let dialog = new AddonLibraryDialogMorph(this);
        dialog.action = (modCode: string, modName: string) => {
            this.loadAddon(modCode);
        }
        dialog.loadLibrary(this.world!);
    }

    public modMenu() {
        let menu = new window.MenuMorph(this);
        menu.addItem("About Crackle", "about");
        menu.addItem("Download source...", "download");
        menu.addLine();
        menu.addItem("Download Addons...", "loadAddonFromLibrary", null, null, true);
        menu.addItem("Import Addon from Code...", "loadAddonFromCode");
        menu.addItem("Import Addon from File...", "loadAddonFile");
        menu.addLine();
        menu.addItem("Manage Addons", "manageAddons");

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

        window.MenuMorph.prototype.popup = new Proxy(window.MenuMorph.prototype.popup, {
            apply(target, ctx, args) {
                if (ctx.target) {
                    if (myself.currentMenu) {
                        myself.loadedAddons.forEach(addon => {
                            addon.api!.callMenuHooks(myself.currentMenu!, ctx);
                        });
                    }
                }

                return Reflect.apply(target, ctx, args);
            },
        });

        function menu(object: any, name: string, funcName: string | null = null) {
            if (object[name] == null) return;
            object[name] = new Proxy(object[name], {
                apply(target, ctx, args) {
                    myself.currentMenu = funcName ? funcName : name;
                    let result = Reflect.apply(target, ctx, args); // This calls the original function
                    myself.currentMenu = null;
                    return result;
                },
            });
        }

        menu(window.IDE_Morph.prototype, "projectMenu");
        menu(window.IDE_Morph.prototype, "settingsMenu");
        menu(window.IDE_Morph.prototype, "cloudMenu");
        menu(window.IDE_Morph.prototype, "userMenu", "cloudMenu");
        menu(window.ScriptsMorph.prototype, "userMenu", "scriptsMenu");
        console.log("Crackle loaded!");


        this.loadSavedAddons();
    }
}
