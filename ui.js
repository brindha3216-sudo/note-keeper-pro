
// Highlight Matching Search Text
function highlightText(element, text, searchText) {

    // Clear previous content
    element.textContent = "";

    // Show normal text when search is empty
    if (searchText === "") {
        element.textContent = text;
        return;
    }

    const lowerText = text.toLowerCase();
    const lowerSearch = searchText.toLowerCase();

    let start = 0;
    let index;

    // Find matching text
    while (
        (index = lowerText.indexOf(lowerSearch, start)) !== -1
    ) {

        // Add text before the match
        element.appendChild(
            document.createTextNode(
                text.substring(start, index)
            )
        );

        // Highlight matching text
        const highlight = document.createElement("mark");

        highlight.textContent = text.substring(
            index,
            index + searchText.length
        );

        element.appendChild(highlight);

        start = index + searchText.length;
    }

    // Add remaining text
    element.appendChild(
        document.createTextNode(
            text.substring(start)
        )
    );
}
