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

        window.alert("Hello there!");

        let testObject = {
            after: () => {
                return 1; // some number
            }
        };

        console.log(testObject.after());
        api.wrapFunction(testObject, "after", (ctx) => ctx.ret *= 2);
        console.log(testObject.after());


    }

    // onUnload function, ran when the addon gets deleted
    onUnload() {
        window.alert("Goodbye!");
    }
};
