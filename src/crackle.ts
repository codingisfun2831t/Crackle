import { isPushButton, isSymbol } from "./typeguards";

export class Crackle {
    private static BUTTON_SPACING = 5;

    world: WorldMorph | null;
    ide: IDE_Morph | null;

    addonButton: PushButtonMorph | null;

    constructor() {
        this.world = null;
        this.ide = null;
        this.addonButton = null;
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
        alert("Crackle");
    }

    public modMenu() {
        let menu = new window.MenuMorph(this);
        menu.addItem("About Crackle", "about");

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
        
        function customFixLayout() {
            controlBar.addonButton.setLeft(settingsButton.right() + Crackle.BUTTON_SPACING);
            controlBar.addonButton.setTop(settingsButton.top());

            label.setLeft(label.left() + settingsButton.width() + Crackle.BUTTON_SPACING);
        }

        ide.createControlBar = new Proxy(ide.createControlBar, {
            apply(target, ctx, args) {
                Reflect.apply(target, ctx, args);
                addAddonButton();
            },
        });
        addAddonButton();

        ide.fixLayout = new Proxy(ide.fixLayout, {
            apply(target, ctx, args) {
                Reflect.apply(target, ctx, args);
                customFixLayout();
            },
        });
        customFixLayout();

        

        console.log("Crackle loaded!");
    }
}
