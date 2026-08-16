// Just enough Snap types to get us through.


declare global {
    interface Point {
        x: number;
        y: number;
    }

    interface Morph {
        children: Morph[];

        fullCopy(): this;
        
        add(morph: Morph): void;

        left(): number;
        right(): number;
        top(): number;
        bottom(): number;
        position(): Point;

        bottomLeft(): Point;

        width(): number;
        height(): number;
        extent(): Point;

        setLeft(left: number): void;
        setTop(top: number): void;
        setRight(right: number): void;
        setBottom(bottom: number): void;
        setPosition(position: Point): void;

        setWidth(width: number): void;
        setHeight(height: number): void;
        setExtent(extent: Point): void;

        fixLayout(): void;
    }
    
    type Action = string | Function;

    type MenuItemIcon = Morph | HTMLCanvasElement;
    type MenuItemLabel = string | MenuItemIcon | [MenuItemIcon, string];
    
    interface BoxMorph extends Morph {}
    interface MenuMorph extends BoxMorph {
        addItem(labelString: MenuItemLabel, action: Action);
        addLine();
        popup(world: WorldMorph, pos: Point);
    }

    interface FrameMorph extends Morph {}
    interface WorldMorph extends FrameMorph {}

    interface StringMorph extends Morph {}

    interface TriggerMorph extends Morph {
        target: Object;
        action: Action;
    }

    interface PushButtonMorph extends TriggerMorph {}

    interface ControlBarMorph extends Morph {
        addonButton: PushButtonMorph;
        settingsButton: PushButtonMorph;
        label: StringMorph;
        steppingButton: PushButtonMorph;
        updateLabel: Function;
    }

    interface IDE_Morph extends Morph {
        controlBar: ControlBarMorph;
        createControlBar(): void;
        fixLayout(): void;
        showMessage(message: string): void;
        inform(message: string): void;
    }

    interface SymbolMorph extends Morph {
        name: string;
        size: number;
    }

    interface DialogBoxMorph extends Morph {
        inform(title: string, text: string, world: WorldMorph): this;
        promptCode(title: string, text: string, world: WorldMorph): void;
    }

    interface Window {
        world: WorldMorph | undefined;
        Point: { new (x: number, y: number): Point };
        Morph: { new (): Morph };
        WorldMorph: { new (): WorldMorph };
        IDE_Morph: { new (): IDE_Morph };
        TriggerMorph: { new (): TriggerMorph };
        PushButtonMorph: { new (): PushButtonMorph };
        SymbolMorph: { new (): SymbolMorph };
        DialogBoxMorph: { new ( target?: Object, action?: Action, environment?: any ): DialogBoxMorph };
        MenuMorph: { new ( target: Object, title?: string ): MenuMorph };

        Addon: Addon | undefined
        Mod: Addon | undefined
    }
}

export {};