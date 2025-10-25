class PerformativeTodoApp {
    constructor() {
        this.tasks = JSON.parse(localStorage.getItem('performative-tasks')) || [];
        this.stats = JSON.parse(localStorage.getItem('performative-stats')) || {
            totalCompleted: 0,
            dailyCompleted: 0,
            currentStreak: 0,
            lastCompletionDate: null,
            achievements: []
        };
        
        this.motivationalMessages = [
            "You're on fire! Keep going! 🔥",
            "Crushing it one task at a time! 💪",
            "Productivity mode: ACTIVATED! ⚡",
            "Look at you being amazing! ✨",
            "Task master in action! 🏆",
            "You're making great progress! 🚀",
            "Unstoppable force detected! 🌟",
            "Excellence is your middle name! 👑",
            "Achievement unlocked: Awesome! 🎯",
            "You're in the zone! 🎪"
        ];

        this.celebrationMessages = [
            "Fantastic work! 🎉",
            "You're a productivity superstar! ⭐",
            "Another one bites the dust! 🎵",
            "Boom! Task demolished! 💥",
            "You're on a roll! 🎲",
            "Mission accomplished! 🎯",
            "Victory achieved! 🏆",
            "Pure excellence! ✨",
            "Legendary performance! 🦸‍♂️",
            "Task conquered! 👑"
        ];

        this.achievements = [
            { id: 'first-task', name: '🌟 First Step', description: 'Complete your first task' },
            { id: 'task-warrior', name: '⚔️ Task Warrior', description: 'Complete 5 tasks in a day' },
            { id: 'streak-master', name: '🔥 Streak Master', description: 'Maintain a 7-day streak' },
            { id: 'centurion', name: '💯 Centurion', description: 'Complete 100 total tasks' },
            { id: 'speed-demon', name: '⚡ Speed Demon', description: 'Complete 10 tasks in a day' },
            { id: 'consistency-king', name: '👑 Consistency King', description: 'Complete tasks for 30 days straight' },
            { id: 'overachiever', name: '🚀 Overachiever', description: 'Complete 20 tasks in a day' }
        ];

        this.initializeApp();
    }

    initializeApp() {
        this.bindEvents();
        this.updateDailyStats();
        this.renderTasks();
        this.updateStats();
        this.updateMotivationalMessage();
        this.renderAchievements();
    }

    bindEvents() {
        const taskInput = document.getElementById('taskInput');
        const addTaskBtn = document.getElementById('addTaskBtn');
        const celebrationOverlay = document.getElementById('celebrationOverlay');

        // Add task events
        addTaskBtn.addEventListener('click', () => this.addTask());
        taskInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addTask();
        });

        // Close celebration overlay
        celebrationOverlay.addEventListener('click', () => {
            celebrationOverlay.classList.remove('show');
        });

        // Focus on input when page loads
        taskInput.focus();
    }

    addTask() {
        const taskInput = document.getElementById('taskInput');
        const taskText = taskInput.value.trim();
        
        if (!taskText) return;

        const newTask = {
            id: Date.now(),
            text: taskText,
            completed: false,
            createdAt: new Date().toISOString(),
            completedAt: null
        };

        this.tasks.unshift(newTask);
        taskInput.value = '';
        this.saveTasks();
        this.renderTasks();
        this.updateStats();
        this.updateMotivationalMessage();
        
        // Add task animation
        this.animateTaskAdd();
    }

    toggleTask(taskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (!task) return;

        task.completed = !task.completed;
        task.completedAt = task.completed ? new Date().toISOString() : null;

        if (task.completed) {
            this.handleTaskCompletion(task);
        }

        this.saveTasks();
        this.renderTasks();
        this.updateStats();
        this.updateMotivationalMessage();
    }

    deleteTask(taskId) {
        this.tasks = this.tasks.filter(t => t.id !== taskId);
        this.saveTasks();
        this.renderTasks();
        this.updateStats();
        this.updateMotivationalMessage();
    }

    handleTaskCompletion(task) {
        this.stats.totalCompleted++;
        this.stats.dailyCompleted++;
        this.updateStreak();
        this.checkAchievements();
        this.saveStats();
        
        // Visual celebrations
        this.showCelebration();
        this.createParticleEffect();
        this.playCompletionAnimation(task.id);
    }

    updateStreak() {
        const today = new Date().toDateString();
        const lastDate = this.stats.lastCompletionDate;
        
        if (!lastDate || lastDate === today) {
            // Same day or first completion
            this.stats.lastCompletionDate = today;
        } else {
            const yesterday = new Date();
            yesterday.setDate(yesterday.getDate() - 1);
            
            if (lastDate === yesterday.toDateString()) {
                // Consecutive day
                this.stats.currentStreak++;
            } else {
                // Streak broken
                this.stats.currentStreak = 1;
            }
            
            this.stats.lastCompletionDate = today;
        }
        
        if (this.stats.currentStreak === 0) {
            this.stats.currentStreak = 1;
        }
    }

    updateDailyStats() {
        const today = new Date().toDateString();
        const lastUpdate = localStorage.getItem('performative-last-update');
        
        if (lastUpdate !== today) {
            this.stats.dailyCompleted = 0;
            localStorage.setItem('performative-last-update', today);
            this.saveStats();
        }
    }

    checkAchievements() {
        const newAchievements = [];

        // Check each achievement condition
        if (this.stats.totalCompleted >= 1 && !this.stats.achievements.includes('first-task')) {
            newAchievements.push('first-task');
        }
        
        if (this.stats.dailyCompleted >= 5 && !this.stats.achievements.includes('task-warrior')) {
            newAchievements.push('task-warrior');
        }
        
        if (this.stats.currentStreak >= 7 && !this.stats.achievements.includes('streak-master')) {
            newAchievements.push('streak-master');
        }
        
        if (this.stats.totalCompleted >= 100 && !this.stats.achievements.includes('centurion')) {
            newAchievements.push('centurion');
        }
        
        if (this.stats.dailyCompleted >= 10 && !this.stats.achievements.includes('speed-demon')) {
            newAchievements.push('speed-demon');
        }
        
        if (this.stats.currentStreak >= 30 && !this.stats.achievements.includes('consistency-king')) {
            newAchievements.push('consistency-king');
        }
        
        if (this.stats.dailyCompleted >= 20 && !this.stats.achievements.includes('overachiever')) {
            newAchievements.push('overachiever');
        }

        // Add new achievements
        newAchievements.forEach(achievementId => {
            this.stats.achievements.push(achievementId);
            this.showAchievementUnlocked(achievementId);
        });

        if (newAchievements.length > 0) {
            this.renderAchievements();
        }
    }

    renderTasks() {
        const pendingTasks = document.getElementById('pendingTasks');
        const completedTasks = document.getElementById('completedTasks');
        
        const pending = this.tasks.filter(task => !task.completed);
        const completed = this.tasks.filter(task => task.completed);
        
        pendingTasks.innerHTML = pending.map(task => this.createTaskHTML(task)).join('');
        completedTasks.innerHTML = completed.map(task => this.createTaskHTML(task)).join('');
        
        this.updateProgress();
    }

    createTaskHTML(task) {
        return `
            <li class="task-item ${task.completed ? 'completed' : ''}" data-task-id="${task.id}">
                <div class="task-checkbox ${task.completed ? 'checked' : ''}" 
                     onclick="app.toggleTask(${task.id})"></div>
                <span class="task-text">${this.escapeHtml(task.text)}</span>
                <div class="task-actions">
                    <button class="task-btn delete-btn" onclick="app.deleteTask(${task.id})" title="Delete task">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </li>
        `;
    }

    updateProgress() {
        const totalTasks = this.tasks.length;
        const completedCount = this.tasks.filter(task => task.completed).length;
        const progressPercent = totalTasks > 0 ? (completedCount / totalTasks) * 100 : 0;
        
        const progressFill = document.getElementById('progressFill');
        const progressText = document.getElementById('progressText');
        
        progressFill.style.width = `${progressPercent}%`;
        progressText.textContent = `${completedCount} / ${totalTasks} tasks`;
    }

    updateStats() {
        document.getElementById('completedToday').textContent = this.stats.dailyCompleted;
        document.getElementById('currentStreak').textContent = this.stats.currentStreak;
        
        const totalTasks = this.tasks.length;
        const completionRate = totalTasks > 0 ? 
            Math.round((this.tasks.filter(task => task.completed).length / totalTasks) * 100) : 0;
        document.getElementById('completionRate').textContent = `${completionRate}%`;
    }

    updateMotivationalMessage() {
        const messageEl = document.getElementById('motivationMessage');
        const completedToday = this.stats.dailyCompleted;
        
        let message;
        if (completedToday === 0) {
            message = "Ready to crush your goals? Add your first task! 🚀";
        } else if (completedToday < 3) {
            message = "Great start! Keep the momentum going! 💪";
        } else if (completedToday < 5) {
            message = this.getRandomMessage(this.motivationalMessages);
        } else {
            message = "You're absolutely crushing it today! 🔥⭐";
        }
        
        messageEl.textContent = message;
    }

    renderAchievements() {
        const badgesContainer = document.getElementById('badgesContainer');
        const achievedBadges = this.stats.achievements.map(id => 
            this.achievements.find(achievement => achievement.id === id)
        ).filter(Boolean);
        
        if (achievedBadges.length === 0) {
            badgesContainer.innerHTML = '<p style="color: var(--text-secondary); font-style: italic;">Complete tasks to unlock achievements!</p>';
            return;
        }
        
        badgesContainer.innerHTML = achievedBadges.map(badge => `
            <div class="badge" title="${badge.description}">
                ${badge.name}
            </div>
        `).join('');
    }

    showCelebration() {
        const overlay = document.getElementById('celebrationOverlay');
        const text = document.getElementById('celebrationText');
        
        text.textContent = this.getRandomMessage(this.celebrationMessages);
        overlay.classList.add('show');
        
        // Auto-hide after 2 seconds
        setTimeout(() => {
            overlay.classList.remove('show');
        }, 2000);
    }

    showAchievementUnlocked(achievementId) {
        const achievement = this.achievements.find(a => a.id === achievementId);
        if (!achievement) return;
        
        // Show special achievement notification
        const overlay = document.getElementById('celebrationOverlay');
        const text = document.getElementById('celebrationText');
        
        text.innerHTML = `🏆 Achievement Unlocked!<br>${achievement.name}<br><small>${achievement.description}</small>`;
        overlay.classList.add('show');
        
        setTimeout(() => {
            overlay.classList.remove('show');
        }, 3000);
    }

    createParticleEffect() {
        const container = document.getElementById('particlesContainer');
        const colors = ['#667eea', '#764ba2', '#f093fb', '#4ade80', '#fbbf24'];
        
        for (let i = 0; i < 20; i++) {
            const particle = document.createElement('div');
            particle.className = 'particle';
            particle.style.left = Math.random() * 100 + '%';
            particle.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
            particle.style.animationDelay = Math.random() * 0.5 + 's';
            
            container.appendChild(particle);
            
            // Remove particle after animation
            setTimeout(() => {
                if (container.contains(particle)) {
                    container.removeChild(particle);
                }
            }, 2000);
        }
    }

    playCompletionAnimation(taskId) {
        const taskElement = document.querySelector(`[data-task-id="${taskId}"]`);
        if (taskElement) {
            taskElement.style.animation = 'none';
            taskElement.offsetHeight; // Trigger reflow
            taskElement.style.animation = 'slideIn 0.5s ease';
        }
    }

    animateTaskAdd() {
        const taskInput = document.getElementById('taskInput');
        const addBtn = document.getElementById('addTaskBtn');
        
        addBtn.style.transform = 'scale(0.9)';
        setTimeout(() => {
            addBtn.style.transform = 'scale(1)';
        }, 100);
    }

    getRandomMessage(messages) {
        return messages[Math.floor(Math.random() * messages.length)];
    }

    escapeHtml(unsafe) {
        return unsafe
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }

    saveTasks() {
        localStorage.setItem('performative-tasks', JSON.stringify(this.tasks));
    }

    saveStats() {
        localStorage.setItem('performative-stats', JSON.stringify(this.stats));
    }

    // Keyboard shortcuts
    handleKeyboardShortcuts(event) {
        // Ctrl/Cmd + Enter to add task quickly
        if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
            this.addTask();
            event.preventDefault();
        }
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.app = new PerformativeTodoApp();
    
    // Add keyboard shortcut support
    document.addEventListener('keydown', (event) => {
        window.app.handleKeyboardShortcuts(event);
    });
    
    // Add some sample data for demo purposes if no tasks exist
    if (window.app.tasks.length === 0) {
        const sampleTasks = [
            "Review quarterly goals",
            "Plan team meeting agenda",
            "Update project documentation"
        ];
        
        // Add sample tasks with a delay for better UX
        setTimeout(() => {
            sampleTasks.forEach((taskText, index) => {
                setTimeout(() => {
                    document.getElementById('taskInput').value = taskText;
                    window.app.addTask();
                }, index * 300);
            });
        }, 1000);
    }
});

// Add some CSS animations dynamically for better performance
document.addEventListener('DOMContentLoaded', () => {
    const style = document.createElement('style');
    style.textContent = `
        @keyframes taskComplete {
            0% { transform: scale(1); }
            50% { transform: scale(1.1); background: rgba(74, 222, 128, 0.3); }
            100% { transform: scale(1); }
        }
        
        .task-item.completing {
            animation: taskComplete 0.6s ease;
        }
    `;
    document.head.appendChild(style);
});
