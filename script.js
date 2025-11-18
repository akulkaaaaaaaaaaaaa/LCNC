class TodoApp {
    constructor() {
        this.tasks = JSON.parse(localStorage.getItem('tasks')) || [];
        this.currentFilter = 'all';
        this.editingTaskId = null;
        
        this.taskInput = document.getElementById('taskInput');
        this.addBtn = document.getElementById('addBtn');
        this.taskList = document.getElementById('taskList');
        this.taskCount = document.getElementById('taskCount');
        this.clearCompleted = document.getElementById('clearCompleted');
        this.filterBtns = document.querySelectorAll('.filter-btn');
        
        this.init();
    }
    
    init() {
        this.addBtn.addEventListener('click', () => this.addTask());
        this.taskInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addTask();
        });
        
        this.clearCompleted.addEventListener('click', () => this.clearCompletedTasks());
        
        this.filterBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.filterBtns.forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                this.currentFilter = e.target.dataset.filter;
                this.renderTasks();
            });
        });
        
        this.renderTasks();
    }
    
    addTask() {
        const text = this.taskInput.value.trim();
        if (!text) return;
        
        const task = {
            id: Date.now(),
            text: text,
            completed: false,
            createdAt: new Date().toISOString()
        };
        
        this.tasks.push(task);
        this.saveTasks();
        this.taskInput.value = '';
        this.renderTasks();
    }
    
    deleteTask(id) {
        this.tasks = this.tasks.filter(task => task.id !== id);
        this.saveTasks();
        this.renderTasks();
    }
    
    toggleTask(id) {
        const task = this.tasks.find(t => t.id === id);
        if (task) {
            task.completed = !task.completed;
            this.saveTasks();
            this.renderTasks();
        }
    }
    
    startEdit(id) {
        this.editingTaskId = id;
        this.renderTasks();
    }
    
    saveEdit(id, newText) {
        const task = this.tasks.find(t => t.id === id);
        if (task && newText.trim()) {
            task.text = newText.trim();
            this.saveTasks();
        }
        this.editingTaskId = null;
        this.renderTasks();
    }
    
    cancelEdit() {
        this.editingTaskId = null;
        this.renderTasks();
    }
    
    clearCompletedTasks() {
        this.tasks = this.tasks.filter(task => !task.completed);
        this.saveTasks();
        this.renderTasks();
    }
    
    getFilteredTasks() {
        switch(this.currentFilter) {
            case 'active':
                return this.tasks.filter(task => !task.completed);
            case 'completed':
                return this.tasks.filter(task => task.completed);
            default:
                return this.tasks;
        }
    }
    
    renderTasks() {
        this.taskList.innerHTML = '';
        const filteredTasks = this.getFilteredTasks();
        
        filteredTasks.forEach(task => {
            const li = document.createElement('li');
            li.className = `task-item ${task.completed ? 'completed' : ''}`;
            
            const isEditing = this.editingTaskId === task.id;
            
            li.innerHTML = `
                <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''}>
                <span class="task-text ${isEditing ? 'editing' : ''}">${this.escapeHtml(task.text)}</span>
                <input type="text" class="task-edit-input ${isEditing ? 'active' : ''}" value="${this.escapeHtml(task.text)}">
                <div class="task-actions">
                    ${!isEditing ? `
                        <button class="edit-btn">Редагувати</button>
                        <button class="delete-btn">Видалити</button>
                    ` : `
                        <button class="save-btn">Зберегти</button>
                        <button class="cancel-btn">Скасувати</button>
                    `}
                </div>
            `;
            
            const checkbox = li.querySelector('.task-checkbox');
            checkbox.addEventListener('change', () => this.toggleTask(task.id));
            
            if (!isEditing) {
                const editBtn = li.querySelector('.edit-btn');
                const deleteBtn = li.querySelector('.delete-btn');
                
                editBtn.addEventListener('click', () => this.startEdit(task.id));
                deleteBtn.addEventListener('click', () => this.deleteTask(task.id));
            } else {
                const saveBtn = li.querySelector('.save-btn');
                const cancelBtn = li.querySelector('.cancel-btn');
                const editInput = li.querySelector('.task-edit-input');
                
                saveBtn.addEventListener('click', () => this.saveEdit(task.id, editInput.value));
                cancelBtn.addEventListener('click', () => this.cancelEdit());
                
                editInput.addEventListener('keypress', (e) => {
                    if (e.key === 'Enter') this.saveEdit(task.id, editInput.value);
                    if (e.key === 'Escape') this.cancelEdit();
                });
                
                editInput.focus();
            }
            
            this.taskList.appendChild(li);
        });
        
        this.updateStats();
    }
    
    updateStats() {
        const activeCount = this.tasks.filter(t => !t.completed).length;
        const total = this.tasks.length;
        
        if (activeCount === 0 && total === 0) {
            this.taskCount.textContent = '0 завдань';
        } else if (activeCount === 1) {
            this.taskCount.textContent = `1 активне завдання з ${total}`;
        } else {
            this.taskCount.textContent = `${activeCount} активних завдань з ${total}`;
        }
    }
    
    saveTasks() {
        localStorage.setItem('tasks', JSON.stringify(this.tasks));
    }
    
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new TodoApp();
});
