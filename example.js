return class extends Addon {
    // Metadata
    id = "example-mod"; // the id of the mod
    name = "Example Mod"; // human-readable name
    description = "A example mod for Crackle."; // description
    version = "1.0"; // version
    author = "Your Name"; // author

    // Main function - gets ran when the mod is loaded
    main = function () {
        // get the Addon API
        let api = this.api;

        window.alert("Hello there!");
    }

    // Cleanup function - gets ran when the mod is removed
    cleanupFunc = function () {
        window.alert("Goodbye!");
    }
};
