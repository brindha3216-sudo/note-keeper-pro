
// Save Notes to LocalStorage
function saveNotes(notes) {
    try {
        localStorage.setItem("notes", JSON.stringify(notes));
        return true;
    } catch (error) {
        console.error("Error saving notes:", error);
        return false;
    }
}

// Load Notes from LocalStorage
function loadNotes() {
    try {
        const savedNotes = localStorage.getItem("notes");

        if (!savedNotes) {
            return [];
        }

        const notes = JSON.parse(savedNotes);

        return Array.isArray(notes) ? notes : [];

    } catch (error) {
        console.error("Error loading notes:", error);
        return [];
    }
}
