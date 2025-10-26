// MotivateMe App - Advanced Motivation and Task Management System
// Implementing research-backed techniques for behavior change and motivation

class MotivateMe {
    constructor() {
        this.tasks = this.loadData('tasks') || [];
        this.userData = this.loadData('userData') || {
            xp: 0,
            level: 1,
            streak: 0,
            lastActiveDate: null,
            totalTasksCompleted: 0,
            achievements: []
        };
        
        this.timer = {
            timeLeft: 25 * 60,
            isRunning: false,
            isWorkSession: true,
            interval: null
        };
        
        this.motivationalQuotes = [
            { text: "The way to get started is to quit talking and begin doing.", author: "Walt Disney" },
            { text: "Don't let yesterday take up too much of today.", author: "Will Rogers" },
            { text: "It's not whether you get knocked down, it's whether you get up.", author: "Vince Lombardi" },
            { text: "The future belongs to those who believe in the beauty of their dreams.", author: "Eleanor Roosevelt" },
            { text: "Success is not final, failure is not fatal: it is the courage to continue that counts.", author: "Winston Churchill" },
            { text: "The only impossible journey is the one you never begin.", author: "Tony Robbins" },
            { text: "Progress, not perfection, is the goal.", author: "Unknown" },
            { text: "Small steps in the right direction can turn out to be the biggest step of your life.", author: "Unknown" },
            { text: "You don't have to be great to get started, but you have to get started to be great.", author: "Les Brown" },
            { text: "The difference between ordinary and extraordinary is that little extra.", author: "Jimmy Johnson" }
        ];
        
        this.achievements = [
            { id: 'first_task', name: 'Getting Started', description: 'Complete your first task', icon: '🌟', unlocked: false },
            { id: 'streak_3', name: '3-Day Streak', description: 'Complete tasks 3 days in a row', icon: '🔥', unlocked: false },
            { id: 'streak_7', name: 'Week Warrior', description: 'Complete tasks 7 days in a row', icon: '⚡', unlocked: false },
            { id: 'tasks_10', name: 'Task Master', description: 'Complete 10 tasks', icon: '🏆', unlocked: false },
            { id: 'tasks_50', name: 'Achiever', description: 'Complete 50 tasks', icon: '🎯', unlocked: false },
            { id: 'level_5', name: 'Level Up!', description: 'Reach level 5', icon: '🚀', unlocked: false },
            { id: 'early_bird', name: 'Early Bird', description: 'Complete a task before 8 AM', icon: '🌅', unlocked: false },
            { id: 'night_owl', name: 'Night Owl', description: 'Complete a task after 10 PM', icon: '🌙', unlocked: false },
            { id: 'pomodoro_10', name: 'Focus Master', description: 'Complete 10 Pomodoro sessions', icon: '⏰', unlocked: false },
            { id: 'all_categories', name: 'Well Rounded', description: 'Complete tasks in all categories', icon: '🎨', unlocked: false }
        ];
        
        this.init();
    }
    
    init() {
        this.updateStreak();
        this.updateUI();
        this.attachEventListeners();
        this.showDailyMotivation();
        this.checkAchievements();
    }
    
    // Data Management
    saveData(key, data) {
        localStorage.setItem(key, JSON.stringify(data));
    }
    
    loadData(key) {
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : null;
    }
    
    // Task Management
    addTask(title, category, difficulty, dueDate) {
        const xpValues = { easy: 10, medium: 25, hard: 50 };
        const task = {
            id: Date.now(),
            title: title.trim(),
            category,
            difficulty,
            xp: xpValues[difficulty],
            dueDate: dueDate || null,
            completed: false,
            createdAt: new Date(),
            completedAt: null
        };
        
        this.tasks.push(task);
        this.saveData('tasks', this.tasks);
        this.updateUI();
        this.showSuccessMessage(`Task "${title}" added successfully!`, task.xp);
    }
    
