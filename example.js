return class extends Addon {
    // Metadata
    id = "example-addon"; // the id of the addon
    name = "Example Addon"; // human-readable name
    description = "A example addon for Crackle."; // description
    version = "1.0"; // version
    author = "Your Name"; // author

    // onLoad function, ran when the addon is installed
    onLoad() {
        // get the Addon API
        let api = this.api;

        let testObject = {
            before: (v) => {
                return v * 2;
            },
            instead: () => {
                return "constant 1";
            },
            after: () => {
                return 1; // some number
            },
        };

        console.log("Example mod loaded!");

        let table = {
            before: {},
            instead: {},
            after: {}
        };

        table.before.before = testObject.before(2);
        api.wrapFunction(testObject, "before", (ctx) => ctx.args[0] += 1);
        table.before.after = testObject.before(2);

        table.instead.before = testObject.instead();
        api.wrapFunction(testObject, "instead", (ctx) => ctx.ret = "constant 2");
        table.instead.after = testObject.instead();

        table.after.before = testObject.after();
        api.wrapFunction(testObject, "after", (ctx) => ctx.ret *= 2);
        table.after.after = testObject.after();

        console.table(table);

        api.attachMenuHook("projectMenu", (menu) => {
            menu.addLine();
            menu.addItem("Example mod!", () => alert("Example mod"));
        })
    }

    // onUnload function, ran when the addon gets deleted
    onUnload() {
        console.log("Example mod unloaded.");
    }
};
