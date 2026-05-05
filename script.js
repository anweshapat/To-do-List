// ============================================
// TO-DO LIST APP - VANILLA JAVASCRIPT
// ============================================

// STATE MANAGEMENT
// ============================================

/**
 * Application state object
 * Stores all tasks and current filter
 */
const state = {
    tasks: [],
    currentFilter: 'all'
};

// DOM ELEMENTS
// ============================================

const taskInput = document.getElementById('taskInput');
const addBtn = document.getElementById('addBtn');
const tasksContainer = document.getElementById('tasksContainer');
const filterBtns = document.querySelectorAll('.filter-btn');
const taskCountEl = document.getElementById('taskCount');

// INITIALIZATION
// ============================================

/**
 * Initialize the application
 * Load tasks from localStorage and set up event listeners
 */
function init() {
    loadTasks();
    setupEventListeners();
    render();
}

/**
 * Set up all event listeners
 */
function setupEventListeners() {
    // Add task on button click
    addBtn.addEventListener('click', addTask);

    // Add task on Enter key press
    taskInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            addTask();
        }
    });

    // Filter button listeners
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            setFilter(btn.dataset.filter);
        });
    });
}

// TASK MANAGEMENT
// ============================================

/**
 * Create a new task object
 * @param {string} text - Task description
 * @returns {Object} Task object
 */
function createTask(text) {
    return {
        id: Date.now(),
        text: text.trim(),
        completed: false,
        createdAt: new Date().toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        })
    };
}

/**
 * Add a new task
 */
function addTask() {
    const text = taskInput.value;

    // Validation: prevent empty tasks
    if (!text || text.trim().length === 0) {
        taskInput.focus();
        return;
    }

    // Create and add task
    const task = createTask(text);
    state.tasks.unshift(task);

    // Clear input and save
    taskInput.value = '';
    taskInput.focus();
    saveTasks();
    render();
}

/**
 * Delete a task by ID
 * @param {number} id - Task ID
 */
function deleteTask(id) {
    // Add fade-out animation
    const taskElement = document.querySelector(`[data-id="${id}"]`);
    if (taskElement) {
        taskElement.classList.add('fade-out');

        // Remove after animation completes
        setTimeout(() => {
            state.tasks = state.tasks.filter(task => task.id !== id);
            saveTasks();
            render();
        }, 300);
    }
}

/**
 * Toggle task completion status
 * @param {number} id - Task ID
 */
function toggleTask(id) {
    const task = state.tasks.find(t => t.id === id);
    if (task) {
        task.completed = !task.completed;
        saveTasks();
        render();
    }
}

/**
 * Set the current filter and update UI
 * @param {string} filter - Filter type: 'all', 'completed', 'pending'
 */
function setFilter(filter) {
    state.currentFilter = filter;

    // Update filter button states
    filterBtns.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.filter === filter);
    });

    render();
}

// FILTERING & DISPLAY
// ============================================

/**
 * Get tasks based on current filter
 * @returns {Array} Filtered tasks
 */
function getFilteredTasks() {
    switch (state.currentFilter) {
        case 'completed':
            return state.tasks.filter(task => task.completed);
        case 'pending':
            return state.tasks.filter(task => !task.completed);
        case 'all':
        default:
            return state.tasks;
    }
}

/**
 * Calculate the number of pending tasks
 * @returns {number} Count of pending tasks
 */
function getPendingCount() {
    return state.tasks.filter(task => !task.completed).length;
}

/**
 * Update task count display
 */
function updateTaskCount() {
    const count = getPendingCount();
    const text = count === 1 ? '1 task left' : `${count} tasks left`;
    taskCountEl.textContent = text;
}

// STORAGE
// ============================================

/**
 * Save tasks to localStorage
 */
function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(state.tasks));
}

/**
 * Load tasks from localStorage
 */
function loadTasks() {
    const savedTasks = localStorage.getItem('tasks');
    if (savedTasks) {
        try {
            state.tasks = JSON.parse(savedTasks);
        } catch (error) {
            console.error('Error loading tasks:', error);
            state.tasks = [];
        }
    }
}

// RENDERING
// ============================================

/**
 * Render the entire application UI
 */
function render() {
    renderTasks();
    updateTaskCount();
}

/**
 * Render all tasks based on filter
 */
function renderTasks() {
    const filteredTasks = getFilteredTasks();

    // Clear container
    tasksContainer.innerHTML = '';

    // Show empty state if no tasks
    if (filteredTasks.length === 0) {
        renderEmptyState();
        return;
    }

    // Render each task
    filteredTasks.forEach(task => {
        const taskElement = createTaskElement(task);
        tasksContainer.appendChild(taskElement);
    });
}

/**
 * Render empty state message
 */
function renderEmptyState() {
    const emptyState = document.createElement('div');
    emptyState.className = 'empty-state';

    let message = '';
    switch (state.currentFilter) {
        case 'completed':
            message = "No completed tasks yet. Get working!";
            break;
        case 'pending':
            message = "All done! Great job! 🎉";
            break;
        default:
            message = "No tasks yet. Add one to get started!";
    }

    emptyState.innerHTML = `
        <p class="empty-icon">📋</p>
        <p class="empty-text">${message}</p>
    `;

    tasksContainer.appendChild(emptyState);
}

/**
 * Create a task element DOM node
 * @param {Object} task - Task object
 * @returns {HTMLElement} Task element
 */
function createTaskElement(task) {
    const taskItem = document.createElement('div');
    taskItem.className = 'task-item';
    taskItem.setAttribute('data-id', task.id);

    if (task.completed) {
        taskItem.classList.add('completed');
    }

    taskItem.innerHTML = `
        <input 
            type="checkbox" 
            class="task-checkbox" 
            ${task.completed ? 'checked' : ''}
            aria-label="Toggle task completion"
        >
        <div class="task-content">
            <span class="task-text">${escapeHtml(task.text)}</span>
            <span class="task-date">${task.createdAt}</span>
        </div>
        <button class="delete-btn" aria-label="Delete task">
            🗑️
        </button>
    `;

    // Add event listeners
    const checkbox = taskItem.querySelector('.task-checkbox');
    const deleteBtn = taskItem.querySelector('.delete-btn');

    checkbox.addEventListener('change', () => {
        toggleTask(task.id);
    });

    deleteBtn.addEventListener('click', () => {
        deleteTask(task.id);
    });

    return taskItem;
}

// UTILITIES
// ============================================

/**
 * Escape HTML characters to prevent XSS
 * @param {string} text - Text to escape
 * @returns {string} Escaped text
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// START THE APP
// ============================================

document.addEventListener('DOMContentLoaded', init);