    completeTask(taskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (task && !task.completed) {
            task.completed = true;
            task.completedAt = new Date();
            
            // Award XP and update user data
            this.userData.xp += task.xp;
            this.userData.totalTasksCompleted++;
            this.updateLevel();
            this.updateStreak();
            
            this.saveData('tasks', this.tasks);
            this.saveData('userData', this.userData);
            this.updateUI();
            this.checkAchievements();
            this.showSuccessAnimation(task.xp);
            
            // Check for time-based achievements
            const completionTime = new Date();
            const hour = completionTime.getHours();
            if (hour < 8) this.unlockAchievement('early_bird');
            if (hour >= 22) this.unlockAchievement('night_owl');
        }
    }
    
    deleteTask(taskId) {
        this.tasks = this.tasks.filter(t => t.id !== taskId);
        this.saveData('tasks', this.tasks);
        this.updateUI();
    }
    
    // XP and Level System
    updateLevel() {
        const xpPerLevel = 100;
        const newLevel = Math.floor(this.userData.xp / xpPerLevel) + 1;
        
        if (newLevel > this.userData.level) {
            this.userData.level = newLevel;
            this.showSuccessMessage(`Level Up! You're now level ${newLevel}!`, 0);
            
            // Play level up sound effect (if audio context is available)
            this.playLevelUpSound();
        }
    }
    
    // Streak System (Research shows streaks are powerful motivators)
    updateStreak() {
        const today = new Date().toDateString();
        const lastActive = this.userData.lastActiveDate;
        
        if (lastActive) {
            const lastActiveDate = new Date(lastActive);
            const todayDate = new Date(today);
            const diffTime = todayDate - lastActiveDate;
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            
            if (diffDays === 1) {
                // Consecutive day - maintain streak
                const todayTasks = this.tasks.filter(task => 
                    task.completed && 
                    new Date(task.completedAt).toDateString() === today
                );
                
                if (todayTasks.length > 0) {
                    this.userData.streak++;
                    this.userData.lastActiveDate = today;
                }
            } else if (diffDays > 1) {
                // Streak broken
                this.userData.streak = 0;
                const todayTasks = this.tasks.filter(task => 
                    task.completed && 
                    new Date(task.completedAt).toDateString() === today
                );
                
                if (todayTasks.length > 0) {
                    this.userData.streak = 1;
                    this.userData.lastActiveDate = today;
                }
            }
        } else {
            // First time user
            const todayTasks = this.tasks.filter(task => 
                task.completed && 
                new Date(task.completedAt).toDateString() === today
            );
            
            if (todayTasks.length > 0) {
                this.userData.streak = 1;
                this.userData.lastActiveDate = today;
            }
        }
        
        this.saveData('userData', this.userData);
    }
    
    // Achievement System (Gamification for sustained motivation)
    checkAchievements() {
        const completedTasks = this.tasks.filter(t => t.completed);
        
        // Task completion achievements
        if (completedTasks.length >= 1) this.unlockAchievement('first_task');
        if (completedTasks.length >= 10) this.unlockAchievement('tasks_10');
        if (completedTasks.length >= 50) this.unlockAchievement('tasks_50');
        
        // Streak achievements
        if (this.userData.streak >= 3) this.unlockAchievement('streak_3');
        if (this.userData.streak >= 7) this.unlockAchievement('streak_7');
        
        // Level achievements
        if (this.userData.level >= 5) this.unlockAchievement('level_5');
        
        // Category diversity achievement
        const categories = [...new Set(completedTasks.map(t => t.category))];
        const allCategories = ['exercise', 'study', 'health', 'work', 'personal', 'other'];
        if (categories.length === allCategories.length) this.unlockAchievement('all_categories');
        
        this.renderAchievements();
    }
    
    unlockAchievement(achievementId) {
        const achievement = this.achievements.find(a => a.id === achievementId);
        if (achievement && !achievement.unlocked) {
            achievement.unlocked = true;
            this.userData.achievements.push(achievementId);
            this.saveData('userData', this.userData);
            
            this.showSuccessMessage(`🎉 Achievement Unlocked: ${achievement.name}!`, 0);
        }
    }
    
