import { Crackle } from "./crackle";
import { isToggle } from "./typeguards";

export class AddonManagerDialogMorph extends window.DialogBoxMorph {
    private crackle: Crackle;
    private addonContainer: Morph | null = null;

    private static color1: Color = new window.Color(32, 32, 32);
    private static color2: Color = new window.Color(64, 64, 64);

    private codeButton: PushButtonMorph | null = null;
    private fileButton: PushButtonMorph | null = null;
    private refreshButton: PushButtonMorph | null = null;
    private deleteButton: PushButtonMorph | null = null;
    private allCheckbox: ToggleMorph | null = null;

    private checked: { [key: string]: boolean } = {};
    
    constructor(crackle: Crackle) {
        super();
        this.crackle = crackle;
        this.key = "crackle manage addons";
        this.buildContents();
    }

    buildContents() {
        this.labelString = "Manage Addons";
        this.createLabel();

        this.addButton('ok', 'OK');

        this.buildBody();
        this.updateDeleteButton();

        this.fixLayout();
        this.rerender();
    }

    selectedIDs() {
        return Object.entries(this.checked).filter(arr => arr[1]).map(arr => arr[0]);
    }

    updateDeleteButton() {
        if (this.selectedIDs().length > 0) this.deleteButton!.show();
        else this.deleteButton!.hide();
    }

    refresh() {
        this.buildBody();
        this.updateDeleteButton();
        this.fixLayout();
        this.rerender();
    }
    
    buildBody() {
        this.codeButton = new window.PushButtonMorph(this, "loadAddonFromCode", "Load Code");
        this.fileButton = new window.PushButtonMorph(this, "loadAddonFile", "Load File");
        this.refreshButton = new window.PushButtonMorph(this, "refresh", new window.SymbolMorph("turnAround", 10));
        this.deleteButton = new window.PushButtonMorph(this, "deleteSelected", new window.SymbolMorph("trash", 10));
        this.deleteButton.setColor(new window.Color(200, 100, 100));
        
        this.buildAddons();

        this.allCheckbox = new window.ToggleMorph("checkbox", this, () => { 
            let value = !this.allCheckboxChecked();

            Object.keys(this.checked).forEach(key => {
                this.checked[key] = value;
            });

            this.addonContainer?.children.forEach(child => {
                let first = child.children[0]; 
                if (isToggle(first)) first.refresh();
            });

            this.updateDeleteButton();
         }, "", () => this.allCheckboxChecked());

        let buttonsLeft = new window.AlignmentMorph("row", 5);
        buttonsLeft.add(this.allCheckbox!);
        buttonsLeft.add(this.codeButton!);
        buttonsLeft.add(this.fileButton!);
        buttonsLeft.add(this.refreshButton!);
        buttonsLeft.fixLayout();

        let buttonsRight = new window.AlignmentMorph("row", 5);
        buttonsRight.add(this.deleteButton!);
        buttonsRight.fixLayout();

        let body = new window.Morph();
        body.setColor(new window.Color(0, 0, 0, 0));
        body.setWidth(this.addonContainer!.width());
        body.setHeight(this.addonContainer!.height() + 5 + buttonsLeft.height());

        this.addonContainer?.setLeft(body.left());
        this.addonContainer?.setBottom(body.bottom());
        body.add(this.addonContainer!);

        buttonsLeft.setLeft(body.left() + 5);
        buttonsLeft.setTop(body.top());
        buttonsRight.setRight(body.right() - 5);
        buttonsRight.setTop(body.top());
        body.add(buttonsLeft);
        body.add(buttonsRight);

        this.addBody(body);
    }

    loadAddonFromCode() {
        this.crackle.loadAddonFromCode();
        this.refresh();
    }

    loadAddonFile() {
        this.crackle.loadAddonFile();
        this.refresh();
    }


    allCheckboxChecked(): boolean {
        const values = Object.values(this.checked);
        return values.length > 0 && values.every((val) => val);
    }

    buildAddons() {
        this.addonContainer = new window.Morph();
        this.addonContainer.setColor(AddonManagerDialogMorph.color1);
        this.addonContainer.setExtent(new window.Point(400, 300));

        let color = false;
        let y = this.addonContainer!.top();
        
        const oldChecked = this.checked;
        this.checked = {};
        
        this.crackle.loadedAddons.forEach(addon => {
            this.checked[addon.id!] = oldChecked[addon.id!] ?? false;
            
            let addonMorph = new window.Morph();
            addonMorph.setColor(color ? AddonManagerDialogMorph.color2 : AddonManagerDialogMorph.color1);
            addonMorph.setExtent(new window.Point(400, 30));
            addonMorph.setPosition(new window.Point(this.addonContainer!.left(), y));
            this.addonContainer!.add(addonMorph);

            let checkBox = new window.ToggleMorph("checkbox", this, () => { 
                this.checked[addon.id!] = !this.checked[addon.id!];
                this.allCheckbox!.refresh();
                this.updateDeleteButton();
            }, "", () => this.checked[addon.id!]);
            checkBox.setCenter(addonMorph.center());
            checkBox.setLeft(addonMorph.left() + 5);
            addonMorph.add(checkBox);

            let label = new window.StringMorph(addon.name!);
            label.setCenter(addonMorph.center());
            label.setLeft(checkBox.right() + 5);
            label.setColor(new window.Color(255, 255, 255));
            addonMorph.add(label);

            let deleteButton = new window.PushButtonMorph(this, () => {
                this.crackle.deleteMod(addon.id!);
                this.refresh();
            }, new window.SymbolMorph("trash", 10));
            deleteButton.setColor(new window.Color(200, 100, 100));
            deleteButton.setCenter(addonMorph.center());
            deleteButton.setRight(addonMorph.right() - 5);
            addonMorph.add(deleteButton);

            let infoButton = new window.PushButtonMorph(this, () => {
                this.crackle.ide?.inform("Addon Info",
`Addon: ${addon.name} (${addon.id})
Version ${addon.version}
Made by: ${addon.author}

${addon.description}`
                );
            }, "Info");
            infoButton.setColor(new window.Color(100, 100, 200));
            infoButton.setTop(deleteButton.top());
            infoButton.setRight(deleteButton.left() - 5);
            addonMorph.add(infoButton);

            color = !color;
            y += addonMorph.height();
        });
    }

    deleteSelected() {
        this.selectedIDs().forEach(id => {
            this.crackle.deleteMod(id);
        });

        this.refresh();
    }
}
