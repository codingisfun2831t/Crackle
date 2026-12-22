// Just enough Snap types to get us through.


declare global {
    interface Point {
        x: number;
        y: number;
    }

    interface Color {
        r: number;
        g: number;
        b: number;
    }

    interface Morph {
        alpha: Number;
        children: Morph[];
        color: Color;

        fullCopy(): this;

        add(morph: Morph): void;
        destroy(): void;

        left(): number;
        right(): number;
        top(): number;
        bottom(): number;
        position(): Point;
        center(): Point;

        bottomLeft(): Point;

        width(): number;
        height(): number;
        extent(): Point;

        setLeft(left: number): void;
        setTop(top: number): void;
        setRight(right: number): void;
        setBottom(bottom: number): void;
        setPosition(position: Point): void;
        setCenter(center: Point): void;

        setWidth(width: number): void;
        setHeight(height: number): void;
        setExtent(extent: Point): void;

        fixLayout(): void;
        rerender(): void;
        changed(): void;

        setColor(color: Color): void;

        show(): void;
        hide(): void;
    }

    interface AlignmentMorph extends Morph {
        alignment: "center" | "left";
    }

    type Action = string | Function;

    type MenuItemIcon = Morph | HTMLCanvasElement;
    type MenuItemLabel = string | MenuItemIcon | [MenuItemIcon, string];

    interface BoxMorph extends Morph { }
    interface MenuMorph extends BoxMorph {
        addItem(labelString: MenuItemLabel, action: Action, hint?: String?, color?: Color?, bold?: Boolean, italic?: Boolean);
        addLine();
        popup(world: WorldMorph, pos: Point);
    }
    interface MenuItemMorph extends TriggerMorph {
        
    }

    interface FrameMorph extends Morph {
        acceptsDrops: Boolean | true;
        contents: Array | [];
    }
    interface ScrollFrameMorph extends FrameMorph {
        isTextLineWrapping: Boolean | false;
        padding: Number | 0;
        setContents(contents: Morph): void;
    }
    interface WorldMorph extends FrameMorph { }

    interface StringMorph extends Morph { }
    interface TextMorph extends StringMorph {
        text: String | "";
    }

    interface TriggerMorph extends Morph {
        target: Object?;
        action: Action;
        labelString: String | " ";
        pressColor: Color;
    }

    interface PushButtonMorph extends TriggerMorph { }
    interface ToggleMorph extends PushButtonMorph {
        refresh(): void;
    }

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
        inform(title: string, message: string): void;
    }

    interface SymbolMorph extends Morph {
        name: string;
        size: number;
    }

    interface DialogBoxMorph extends Morph {
        labelString: String;
        buttons: AlignmentMorph;
        body: Morph;
        key: String | "";
        padding: number | 10;

        action: Function | undefined;
        inform(title: string, text: string, world: WorldMorph): this;
        promptCode(title: string, text: string, world: WorldMorph): void;
        addBody(body: Morph): void;
        addButton(action: Action, text: String): void;
        popUp(world: WorldMorph): void;
        createLabel(): void;
    }

    interface ScriptsMorph extends Morph { }

    interface ListMorph extends Morph {
        contents: Array;
        action(item: any): void;
    }

    interface Window {
        nop(): void;
        world: WorldMorph | undefined;
        Point: { new(x: number, y: number): Point };
        Color: { new(r: number, g: number, b: number, a?: number): Color };
        Morph: { new(): Morph };
        ScriptsMorph: { new(): ScriptsMorph };
        WorldMorph: { new(): WorldMorph };
        IDE_Morph: { new(): IDE_Morph };
        TriggerMorph: { new(): TriggerMorph };
        PushButtonMorph: { new(target?: Object?, action?: Action?, labelString?: String | SymbolMorph): PushButtonMorph };
        DialogBoxMorph: { new(target?: Object?, action?: Action?, environment?: any): DialogBoxMorph };
        MenuMorph: { new(target: Object, title?: string): MenuMorph };
        StringMorph: { new(text: String): StringMorph };
        TextMorph: { new(text: String): TextMorph };
        SymbolMorph: { new(name: String, size: number): SymbolMorph };
        AlignmentMorph: { new(orientation: "row" | "column", padding: number): AlignmentMorph }
        ToggleMorph: { new(style: "checkbox" | "radiobutton", target?: Object?, action?: Action?, labelString?: String, query?: Action?): ToggleMorph }
        ListMorph: {
            new(elements: Array | [],
                labelGetter?: Function | undefined,
                format?: Array | undefined,
                onDoubleClick?: Function | null | undefined,
                separator?: String | undefined,
                verbatim?: Any): ListMorph,
        }
        FrameMorph: { new (): FrameMorph}
        ScrollFrameMorph: { new (): ScrollFrameMorph}
        Addon: Addon | undefined;
    }
}

export { };