    // Pomodoro Timer (Research-backed focus technique)
    startTimer() {
        if (!this.timer.isRunning) {
            this.timer.isRunning = true;
            this.timer.interval = setInterval(() => {
                this.timer.timeLeft--;
                this.updateTimerDisplay();
                
                if (this.timer.timeLeft <= 0) {
                    this.timerComplete();
                }
            }, 1000);
            
            document.getElementById('startTimer').style.display = 'none';
            document.getElementById('pauseTimer').style.display = 'inline-flex';
        }
    }
    
    pauseTimer() {
        if (this.timer.isRunning) {
            this.timer.isRunning = false;
            clearInterval(this.timer.interval);
            
            document.getElementById('startTimer').style.display = 'inline-flex';
            document.getElementById('pauseTimer').style.display = 'none';
        }
    }
    
    resetTimer() {
        this.timer.isRunning = false;
        clearInterval(this.timer.interval);
        this.timer.timeLeft = this.timer.isWorkSession ? 25 * 60 : 5 * 60;
        this.updateTimerDisplay();
        
        document.getElementById('startTimer').style.display = 'inline-flex';
        document.getElementById('pauseTimer').style.display = 'none';
    }
    
    timerComplete() {
        this.timer.isRunning = false;
        clearInterval(this.timer.interval);
        
        if (this.timer.isWorkSession) {
            this.showSuccessMessage('🍅 Pomodoro Complete! Take a break!', 5);
            this.userData.xp += 5; // Bonus XP for completing focus session
            this.timer.timeLeft = 5 * 60; // 5 minute break
            this.timer.isWorkSession = false;
            document.getElementById('timerLabel').textContent = 'Break Time';
        } else {
            this.showSuccessMessage('Break over! Ready for another focus session?', 0);
            this.timer.timeLeft = 25 * 60; // 25 minute work session
            this.timer.isWorkSession = true;
            document.getElementById('timerLabel').textContent = 'Focus Time';
        }
        
        this.updateTimerDisplay();
        this.saveData('userData', this.userData);
        this.updateUI();
        
        // Play completion sound
        this.playCompletionSound();
        
        document.getElementById('startTimer').style.display = 'inline-flex';
        document.getElementById('pauseTimer').style.display = 'none';
    }
    
    updateTimerDisplay() {
        const minutes = Math.floor(this.timer.timeLeft / 60);
        const seconds = this.timer.timeLeft % 60;
        const timeString = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        
        document.getElementById('timerTime').textContent = timeString;
        
        // Update progress circle
        const totalTime = this.timer.isWorkSession ? 25 * 60 : 5 * 60;
        const progress = (totalTime - this.timer.timeLeft) / totalTime;
        const circumference = 2 * Math.PI * 45;
        const offset = circumference - (progress * circumference);
        
        document.getElementById('timerProgress').style.strokeDashoffset = offset;
    }
    
    // UI Updates
    updateUI() {
        this.updateStats();
        this.updateProgressBar();
        this.renderTasks();
        this.renderAchievements();
    }
    
    updateStats() {
        const completedTasks = this.tasks.filter(t => t.completed);
        
        document.getElementById('userLevel').textContent = this.userData.level;
        document.getElementById('userXP').textContent = this.userData.xp;
        document.getElementById('userStreak').textContent = this.userData.streak;
        document.getElementById('totalTasks').textContent = this.tasks.length;
        document.getElementById('completedTasks').textContent = completedTasks.length;
        document.getElementById('currentStreak').textContent = this.userData.streak;
        document.getElementById('totalAchievements').textContent = this.userData.achievements.length;
    }
    
    updateProgressBar() {
        const xpPerLevel = 100;
        const currentLevelXP = this.userData.xp % xpPerLevel;
        const progress = (currentLevelXP / xpPerLevel) * 100;
        
        document.getElementById('levelProgress').style.width = `${progress}%`;
        document.getElementById('progressText').textContent = 
            `${currentLevelXP} / ${xpPerLevel} XP to next level`;
    }
    
