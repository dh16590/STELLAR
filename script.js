
// ==========================================
// STELLAR - MISSION CONTROL SYSTEM
// ==========================================


// STEP 1: SELECT HTML ELEMENTS

const planets = document.querySelectorAll(".planet");
const missionDetails = document.getElementById("mission-details");
const missionInput = document.getElementById("mission-input");
const missionPriority = document.getElementById("mission-priority");
const missionDeadline = document.getElementById("mission-deadline");
const addMissionBtn = document.getElementById("add-mission-btn");

// Search and filter elements
const missionSearch = document.getElementById("mission-search");
const priorityFilter = document.getElementById("priority-filter");
const statusFilter = document.getElementById("status-filter");

let selectedCategory = null;


// STEP 2: DEFAULT MISSIONS

const defaultMissions = {
    studies: [
        "Complete Java assignment",
        "Practice JavaScript",
        "Prepare for exams"
    ],
    personal: [
        "Read a book",
        "Exercise",
        "Organize my room"
    ],
    projects: [
        "Work on Cosmic Task Manager",
        "Update GitHub profile",
        "Learn a new technology"
    ],
    work: [
        "Check pending work",
        "Organize work schedule",
        "Review completed tasks"
    ]
};


// STEP 3: PREPARE MISSIONS

function prepareMissions(data) {

    const prepared = {};

    Object.keys(data).forEach(function(category) {

        prepared[category] = data[category].map(function(mission) {

            if (typeof mission === "string") {

                return {
                    name: mission,
                    completed: false,
                    priority: "medium",
                    deadline: ""
                };

            }

            return {
                name: mission.name,
                completed: Boolean(mission.completed),

                priority: ["high", "medium", "low"].includes(mission.priority)
                    ? mission.priority
                    : "medium",

                deadline: mission.deadline || ""
            };

        });

    });

    return prepared;
}


// STEP 4: LOAD SAVED MISSIONS

let missions;

const savedMissions = localStorage.getItem("stellarMissions");

if (savedMissions) {

    try {

        missions = prepareMissions(JSON.parse(savedMissions));

    } catch (error) {

        console.error("Could not load saved missions:", error);

        missions = prepareMissions(defaultMissions);

    }

} else {

    missions = prepareMissions(defaultMissions);

}


// STEP 5: SAVE MISSIONS

function saveMissions() {

    localStorage.setItem(
        "stellarMissions",
        JSON.stringify(missions)
    );

}


// STEP 6: CALCULATE DEADLINE STATUS

