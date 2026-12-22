import { Addon } from "./addon";
import { API } from "./api";
import { Crackle } from "./crackle";

export class AddonLibraryDialogMorph extends window.DialogBoxMorph {
    private WHITE = new window.Color(255, 255, 255);
    private BLACK = new window.Color(0, 0, 0);
    private crackle: Crackle;
    private addonLibrary: Array<Object> | undefined = [];
    private addonMenu: ListMorph | undefined;
    private addonDescriptionFrame: ScrollFrameMorph | undefined;
    private addonDescriptionText: TextMorph | undefined;
    private selectedAddon: { id: string, name: string } | undefined | null;
    private path = "//example.com/not-github/codingisntfun2763t/crickleAddonLibrary/";
    constructor(crackle: Crackle) {
        super();
        this.crackle = crackle;
        this.key = "crackle addon library";

    }
    buildContents() {
        this.labelString = "Addon Library";
        this.createLabel();

        this.addButton("ok", "Import");
        this.addButton("cancel", "Cancel");

        this.buildBody();

        this.fixLayout();
        this.rerender();
    }

    fixListFieldItemColors() {
        // remember to always fixLayout() afterwards for the changes
        // to take effect
        if (this.addonMenu) {
            this.addonMenu.contents.children[0].alpha = 0;
            this.addonMenu.contents.children[0].children.forEach((item: MenuItemMorph) => {
                item.pressColor = window.DialogBoxMorph.prototype.titleBarColor.darker(20);
                item.color = new window.Color(0, 0, 0, 0);
                if (item.children[0]) {
                    item.children[0].color = this.addonMenu!.color.b < 128 ? this.WHITE : this.BLACK;
                }
            });
        }
    }

    buildBody() {
        let body = new window.Morph();
        body.alpha = 0;
        body.setWidth(300);
        body.setHeight(200);

        this.addonMenu = new window.ListMorph(
            this.addonLibrary,
            (element: { name: String, version: String | Number }) =>
                element.name + (element.version ? ` (${element.version})` : ""),
            null,
            null,
            "~", // separator
            false, // verbatim
        );

        this.addonMenu.color = window.PushButtonMorph.prototype.color;

        this.addonMenu.action = (addon) => {
            if (addon.author === null) {
                this.selectedAddon = null;
            } else {
                this.selectedAddon = addon;
                this.addonDescriptionText!.text =
                    addon.description +
                    (addon.author ? "\n\n" + "made by " + addon.author : "");
                this.addonDescriptionText!.fixLayout();
                this.addonDescriptionText!.rerender();
            }
        };

        this.fixListFieldItemColors();

        this.addonDescriptionText = new window.TextMorph("");
        this.addonDescriptionText.color = window.PushButtonMorph.prototype.labelColor;
        this.addonDescriptionFrame = new window.ScrollFrameMorph();
        this.addonDescriptionFrame.fixLayout = window.nop;
        this.addonDescriptionFrame.acceptsDrops = false;
        this.addonDescriptionFrame.contents.acceptsDrops = false;
        this.addonDescriptionFrame.isTextLineWrapping = true;
        this.addonDescriptionFrame.padding = 3;
        this.addonDescriptionFrame.color = window.PushButtonMorph.prototype.color;
        this.addonDescriptionFrame.setContents(this.addonDescriptionText);

        body.add(this.addonMenu);
        body.add(this.addonDescriptionFrame);
        this.addBody(body);

        this.fixBodyLayout();
    }

    fixBodyLayout() {
        let padding = this.padding;
        this.addonDescriptionFrame?.setWidth(this.body.width() / 2 - padding);
        this.addonMenu?.setWidth(this.body.width() / 2 - padding);
        this.addonDescriptionFrame?.setHeight(200);
        this.addonMenu?.setHeight(200);

        this.addonDescriptionFrame?.setLeft(this.addonMenu?.right()! + padding);
    }

    loadLibrary(world: WorldMorph) {
        /*fetch(this.path + "library.json")
            .then((x) => x.json())
            .then(
                (list) => (
                    (this.addonLibrary = list),
                    this.buildContents(),
                    this.popUp(world),
                ),
            );*/
        this.addonLibrary = [
            {
                "version": "0.2.0",
                "name": "Split! for Jameson",
                "description": "An addon to make Jameson look like Scratch 3. Powered by @d016's Split!.",
                "author": "PPPDUD and d016",
                "id": "split-for-jameson"
            },

            {
                "version": "1.8.2",
                "name": "Jameson Compatibility",
                "description": "Legacy primitives for compatibility with Jameson 2.0 projects.",
                "author": "PPPDUD",
                "id": "jameson-compat"
            },

            {
                "version": "0.1.0",
                "name": "Custom File Extension",
                "description": "Set a custom file extension for Jameson's project and sprite exports.",
                "author": "PPPDUD",
                "id": "custom-ext"
            }
        ];
        this.buildContents();
        this.popUp(world);
    }
    ok() {
        window.fetch(this.path + "mods/" + this.selectedAddon?.id + ".js")
            .then((x) => x.text())
            .then(
                (mod) => (
                    this.action!(mod, this.selectedAddon?.name),
                    this.destroy()
                ),
            );
    }
}