    renderTasks() {
        const container = document.getElementById('tasksContainer');
        const categoryFilter = document.getElementById('filterCategory').value;
        const statusFilter = document.getElementById('filterStatus').value;
        
        let filteredTasks = this.tasks;
        
        if (categoryFilter !== 'all') {
            filteredTasks = filteredTasks.filter(task => task.category === categoryFilter);
        }
        
        if (statusFilter === 'pending') {
            filteredTasks = filteredTasks.filter(task => !task.completed);
        } else if (statusFilter === 'completed') {
            filteredTasks = filteredTasks.filter(task => task.completed);
        }
        
        // Sort tasks: incomplete first, then by creation date
        filteredTasks.sort((a, b) => {
            if (a.completed !== b.completed) {
                return a.completed - b.completed;
            }
            return new Date(b.createdAt) - new Date(a.createdAt);
        });
        
        container.innerHTML = filteredTasks.length === 0 
            ? '<div class="no-tasks"><p>No tasks found. Add your first task to get started! 🚀</p></div>'
            : filteredTasks.map(task => this.createTaskHTML(task)).join('');
    }
    
    createTaskHTML(task) {
        const categoryEmojis = {
            exercise: '🏃‍♂️',
            study: '📚',
            health: '🍎',
            work: '💼',
            personal: '🎯',
            other: '📝'
        };
        
        const difficultyColors = {
            easy: '#4ecdc4',
            medium: '#ffe066',
            hard: '#ff6b6b'
        };
        
        const dueDateText = task.dueDate 
            ? new Date(task.dueDate).toLocaleDateString()
            : 'No due date';
        
        const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && !task.completed;
        
        return `
            <div class="task-item ${task.completed ? 'completed' : ''} ${isOverdue ? 'overdue' : ''}">
                <div class="task-checkbox ${task.completed ? 'checked' : ''}" 
                     onclick="app.completeTask(${task.id})"></div>
                <div class="task-content">
                    <div class="task-title">${task.title}</div>
                    <div class="task-meta">
                        <span class="task-category" style="background-color: ${difficultyColors[task.difficulty]}">
                            ${categoryEmojis[task.category]} ${task.category}
                        </span>
                        <span class="task-difficulty">${task.difficulty} difficulty</span>
                        <span class="task-due ${isOverdue ? 'overdue' : ''}">${dueDateText}</span>
                        <span class="task-xp">+${task.xp} XP</span>
                    </div>
                </div>
                <div class="task-actions">
                    <button class="task-btn delete" onclick="app.deleteTask(${task.id})" title="Delete task">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `;
    }
    
    renderAchievements() {
        const container = document.getElementById('achievementsGrid');
        
        container.innerHTML = this.achievements.map(achievement => {
            const isUnlocked = this.userData.achievements.includes(achievement.id);
            return `
                <div class="achievement-item ${isUnlocked ? 'unlocked' : ''}">
                    <div class="achievement-icon">${achievement.icon}</div>
                    <div class="achievement-title">${achievement.name}</div>
                    <div class="achievement-desc">${achievement.description}</div>
                </div>
            `;
        }).join('');
    }
    
    // Event Listeners
    attachEventListeners() {
        // Task form submission
        document.getElementById('taskForm').addEventListener('submit', (e) => {
            e.preventDefault();
            const title = document.getElementById('taskInput').value;
            const category = document.getElementById('taskCategory').value;
            const difficulty = document.getElementById('taskDifficulty').value;
            const dueDate = document.getElementById('taskDueDate').value;
            
            if (title.trim()) {
                this.addTask(title, category, difficulty, dueDate);
                document.getElementById('taskForm').reset();
            }
        });
        
        // Filter controls
        document.getElementById('filterCategory').addEventListener('change', () => this.renderTasks());
        document.getElementById('filterStatus').addEventListener('change', () => this.renderTasks());
        
        // Timer controls
        document.getElementById('startTimer').addEventListener('click', () => this.startTimer());
        document.getElementById('pauseTimer').addEventListener('click', () => this.pauseTimer());
        document.getElementById('resetTimer').addEventListener('click', () => this.resetTimer());
        
        // Modal controls
        document.getElementById('closeModal').addEventListener('click', () => this.hideModal());
        document.getElementById('motivationModal').addEventListener('click', (e) => {
            if (e.target.id === 'motivationModal') this.hideModal();
        });
    }
    
