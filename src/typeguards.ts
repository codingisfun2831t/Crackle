// Type guards.
// Use Snap! classes.

export function isPushButton(obj: any): obj is PushButtonMorph {
    return (
        typeof window.PushButtonMorph !== "undefined" && 
        obj instanceof window.PushButtonMorph
    );
}

export function isSymbol(obj: any): obj is SymbolMorph {
    return (
        typeof window.SymbolMorph !== "undefined" && 
        obj instanceof window.SymbolMorph
    );
}

export function isToggle(obj: any): obj is ToggleMorph {
    return (
        typeof window.ToggleMorph !== "undefined" && 
        obj instanceof window.ToggleMorph
    );
}