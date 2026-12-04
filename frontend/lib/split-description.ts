// Cleans CMS HTML and pulls the first table out so it can be rendered separately.
// Pure string work, so it runs during server rendering as well as in the browser.
export function splitDescription(description?: string) {
    if (!description) return { cleanDescription: "", extractedTable: "" };

    // Fix any bad inline styles from WYSIWYG editors that cause clipping
    const processed = description
        .replace(/height\s*:\s*[^;"]+;?/gi, "")
        .replace(/max-height\s*:\s*[^;"]+;?/gi, "")
        .replace(/overflow\s*:\s*[^;"]+;?/gi, "");

    const table = processed.match(/<table[\s\S]*?<\/table>/i);
    if (!table) return { cleanDescription: processed, extractedTable: "" };
    return {
        cleanDescription: processed.replace(table[0], '<div id="table-placeholder"></div>'),
        extractedTable: table[0],
    };
}
