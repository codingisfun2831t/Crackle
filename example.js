return class extends Addon {
    // Metadata
    id = "example-addon"; // the id of the addon
    name = "Example Addon"; // human-readable name
    description = "A example addon for Crackle."; // description
    version = "1.0"; // version
    author = "Your Name"; // author

    // onLoad function, ran when the addon is installed
    onLoad = function () {
        // get the Addon API
        let api = this.api;

        window.alert("Hello there!");
    }

    // onUnload function, ran when the addon gets deleted
    onUnload = function () {
        window.alert("Goodbye!");
    }
};
