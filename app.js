
// ======================================
// NOTES KEEPER PRO - MAIN APPLICATION
// ======================================

// HTML Elements
const addNoteBtn = document.getElementById("add-note-btn");
const noteEditor = document.getElementById("note-editor");
const saveNoteBtn = document.getElementById("save-note-btn");

const noteTitle = document.getElementById("note-title");
const noteContent = document.getElementById("note-content");

const notesContainer = document.getElementById("notes-container");
const searchInput = document.getElementById("search-input");

const tagInput = document.getElementById("tag-input");
const addTagBtn = document.getElementById("add-tag-btn");
const tagList = document.getElementById("tag-list");
const tagFilters = document.getElementById("tag-filters");

const saveStatus = document.getElementById("save-status");
const emptyTrashBtn = document.getElementById("empty-trash-btn");

const allNotesBtn = document.getElementById("all-notes-btn");
const pinnedBtn = document.getElementById("pinned-btn");
const archivedBtn = document.getElementById("archived-btn");
const trashBtn = document.getElementById("trash-btn");

// ======================================
// APPLICATION DATA
// ======================================

let notes = loadNotes().map(function (note) {
    return {
        id: note.id || Date.now() + Math.random(),
        title: note.title || "",
        content: note.content || "",
        tags: Array.isArray(note.tags) ? note.tags : [],
        color: note.color || "#ffffff",
        pinned: Boolean(note.pinned),
        archived: Boolean(note.archived),
        trashed: Boolean(note.trashed),
        updatedAt: note.updatedAt || Date.now()
    };
});

let editingNoteId = null;
let currentTags = [];
let selectedFilters = new Set();
let currentView = "all";

let autosaveTimer = null;

// Eight pastel colours
const noteColors = [
    { name: "White", value: "#ffffff" },
    { name: "Pink", value: "#fce4ec" },
    { name: "Blue", value: "#e3f2fd" },
    { name: "Green", value: "#e8f5e9" },
    { name: "Peach", value: "#fff3e0" },
    { name: "Purple", value: "#f3e5f5" },
    { name: "Yellow", value: "#fffde7" },
    { name: "Cyan", value: "#e0f7fa" }
];

// ======================================
// SAVE NOTES
// ======================================

function saveAllNotes() {

    if (saveNotes(notes)) {
        updateSaveStatus();
        return true;
    }

    saveStatus.textContent = "Unable to save changes";
    return false;
}

// ======================================
// AUTOSAVE
// ======================================

function scheduleAutosave() {

    clearTimeout(autosaveTimer);

    saveStatus.textContent = "Saving...";

    autosaveTimer = setTimeout(function () {
        saveDraft();
    }, 500);
}

function saveDraft() {

    const title = noteTitle.value.trim();
    const content = noteContent.value.trim();

    if (title === "" || content === "") {
        saveStatus.textContent = "Keep typing to save your note";
        return;
    }

    let note;

    if (editingNoteId !== null) {

        note = notes.find(function (item) {
            return item.id === editingNoteId;
        });

        if (!note) return;

    } else {

        note = {
            id: Date.now(),
            title: "",
            content: "",
            tags: [],
            color: "#ffffff",
            pinned: false,
            archived: false,
            trashed: false,
            updatedAt: Date.now()
        };

        notes.push(note);
        editingNoteId = note.id;
    }

    note.title = title;
    note.content = content;
    note.tags = [...currentTags];
    note.updatedAt = Date.now();

    if (saveAllNotes()) {
        renderTagFilters();
        renderNotes();
    }
}

// Fixed save message - no seconds or minutes
function updateSaveStatus() {
    saveStatus.textContent = "All changes saved";
}

// ======================================
// ADD NOTE
// ======================================

addNoteBtn.addEventListener("click", function () {

    clearTimeout(autosaveTimer);

    editingNoteId = null;
    currentTags = [];

    noteTitle.value = "";
    noteContent.value = "";
    tagInput.value = "";

    displayEditorTags();

    saveStatus.textContent = "Start writing your note";

    noteEditor.style.display = "flex";

    noteTitle.focus();
});

// ======================================
// EDIT NOTE
// ======================================

function editNote(note) {

    clearTimeout(autosaveTimer);

    editingNoteId = note.id;
    currentTags = [...note.tags];

    noteTitle.value = note.title;
    noteContent.value = note.content;

    displayEditorTags();

    saveStatus.textContent = "Editing note";

    noteEditor.style.display = "flex";

    noteTitle.focus();
}

