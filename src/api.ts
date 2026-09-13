import { Crackle } from "./crackle";
import { Addon } from "./addon";

interface WrapContext {
    args: any[],
    ret: any | undefined,
    cancel: boolean,
    target: any
}

interface MenuHook {
    menu: string;
    func: (menu: MenuMorph) => void;
};

export class API {
    addon: Addon | null;
    world: WorldMorph | null;
    ide: IDE_Morph | null;
    crackle: Crackle | null;

    menu_hooks: MenuHook[];
    
    constructor(addon: Addon) {
        this.addon = addon;
        this.crackle = addon.crackle!;
        this.ide = this.crackle.ide;
        this.world = this.crackle.world;
        this.menu_hooks = [];
    }

    static OBJ_FUNCS_HOOKS = Symbol("Function Hooks")

    wrapFunction(object: any, name :string, callback: (ctx: WrapContext) => void, type = "after") {
        if (typeof object[name] !== 'function') {
            throw new Error("Not a function or doesnt exist.");
        }

        if (!object[API.OBJ_FUNCS_HOOKS]) {
            object[API.OBJ_FUNCS_HOOKS] = new Map();
            this.crackle!.hookedObjects.push(object);
        }

        let objHooks = object[API.OBJ_FUNCS_HOOKS];
        let isNew = false;
        if (!objHooks.has(name)) {
            objHooks.set(name, { before: [], instead: null, after: [], original: object[name] });
            isNew = true;
        }

        let hooks = objHooks.get(name);
        (callback as any).addon = this.addon;

        if (type == "instead") {
            hooks.instead = callback;
        } else {
            hooks[type].push(callback);
        }

        if (isNew) {
            object[name] = function (...args: any[]) {
                const context = {
                    args: args,
                    ret: undefined,
                    cancel: false,
                    target: this
                };

                // BEFORE
                for (const hook of hooks.before) {
                    let ret = hook(context);

                    if (typeof ret !== "undefined") context.ret = ret;
                    if (context.cancel) return context.ret;
                }

                // INSTEAD / ORIGINAL
                let result;
                if (hooks.instead) {
                    result = hooks.instead(context, hooks.original.bind(context.target));
                } else {
                    result = hooks.original.apply(context.target, context.args);
                }

                if (context.ret === undefined) context.ret = result;

                // AFTER
                for (const hook of hooks.after) {
                    let ret = hook(context);

                    if (typeof ret !== "undefined") context.ret = ret;
                }

                return context.ret;
            }
        }
    }

    attachMenuHook(menu: string, func: (menu: MenuMorph) => void) {
        this.menu_hooks.push({ menu, func });
    }

    callMenuHooks(name: string, menu: MenuMorph) {
        this.menu_hooks.forEach(element => {
            if (element.menu == name) element.func(menu);
        });
    }
}