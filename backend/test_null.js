try {
    const a = null;
    const b = { ...a };
    console.log("Spread null works:", b);
} catch (e) {
    console.log("Spread null threw:", e.message);
}

try {
    Object.keys(null);
    console.log("Object.keys(null) works");
} catch (e) {
    console.log("Object.keys(null) threw:", e.message);
}

try {
    Object.values(undefined);
} catch (e) {
    console.log("Object.values(undefined) threw:", e.message);
}