    // Motivational Features
    showDailyMotivation() {
        // Show daily motivational quote (research shows positive affirmations help)
        const lastQuoteDate = localStorage.getItem('lastQuoteDate');
        const today = new Date().toDateString();
        
        if (lastQuoteDate !== today) {
            setTimeout(() => {
                const randomQuote = this.motivationalQuotes[Math.floor(Math.random() * this.motivationalQuotes.length)];
                document.getElementById('quoteText').textContent = `"${randomQuote.text}"`;
                document.getElementById('quoteAuthor').textContent = `— ${randomQuote.author}`;
                document.getElementById('motivationModal').classList.add('show');
                localStorage.setItem('lastQuoteDate', today);
            }, 1000);
        }
    }
    
    hideModal() {
        document.getElementById('motivationModal').classList.remove('show');
    }
    
    showSuccessAnimation(xp) {
        const animation = document.getElementById('successAnimation');
        const xpElement = document.getElementById('xpGained');
        
        xpElement.textContent = `+${xp} XP`;
        animation.classList.add('show');
        
        setTimeout(() => {
            animation.classList.remove('show');
        }, 2000);
    }
    
    showSuccessMessage(message, xp) {
        // Create a temporary notification
        const notification = document.createElement('div');
        notification.className = 'notification success';
        notification.innerHTML = `
            <div class="notification-content">
                <i class="fas fa-check-circle"></i>
                <span>${message}</span>
                ${xp > 0 ? `<span class="xp-badge">+${xp} XP</span>` : ''}
            </div>
        `;
        
        // Add notification styles if not already present
        if (!document.querySelector('#notificationStyles')) {
            const style = document.createElement('style');
            style.id = 'notificationStyles';
            style.textContent = `
                .notification {
                    position: fixed;
                    top: 20px;
                    right: 20px;
                    background: var(--surface-color);
                    border: 2px solid var(--success-color);
                    border-radius: var(--radius-lg);
                    padding: var(--spacing-md);
                    box-shadow: var(--shadow-large);
                    z-index: 1000;
                    animation: slideInRight 0.3s ease;
                }
                
                .notification-content {
                    display: flex;
                    align-items: center;
                    gap: var(--spacing-md);
                    color: var(--text-primary);
                    font-weight: 500;
                }
                
                .notification i {
                    color: var(--success-color);
                    font-size: var(--font-size-lg);
                }
                
                .xp-badge {
                    background: var(--accent-color);
                    color: white;
                    padding: var(--spacing-xs) var(--spacing-sm);
                    border-radius: var(--radius-sm);
                    font-size: var(--font-size-sm);
                    font-weight: 700;
                }
                
                @keyframes slideInRight {
                    from {
                        transform: translateX(100%);
                        opacity: 0;
                    }
                    to {
                        transform: translateX(0);
                        opacity: 1;
                    }
                }
            `;
            document.head.appendChild(style);
        }
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.animation = 'slideInRight 0.3s ease reverse';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }
    
    // Audio feedback (research shows audio cues enhance habit formation)
    playLevelUpSound() {
        this.playTone(523.25, 200); // C5
        setTimeout(() => this.playTone(659.25, 200), 200); // E5
        setTimeout(() => this.playTone(783.99, 300), 400); // G5
    }
    
    playCompletionSound() {
        this.playTone(880, 200); // A5
        setTimeout(() => this.playTone(1046.5, 300), 200); // C6
    }
    