// ======================================
// TAG MANAGEMENT
// ======================================

addTagBtn.addEventListener("click", function () {

    const tagName = tagInput.value.trim();

    if (tagName === "") {
        alert("Please enter a tag!");
        return;
    }

    const exists = currentTags.some(function (tag) {
        return tag.toLowerCase() === tagName.toLowerCase();
    });

    if (exists) {
        alert("This tag already exists!");
        return;
    }

    currentTags.push(tagName);

    tagInput.value = "";

    displayEditorTags();

    scheduleAutosave();
});

function displayEditorTags() {

    tagList.replaceChildren();

    currentTags.forEach(function (tagName) {

        const tag = document.createElement("span");

        tag.className = "note-tag";
        tag.textContent = tagName;

        tagList.appendChild(tag);
    });
}

// ======================================
// SAVE BUTTON
// ======================================

saveNoteBtn.addEventListener("click", function () {

    clearTimeout(autosaveTimer);

    const title = noteTitle.value.trim();
    const content = noteContent.value.trim();

    if (title === "" || content === "") {
        alert("Please enter both title and content!");
        return;
    }

    saveDraft();

    noteEditor.style.display = "none";
});

// Autosave while typing
noteTitle.addEventListener("input", scheduleAutosave);
noteContent.addEventListener("input", scheduleAutosave);

// ======================================
// TAG FILTERS
// ======================================

function renderTagFilters() {

    tagFilters.replaceChildren();

    const allTags = [];

    notes.forEach(function (note) {

        if (!note.trashed) {

            note.tags.forEach(function (tag) {

                if (!allTags.includes(tag)) {
                    allTags.push(tag);
                }
            });
        }
    });

    allTags.forEach(function (tagName) {

        const label = document.createElement("label");
        const checkbox = document.createElement("input");

        checkbox.type = "checkbox";
        checkbox.value = tagName;
        checkbox.checked = selectedFilters.has(tagName);

        checkbox.addEventListener("change", function () {

            if (checkbox.checked) {
                selectedFilters.add(tagName);
            } else {
                selectedFilters.delete(tagName);
            }

            renderNotes();
        });

        label.appendChild(checkbox);
        label.appendChild(document.createTextNode(" " + tagName));

        tagFilters.appendChild(label);
    });
}

// ======================================
// RENDER NOTES
// ======================================