function getDeadlineStatus(deadline, completed) {

    if (!deadline) {
        return "No deadline set";
    }

    if (completed) {
        return "Mission completed";
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const dueDate = new Date(deadline + "T00:00:00");

    const difference = Math.round(
        (dueDate - today) / (1000 * 60 * 60 * 24)
    );

    if (difference < 0) {
        return "⚠️ Overdue by " + Math.abs(difference) + " day(s)";
    }

    if (difference === 0) {
        return "🔴 Due Today!";
    }

    if (difference === 1) {
        return "🟠 Due Tomorrow";
    }

    if (difference <= 3) {
        return "🟡 " + difference + " days remaining";
    }

    return "🟢 " + difference + " days remaining";
}


// STEP 7: CHECK WHETHER A MISSION IS OVERDUE

function isMissionOverdue(task) {

    if (!task.deadline || task.completed) {
        return false;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const dueDate = new Date(task.deadline + "T00:00:00");

    return dueDate < today;
}


// STEP 8: DISPLAY AND FILTER MISSIONS

function displayMissions(category) {

    selectedCategory = category;

    const selectedTasks = missions[category];

    // Get search and filter values
    const searchText = missionSearch.value.toLowerCase().trim();
    const selectedPriority = priorityFilter.value;
    const selectedStatus = statusFilter.value;

    // Filter missions while preserving their original indexes
    const filteredTasks = selectedTasks
        .map(function(task, index) {
            return {
                task: task,
                index: index
            };
        })
        .filter(function(item) {

            const task = item.task;

            // Search by mission name
            const matchesSearch = task.name
                .toLowerCase()
                .includes(searchText);

            // Filter by priority
            const matchesPriority =
                selectedPriority === "all" ||
                task.priority === selectedPriority;

            // Filter by status
            let matchesStatus = true;

            if (selectedStatus === "completed") {
                matchesStatus = task.completed;
            }

            if (selectedStatus === "pending") {
                matchesStatus = !task.completed;
            }

            if (selectedStatus === "overdue") {
                matchesStatus = isMissionOverdue(task);
            }

            return matchesSearch && matchesPriority && matchesStatus;

        });


    missionDetails.innerHTML = `

        <h3>${category.toUpperCase()} MISSIONS</h3>

        <p class="filter-count">
            Showing ${filteredTasks.length} of ${selectedTasks.length} missions
        </p>

        ${
            filteredTasks.length === 0
            ? "<p class='no-missions'>No matching missions found! 🌌</p>"
            : `
                <ul>

                    ${filteredTasks.map(function(item) {

                        const task = item.task;
                        const index = item.index;

                        return `

                            <li class="${task.completed ? "completed" : ""}">

                                <label>

                                    <input
                                        type="checkbox"
                                        class="mission-checkbox"
                                        data-index="${index}"
                                        ${task.completed ? "checked" : ""}
                                    >

                                    ${task.name}

                                </label>

                                <div class="deadline-status">
                                    ${getDeadlineStatus(task.deadline, task.completed)}
                                </div>

                                <div class="mission-actions">

                                    <span class="priority-label priority-${task.priority}">
                                        ${task.priority.toUpperCase()}
                                    </span>

                                    <select
                                        class="priority-select"
                                        data-index="${index}"
                                        title="Change mission priority"
                                    >

                                        <option value="high" ${task.priority === "high" ? "selected" : ""}>
                                            🔴 High
                                        </option>

                                        <option value="medium" ${task.priority === "medium" ? "selected" : ""}>
                                            🟡 Medium
                                        </option>

                                        <option value="low" ${task.priority === "low" ? "selected" : ""}>
                                            🟢 Low
                                        </option>

                                    </select>

                                    <button
                                        class="deadline-edit-btn"
                                        data-index="${index}"
                                        title="Change deadline"
                                    >
                                        📅
                                    </button>

                                    <button
                                        class="edit-mission-btn"
                                        data-index="${index}"
                                        title="Edit mission"
                                    >
                                        ✏️
                                    </button>

                                    <button
                                        class="delete-mission-btn"
                                        data-index="${index}"
                                        title="Delete mission"
                                    >
                                        🗑️
                                    </button>

                                </div>

                            </li>

                        `;

                    }).join("")}

                </ul>
            `
        }

    `;

}


// STEP 9: PLANET CLICK EVENTS

planets.forEach(function(planet) {

    planet.addEventListener("click", function() {

        const category = planet.dataset.category;

        displayMissions(category);

    });

});


// STEP 10: SEARCH MISSIONS

missionSearch.addEventListener("input", function() {

    if (selectedCategory !== null) {

        displayMissions(selectedCategory);

    }

});


// STEP 11: FILTER MISSIONS

priorityFilter.addEventListener("change", function() {

    if (selectedCategory !== null) {

        displayMissions(selectedCategory);

    }

});

statusFilter.addEventListener("change", function() {

    if (selectedCategory !== null) {

        displayMissions(selectedCategory);

    }

});


// STEP 12: COMPLETE A MISSION

missionDetails.addEventListener("change", function(event) {

    if (event.target.classList.contains("mission-checkbox")) {

        const index = Number(event.target.dataset.index);

        const task = missions[selectedCategory][index];

        task.completed = event.target.checked;

        saveMissions();

        displayMissions(selectedCategory);

        updateTelemetry();

    }

});


// STEP 13: ADD NEW MISSION

addMissionBtn.addEventListener("click", function() {

    const newMission = missionInput.value.trim();

    const selectedPriority = missionPriority.value;

    const selectedDeadline = missionDeadline.value;

    if (newMission === "") {

        alert("Please enter a mission!");

        return;

    }

    if (selectedCategory === null) {

        alert("Please select a planet first!");

        return;

    }

    missions[selectedCategory].push({

        name: newMission,

        completed: false,

        priority: selectedPriority,

        deadline: selectedDeadline

    });

    saveMissions();

    missionInput.value = "";

    missionPriority.value = "medium";

    missionDeadline.value = "";

    displayMissions(selectedCategory);

    updateTelemetry();

});


// STEP 14: DELETE MISSIONS

missionDetails.addEventListener("click", function(event) {

    const deleteButton = event.target.closest(".delete-mission-btn");

    if (!deleteButton || selectedCategory === null) {

        return;

    }

    const index = Number(deleteButton.dataset.index);

    const confirmDelete = confirm(
        "Are you sure you want to delete this mission?"
    );

    if (confirmDelete) {

        missions[selectedCategory].splice(index, 1);

        saveMissions();

        displayMissions(selectedCategory);

        updateTelemetry();

    }

});


// STEP 15: EDIT MISSIONS

missionDetails.addEventListener("click", function(event) {

    const editButton = event.target.closest(".edit-mission-btn");

    if (!editButton || selectedCategory === null) {

        return;

    }

    const index = Number(editButton.dataset.index);

    const currentMission = missions[selectedCategory][index].name;

    const updatedMission = prompt(
        "Enter the updated mission name:",
        currentMission
    );

    if (updatedMission === null) {

        return;

    }

    if (updatedMission.trim() === "") {

        alert("Mission name cannot be empty!");

        return;

    }

    missions[selectedCategory][index].name = updatedMission.trim();

    saveMissions();

    displayMissions(selectedCategory);

    updateTelemetry();

});


// STEP 16: CHANGE MISSION PRIORITY

missionDetails.addEventListener("change", function(event) {

    if (event.target.classList.contains("priority-select")) {

        const index = Number(event.target.dataset.index);

        const newPriority = event.target.value;

        missions[selectedCategory][index].priority = newPriority;

        saveMissions();

        displayMissions(selectedCategory);

    }

});


// STEP 17: CHANGE MISSION DEADLINE

missionDetails.addEventListener("click", function(event) {

    const deadlineButton = event.target.closest(".deadline-edit-btn");

    if (!deadlineButton || selectedCategory === null) {

        return;

    }

    const index = Number(deadlineButton.dataset.index);

    const currentDeadline = missions[selectedCategory][index].deadline;

    const updatedDeadline = prompt(
        "Enter a new deadline (YYYY-MM-DD), or leave empty to remove it:",
        currentDeadline
    );

    if (updatedDeadline === null) {

        return;

    }

    const trimmedDeadline = updatedDeadline.trim();

    if (trimmedDeadline !== "" &&
        !/^\d{4}-\d{2}-\d{2}$/.test(trimmedDeadline)) {

        alert("Please enter the date in YYYY-MM-DD format!");

        return;

    }

    missions[selectedCategory][index].deadline = trimmedDeadline;

    saveMissions();

    displayMissions(selectedCategory);

});


// STEP 18: SYSTEM TELEMETRY

function updateTelemetry() {

    let total = 0;

    let completed = 0;

    Object.keys(missions).forEach(function(category) {

        missions[category].forEach(function(task) {

            total++;

            if (task.completed) {

                completed++;

            }

        });

    });

    const pending = total - completed;

    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    document.getElementById("total-missions").textContent = total;

    document.getElementById("completed-missions").textContent = completed;

    document.getElementById("pending-missions").textContent = pending;

    document.getElementById("progress-fill").style.width =
        percentage + "%";

    document.getElementById("progress-text").textContent =
        percentage + "% Completed";

}


// STEP 19: INITIALIZE STELLAR

saveMissions();

updateTelemetry();
