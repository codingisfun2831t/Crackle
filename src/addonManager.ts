import { Crackle } from "./crackle";

export class AddonManagerDialogMorph extends window.DialogBoxMorph {
    private crackle: Crackle;
    private addonContainer: Morph | null = null;

    private static color1: Color = new window.Color(32, 32, 32);
    private static color2: Color = new window.Color(64, 64, 64);
    
    constructor(crackle: Crackle) {
        super();
        this.crackle = crackle;

        this.buildContents();
    }

    buildContents() {
        this.labelString = "Manage Addons";
        this.createLabel();
        this.buildAddons();

        this.addButton('ok', 'OK');

        this.fixLayout();
        this.rerender();
    }

    buildAddons() {
        this.addonContainer = new window.Morph();
        this.addonContainer.setColor(AddonManagerDialogMorph.color1);
        this.addonContainer.setExtent(new window.Point(400, 300));
        this.addBody(this.addonContainer);

        let color = false;
        let y = this.addonContainer!.top();
        this.crackle.loadedAddons.forEach(addon => {
            let addonMorph = new window.Morph();
            addonMorph.setColor(color ? AddonManagerDialogMorph.color2 : AddonManagerDialogMorph.color1);
            addonMorph.setExtent(new window.Point(400, 30));
            addonMorph.setPosition(new window.Point(this.addonContainer!.left(), y));
            this.addonContainer!.add(addonMorph);

            let label = new window.StringMorph(addon.name!);
            label.setCenter(addonMorph.center());
            label.setLeft(addonMorph.left() + 5);
            label.setColor(new window.Color(255, 255, 255));
            addonMorph.add(label);

            let deleteButton = new window.PushButtonMorph(this, () => {
                this.crackle.deleteMod(addon.id!);
                this.buildAddons();
                this.fixLayout();
                this.rerender();
            }, "Delete");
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
}