function renderNotes() {

    notesContainer.replaceChildren();

    let visibleNotes = notes.filter(function (note) {

        if (currentView === "all") {
            return !note.archived && !note.trashed;
        }

        if (currentView === "pinned") {
            return note.pinned && !note.archived && !note.trashed;
        }

        if (currentView === "archived") {
            return note.archived && !note.trashed;
        }

        if (currentView === "trash") {
            return note.trashed;
        }

        return false;
    });

    const searchText = searchInput.value.trim().toLowerCase();

    visibleNotes = visibleNotes.filter(function (note) {

        const matchesSearch =
            note.title.toLowerCase().includes(searchText) ||
            note.content.toLowerCase().includes(searchText);

        const matchesTags =
            selectedFilters.size === 0 ||
            [...selectedFilters].every(function (tag) {
                return note.tags.includes(tag);
            });

        return matchesSearch && matchesTags;
    });

    // Pinned notes first
    if (currentView === "all" || currentView === "pinned") {
        visibleNotes.sort(function (a, b) {
            return Number(b.pinned) - Number(a.pinned);
        });
    }

    // Empty message
    if (visibleNotes.length === 0) {

        const message = document.createElement("p");

        message.className = "empty-message";

        if (currentView === "trash") {
            message.textContent = "Trash is empty.";
        } else if (currentView === "archived") {
            message.textContent = "No archived notes.";
        } else {
            message.textContent = "No notes found.";
        }

        notesContainer.appendChild(message);
    }

    visibleNotes.forEach(function (note) {

        const card = document.createElement("div");

        card.className = "note-card";
        card.style.backgroundColor = note.color;

        if (note.pinned && !note.archived && !note.trashed) {
            card.classList.add("pinned");
        }

        // Title
        const heading = document.createElement("h3");

        highlightText(heading, note.title, searchText);

        card.appendChild(heading);

        // Content
        const paragraph = document.createElement("p");

        highlightText(paragraph, note.content, searchText);

        card.appendChild(paragraph);

        // Tags
        note.tags.forEach(function (tagName) {

            const tag = document.createElement("span");

            tag.className = "note-tag";
            tag.textContent = tagName;

            card.appendChild(tag);
        });

        if (currentView === "trash") {

            // Restore
            const restoreBtn = document.createElement("button");

            restoreBtn.textContent = "Restore";

            restoreBtn.addEventListener("click", function () {

                note.trashed = false;

                saveAllNotes();
                renderNotes();
            });

            card.appendChild(restoreBtn);

            // Delete Forever
            const foreverBtn = document.createElement("button");

            foreverBtn.textContent = "Delete Forever";

            foreverBtn.addEventListener("click", function () {

                if (confirm("Permanently delete this note?")) {

                    notes = notes.filter(function (item) {
                        return item.id !== note.id;
                    });

                    saveAllNotes();
                    renderTagFilters();
                    renderNotes();
                }
            });

            card.appendChild(foreverBtn);

        } else {

            // Pin
            const pinBtn = document.createElement("button");

            pinBtn.textContent = note.pinned ? "Unpin" : "📌 Pin";

            pinBtn.addEventListener("click", function () {
                note.pinned = !note.pinned;
                saveAllNotes();
                renderNotes();
            });

            card.appendChild(pinBtn);

            // Colour selector
            const colorSelect = document.createElement("select");

            noteColors.forEach(function (color) {
                const option = document.createElement("option");
                option.value = color.value;
                option.textContent = color.name;
                option.selected = note.color === color.value;
                colorSelect.appendChild(option);
            });

            colorSelect.addEventListener("change", function () {
                note.color = colorSelect.value;
                saveAllNotes();
                renderNotes();
            });

            card.appendChild(colorSelect);

            // Edit
            const editBtn = document.createElement("button");
            editBtn.textContent = "Edit";

            editBtn.addEventListener("click", function () {
                editNote(note);
            });

            card.appendChild(editBtn);

            // Archive
            const archiveBtn = document.createElement("button");
            archiveBtn.textContent = note.archived ? "Unarchive" : "Archive";

            archiveBtn.addEventListener("click", function () {
                note.archived = !note.archived;

                if (note.archived) {
                    note.pinned = false;
                }

                saveAllNotes();
                renderNotes();
            });

            card.appendChild(archiveBtn);

            // Delete
            const deleteBtn = document.createElement("button");
            deleteBtn.textContent = "Delete";

            deleteBtn.addEventListener("click", function () {
                note.trashed = true;
                note.pinned = false;
                saveAllNotes();
                renderNotes();
            });

            card.appendChild(deleteBtn);
        }

        notesContainer.appendChild(card);
    });

    emptyTrashBtn.style.display =
        currentView === "trash" ? "block" : "none";
}

// Search
searchInput.addEventListener("input", renderNotes);

// Navigation
function changeView(view, button) {
    currentView = view;
    selectedFilters.clear();
    searchInput.value = "";

    document.querySelectorAll(".sidebar nav button").forEach(
        function (item) {
            item.classList.remove("active");
        }
    );

    button.classList.add("active");

    const titles = {
        all: "My Notes",
        pinned: "Pinned Notes",
        archived: "Archived Notes",
        trash: "Trash"
    };

    document.getElementById("page-title").textContent = titles[view];

    renderTagFilters();
    renderNotes();
}

allNotesBtn.addEventListener("click", function () {
    changeView("all", allNotesBtn);
});

pinnedBtn.addEventListener("click", function () {
    changeView("pinned", pinnedBtn);
});

archivedBtn.addEventListener("click", function () {
    changeView("archived", archivedBtn);
});

trashBtn.addEventListener("click", function () {
    changeView("trash", trashBtn);
});

// ======================================
// EMPTY TRASH
// ======================================

emptyTrashBtn.addEventListener("click", function () {
    if (!confirm("Delete all notes in Trash forever?")) {
        return;
    }

    notes = notes.filter(function (note) {
        return !note.trashed;
    });

    saveAllNotes();
    renderTagFilters();
    renderNotes();
});

// ======================================
// INITIAL DISPLAY
// ======================================

allNotesBtn.classList.add("active");

renderTagFilters();
renderNotes();

saveStatus.textContent = "All changes saved";