    playTone(frequency, duration) {
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            oscillator.frequency.value = frequency;
            oscillator.type = 'sine';
            
            gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration / 1000);
            
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + duration / 1000);
        } catch (error) {
            // Audio not supported or blocked
            console.log('Audio feedback not available');
        }
    }
    
    // Data Export/Import for backup
    exportData() {
        const data = {
            tasks: this.tasks,
            userData: this.userData,
            exportDate: new Date()
        };
        
        const dataStr = JSON.stringify(data, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);
        
        const link = document.createElement('a');
        link.href = url;
        link.download = 'motivateme-backup.json';
        link.click();
        
        URL.revokeObjectURL(url);
        this.showSuccessMessage('Data exported successfully!', 0);
    }
    
    importData(file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = JSON.parse(e.target.result);
                
                if (data.tasks && data.userData) {
                    this.tasks = data.tasks;
                    this.userData = data.userData;
                    
                    this.saveData('tasks', this.tasks);
                    this.saveData('userData', this.userData);
                    
                    this.updateUI();
                    this.showSuccessMessage('Data imported successfully!', 0);
                } else {
                    throw new Error('Invalid file format');
                }
            } catch (error) {
                this.showSuccessMessage('Error importing data. Please check the file format.', 0);
            }
        };
        reader.readAsText(file);
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.app = new MotivateMe();
    
    // Add some helpful keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        // Ctrl/Cmd + N to add new task
        if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
            e.preventDefault();
            document.getElementById('taskInput').focus();
        }
        
        // Escape to close modal
        if (e.key === 'Escape') {
            app.hideModal();
        }
    });
    
    // Add data export/import controls to the UI
    const exportBtn = document.createElement('button');
    exportBtn.className = 'btn-secondary';
    exportBtn.innerHTML = '<i class="fas fa-download"></i> Export Data';
    exportBtn.onclick = () => app.exportData();
    
    const importInput = document.createElement('input');
    importInput.type = 'file';
    importInput.accept = '.json';
    importInput.style.display = 'none';
    importInput.onchange = (e) => {
        if (e.target.files[0]) {
            app.importData(e.target.files[0]);
        }
    };
    
    const importBtn = document.createElement('button');
    importBtn.className = 'btn-secondary';
    importBtn.innerHTML = '<i class="fas fa-upload"></i> Import Data';
    importBtn.onclick = () => importInput.click();
    
    // Add buttons to header
    const headerContent = document.querySelector('.header-content');
    const buttonContainer = document.createElement('div');
    buttonContainer.className = 'data-controls';
    buttonContainer.style.display = 'flex';
    buttonContainer.style.gap = 'var(--spacing-sm)';
    
    buttonContainer.appendChild(exportBtn);
    buttonContainer.appendChild(importBtn);
    buttonContainer.appendChild(importInput);
    
    headerContent.appendChild(buttonContainer);
    
    // Add secondary button styles
    const style = document.createElement('style');
    style.textContent = `
        .btn-secondary {
            background: var(--surface-color);
            color: var(--primary-color);
            border: 2px solid var(--primary-color);
            padding: var(--spacing-sm) var(--spacing-md);
            border-radius: var(--radius-lg);
            font-size: var(--font-size-sm);
            font-weight: 600;
            cursor: pointer;
            transition: all 0.2s ease;
            display: flex;
            align-items: center;
            gap: var(--spacing-xs);
        }
        
        .btn-secondary:hover {
            background: var(--primary-color);
            color: white;
            transform: translateY(-1px);
            box-shadow: var(--shadow-medium);
        }
        
        .no-tasks {
            text-align: center;
            padding: var(--spacing-2xl);
            color: var(--text-secondary);
        }
        
        .no-tasks p {
            font-size: var(--font-size-lg);
            font-weight: 500;
        }
        
        .task-item.overdue {
            border-color: var(--danger-color);
            background: rgba(255, 107, 107, 0.05);
        }
        
        .task-due.overdue {
            color: var(--danger-color);
            font-weight: 600;
        }
        
        @media (max-width: 768px) {
            .data-controls {
                flex-direction: column;
                width: 100%;
                margin-top: var(--spacing-md);
            }
            
            .header-content {
                flex-direction: column;
                align-items: stretch;
            }
        }
    `;
    document.head.appendChild(style);
});
