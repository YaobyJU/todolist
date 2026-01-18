class TodoApp {
    constructor() {
        this.baseUrl = 'http://localhost:5000/api';
        this.token = localStorage.getItem('todo_token');
        this.user = JSON.parse(localStorage.getItem('todo_user') || 'null');
        
        this.init();
    }
    
    init() {
        this.bindEvents();
        this.checkAuth();
        this.initCharts();
    }
    
    bindEvents() {
        // 导航栏
        document.getElementById('nav-home').addEventListener('click', (e) => {
            e.preventDefault();
            this.showPage('main-page');
            this.updateNav('nav-home');
        });
        
        document.getElementById('nav-tasks').addEventListener('click', (e) => {
            e.preventDefault();
            this.showPage('main-page');
            this.updateNav('nav-tasks');
        });
        
        document.getElementById('nav-stats').addEventListener('click', (e) => {
            e.preventDefault();
            this.showPage('stats-page');
            this.updateNav('nav-stats');
            this.loadStats();
        });
        
        document.getElementById('logout-btn').addEventListener('click', () => {
            this.logout();
        });
        
        // 认证切换
        document.getElementById('login-tab').addEventListener('click', () => {
            this.showAuthTab('login');
        });
        
        document.getElementById('register-tab').addEventListener('click', () => {
            this.showAuthTab('register');
        });
        
        // 登录注册按钮
        document.getElementById('login-btn').addEventListener('click', () => {
            this.login();
        });
        
        document.getElementById('register-btn').addEventListener('click', () => {
            this.register();
        });
        
        // 任务管理
        document.getElementById('add-task-btn').addEventListener('click', () => {
            this.showModal('add-task-modal');
        });
        
        document.getElementById('save-task-btn').addEventListener('click', () => {
            this.createTask();
        });
        
        // 快速打卡
        document.getElementById('quick-checkin-btn').addEventListener('click', () => {
            this.quickCheckIn();
        });
        
        // 模态框关闭
        document.querySelectorAll('.close-modal').forEach(btn => {
            btn.addEventListener('click', () => {
                this.hideModal('add-task-modal');
            });
        });
        
        // 过滤器
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const filter = e.target.dataset.filter;
                this.filterTasks(filter);
                document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
            });
        });
        
        // 允许按回车键登录
        document.getElementById('login-password').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.login();
        });
        
        document.getElementById('register-confirm').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.register();
        });
        
        // 快速打卡列表点击事件
        document.getElementById('checkin-tasks').addEventListener('click', (e) => {
            if (e.target.classList.contains('checkin-checkbox') || e.target.closest('.checkin-checkbox')) {
                const checkbox = e.target.classList.contains('checkin-checkbox') ? e.target : e.target.closest('.checkin-checkbox');
                const card = checkbox.closest('.checkin-item-card');
                if (card) {
                    card.classList.toggle('selected');
                    if (card.classList.contains('selected')) {
                        checkbox.innerHTML = '<i class="fas fa-check"></i>';
                    } else {
                        checkbox.innerHTML = '<i class="far fa-circle"></i>';
                    }
                }
            } else if (e.target.closest('.checkin-item-card')) {
                const card = e.target.closest('.checkin-item-card');
                const checkbox = card.querySelector('.checkin-checkbox');
                card.classList.toggle('selected');
                if (card.classList.contains('selected')) {
                    checkbox.innerHTML = '<i class="fas fa-check"></i>';
                } else {
                    checkbox.innerHTML = '<i class="far fa-circle"></i>';
                }
            }
        });
    }
    
    checkAuth() {
        if (this.token && this.user) {
            this.showApp();
            this.loadData();
        } else {
            this.showAuth();
        }
    }
    
    showAuth() {
        this.showPage('auth-page');
        document.getElementById('user-email').textContent = '未登录';
        document.getElementById('login-email').value = '';
        document.getElementById('login-password').value = '';
    }
    
    showApp() {
        this.showPage('main-page');
        document.getElementById('user-email').textContent = this.user.email;
    }
    
    showPage(pageId) {
        document.querySelectorAll('.page').forEach(page => {
            page.classList.remove('active');
        });
        document.getElementById(pageId).classList.add('active');
    }
    
    updateNav(activeNavId) {
        document.querySelectorAll('.nav-link').forEach(nav => {
            nav.classList.remove('active');
        });
        document.getElementById(activeNavId).classList.add('active');
    }
    
    showAuthTab(tab) {
        document.querySelectorAll('.auth-tab').forEach(t => {
            t.classList.remove('active');
        });
        document.querySelectorAll('.auth-form').forEach(f => {
            f.classList.remove('active');
        });
        
        if (tab === 'login') {
            document.getElementById('login-tab').classList.add('active');
            document.getElementById('login-form').classList.add('active');
        } else {
            document.getElementById('register-tab').classList.add('active');
            document.getElementById('register-form').classList.add('active');
        }
    }
    
    showModal(modalId) {
        document.getElementById(modalId).classList.add('active');
    }
    
    hideModal(modalId) {
        document.getElementById(modalId).classList.remove('active');
    }
    
    async login() {
        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;
        
        if (!email || !password) {
            this.showToast('请输入邮箱和密码', 'error');
            return;
        }
        
        try {
            const response = await fetch(`${this.baseUrl}/auth/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ email, password })
            });
            
            const data = await response.json();
            
            if (response.ok) {
                this.token = data.token;
                this.user = data.user;
                
                localStorage.setItem('todo_token', this.token);
                localStorage.setItem('todo_user', JSON.stringify(this.user));
                
                this.showToast('登录成功！', 'success');
                this.showApp();
                this.loadData();
            } else {
                this.showToast(data.message || '登录失败', 'error');
            }
        } catch (error) {
            this.showToast('网络错误，请检查服务器连接: ' + error.message, 'error');
            console.error('Login error:', error);
        }
    }
    
    async register() {
        const username = document.getElementById('register-username').value;
        const email = document.getElementById('register-email').value;
        const password = document.getElementById('register-password').value;
        const confirm = document.getElementById('register-confirm').value;
        
        if (!username || !email || !password) {
            this.showToast('请填写所有必填项', 'error');
            return;
        }
        
        if (password !== confirm) {
            this.showToast('两次输入的密码不一致', 'error');
            return;
        }
        
        if (password.length < 6) {
            this.showToast('密码至少需要6位', 'error');
            return;
        }
        
        try {
            const response = await fetch(`${this.baseUrl}/auth/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ username, email, password })
            });
            
            const data = await response.json();
            
            if (response.ok) {
                this.showToast('注册成功！正在登录...', 'success');
                // 自动登录
                document.getElementById('login-email').value = email;
                document.getElementById('login-password').value = password;
                setTimeout(() => this.login(), 1000);
            } else {
                this.showToast(data.message || '注册失败', 'error');
            }
        } catch (error) {
            this.showToast('网络错误，请检查服务器连接', 'error');
            console.error('Register error:', error);
        }
    }
    
    logout() {
        this.token = null;
        this.user = null;
        localStorage.removeItem('todo_token');
        localStorage.removeItem('todo_user');
        this.showAuth();
        this.showToast('已退出登录', 'success');
    }
    
    async loadData() {
        await this.loadTasks();
        await this.loadQuickCheckInTasks();
        await this.loadStats();
    }
    
    async loadTasks() {
        if (!this.token) return;
        
        try {
            const response = await fetch(`${this.baseUrl}/tasks`, {
                headers: {
                    'Authorization': `Bearer ${this.token}`
                }
            });
            
            if (response.ok) {
                const tasks = await response.json();
                this.renderTasks(tasks);
                this.updateOverview(tasks);
            }
        } catch (error) {
            console.error('Load tasks error:', error);
        }
    }
    
    renderTasks(tasks) {
        const container = document.getElementById('tasks-list');
        container.innerHTML = '';
        
        if (tasks.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-tasks" style="font-size: 48px; color: #ccc; margin-bottom: 20px;"></i>
                    <h3>暂无任务</h3>
                    <p>点击"添加任务"按钮创建你的第一个任务</p>
                </div>
            `;
            return;
        }
        
        tasks.forEach(task => {
            const taskElement = this.createTaskElement(task);
            container.appendChild(taskElement);
        });
    }
    
    createTaskElement(task) {
        const div = document.createElement('div');
        div.className = `task-card ${task.completed ? 'completed' : ''}`;
        
        const priorityText = '★'.repeat(task.priority || 1);
        const dueDate = task.dueDate ? new Date(task.dueDate).toLocaleDateString() : '无';
        const createdAt = new Date(task.createdAt).toLocaleDateString();
        
        div.innerHTML = `
            <div class="task-header">
                <div class="task-title">${task.title}</div>
                <div class="task-priority">${priorityText}</div>
            </div>
            <div class="task-description">${task.description || '无描述'}</div>
            <div class="task-footer">
                <div>
                    <span class="task-category">${task.category || '未分类'}</span>
                    <span style="margin-left: 10px; color: #666;">创建: ${createdAt}</span>
                    ${task.dueDate ? `<span style="margin-left: 10px; color: #666;">截止: ${dueDate}</span>` : ''}
                </div>
                <div class="task-actions">
                    ${!task.completed ? `<button class="action-btn action-checkin" data-id="${task._id}">打卡</button>` : ''}
                    <button class="action-btn action-delete" data-id="${task._id}">删除</button>
                </div>
            </div>
        `;
        
        // 绑定事件
        const checkinBtn = div.querySelector('.action-checkin');
        if (checkinBtn) {
            checkinBtn.addEventListener('click', () => this.checkInTask(task._id));
        }
        
        const deleteBtn = div.querySelector('.action-delete');
        deleteBtn.addEventListener('click', () => this.deleteTask(task._id));
        
        return div;
    }
    
    async loadQuickCheckInTasks() {
        if (!this.token) return;
        
        try {
            // 使用新接口获取今日未打卡的任务
            const response = await fetch(`${this.baseUrl}/tasks/today/not-checked`, {
                headers: {
                    'Authorization': `Bearer ${this.token}`
                }
            });
            
            if (response.ok) {
                const result = await response.json();
                if (result.success) {
                    this.renderQuickCheckIn(result.data);
                    
                    // 同时加载今日已打卡的任务
                    await this.loadTodayCheckedTasks();
                } else {
                    // 如果新接口失败，回退到旧逻辑
                    console.warn('新接口失败，使用旧接口');
                    await this.loadAllTasksForQuickCheckIn();
                }
            } else {
                // 如果新接口失败，回退到旧逻辑
                console.warn('新接口失败，使用旧接口');
                await this.loadAllTasksForQuickCheckIn();
            }
        } catch (error) {
            console.error('Load quick check-in tasks error:', error);
            // 出错时也回退到旧逻辑
            await this.loadAllTasksForQuickCheckIn();
        }
    }
    
    // 旧逻辑：获取所有未完成任务
    async loadAllTasksForQuickCheckIn() {
        try {
            const response = await fetch(`${this.baseUrl}/tasks`, {
                headers: {
                    'Authorization': `Bearer ${this.token}`
                }
            });
            
            if (response.ok) {
                const tasks = await response.json();
                const pendingTasks = tasks.filter(task => !task.completed);
                this.renderQuickCheckIn(pendingTasks);
            }
        } catch (error) {
            console.error('Load all tasks error:', error);
        }
    }
    
    // 加载今日已打卡的任务
    async loadTodayCheckedTasks() {
        try {
            const response = await fetch(`${this.baseUrl}/tasks/today/checked`, {
                headers: {
                    'Authorization': `Bearer ${this.token}`
                }
            });
            
            if (response.ok) {
                const result = await response.json();
                if (result.success) {
                    this.renderTodayCheckedTasks(result.data);
                }
            }
        } catch (error) {
            console.error('Load today checked tasks error:', error);
        }
    }
    
    renderQuickCheckIn(tasks) {
        const container = document.getElementById('checkin-tasks');
        container.innerHTML = '';
        
        if (!tasks || tasks.length === 0) {
            container.innerHTML = `
                <div class="empty-checkin-state">
                    <i class="fas fa-check-circle"></i>
                    <h3>今日已完成所有任务！</h3>
                    <p>休息一下吧，明天继续努力！</p>
                </div>
            `;
            return;
        }
        
        // 显示今日日期
        const today = new Date().toLocaleDateString('zh-CN', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            weekday: 'long'
        });
        
        const header = document.createElement('div');
        header.className = 'today-header';
        header.innerHTML = `
            <i class="fas fa-calendar-day"></i>
            <span>${today}</span>
            <span class="task-count">${tasks.length}个待打卡任务</span>
        `;
        container.appendChild(header);
        
        tasks.forEach(task => {
            const priorityStars = '★'.repeat(task.priority || 1);
            const priorityClass = this.getPriorityClass(task.priority);
            
            const div = document.createElement('div');
            div.className = 'checkin-item-card';
            div.innerHTML = `
                <div class="checkin-task-info">
                    <div class="checkin-task-title">${task.title}</div>
                    <div class="checkin-task-meta">
                        <span class="task-category-badge">${task.category || '未分类'}</span>
                        <span class="task-priority-badge ${priorityClass}">${priorityStars}</span>
                        ${task.dueDate ? `<span class="due-date"><i class="far fa-calendar"></i> ${new Date(task.dueDate).toLocaleDateString()}</span>` : ''}
                    </div>
                    ${task.description ? `<div class="checkin-task-desc">${task.description}</div>` : ''}
                </div>
                <div class="checkin-checkbox" data-id="${task._id}">
                    <i class="far fa-circle"></i>
                </div>
            `;
            
            container.appendChild(div);
        });
    }
    
    renderTodayCheckedTasks(tasks) {
        // 在快速打卡区域下方显示已打卡的任务
        const container = document.getElementById('checkin-tasks');
        
        if (tasks && tasks.length > 0) {
            const checkedSection = document.createElement('div');
            checkedSection.className = 'checked-tasks-section';
            checkedSection.innerHTML = `
                <div class="checked-header">
                    <i class="fas fa-check-circle"></i>
                    <span>今日已完成 ${tasks.length} 个任务</span>
                </div>
                <div class="checked-tasks-list">
                    ${tasks.map(task => `
                        <div class="checked-task-item">
                            <div class="checked-task-info">
                                <div class="checked-task-title">
                                    <i class="fas fa-check"></i>
                                    ${task.title}
                                </div>
                                <div class="checked-task-time">
                                    ${task.checkedAt ? new Date(task.checkedAt).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }) : '未知时间'}
                                </div>
                            </div>
                            ${task.notes ? `<div class="checked-task-notes">${task.notes}</div>` : ''}
                        </div>
                    `).join('')}
                </div>
            `;
            
            container.appendChild(checkedSection);
        }
    }
    
    getPriorityClass(priority) {
        if (priority >= 5) return 'priority-critical';
        if (priority >= 4) return 'priority-high';
        if (priority >= 3) return 'priority-medium';
        return 'priority-low';
    }
    
    updateOverview(tasks) {
        const totalTasks = tasks.length;
        const completedTasks = tasks.filter(t => t.completed).length;
        const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
        
        document.getElementById('total-tasks').textContent = totalTasks;
        document.getElementById('completed-tasks').textContent = completedTasks;
        document.getElementById('completion-rate').textContent = `${completionRate}%`;
    }
    
    async createTask() {
        const title = document.getElementById('task-title').value;
        const description = document.getElementById('task-description').value;
        const category = document.getElementById('task-category').value;
        const priority = document.getElementById('task-priority').value;
        const isRecurring = document.getElementById('task-recurring').checked;
        const dueDate = document.getElementById('task-duedate').value;
        
        if (!title) {
            this.showToast('请输入任务标题', 'error');
            return;
        }
        
        const taskData = {
            title,
            description,
            category,
            priority: parseInt(priority),
            isRecurring
        };
        
        if (dueDate && !isRecurring) {
            taskData.dueDate = dueDate;
        }
        
        try {
            const response = await fetch(`${this.baseUrl}/tasks`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.token}`
                },
                body: JSON.stringify(taskData)
            });
            
            if (response.ok) {
                this.showToast('任务创建成功！', 'success');
                this.hideModal('add-task-modal');
                this.loadData();
                
                // 重置表单
                document.getElementById('task-title').value = '';
                document.getElementById('task-description').value = '';
                document.getElementById('task-priority').value = '3';
                document.getElementById('task-recurring').checked = false;
                document.getElementById('task-duedate').value = '';
            } else {
                const data = await response.json();
                this.showToast(data.message || '创建失败', 'error');
            }
        } catch (error) {
            this.showToast('网络错误', 'error');
            console.error('Create task error:', error);
        }
    }
    
    async checkInTask(taskId) {
        try {
            const response = await fetch(`${this.baseUrl}/tasks/checkin`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.token}`
                },
                body: JSON.stringify({ taskId })
            });
            
            if (response.ok) {
                this.showToast('打卡成功！', 'success');
                // 刷新所有数据
                this.loadData();
            } else {
                const data = await response.json();
                this.showToast(data.message || '打卡失败', 'error');
            }
        } catch (error) {
            this.showToast('网络错误', 'error');
            console.error('Checkin error:', error);
        }
    }
    
    async quickCheckIn() {
        const selectedTasks = document.querySelectorAll('.checkin-item-card.selected');
        
        if (selectedTasks.length === 0) {
            this.showToast('请选择要打卡的任务', 'warning');
            return;
        }
        
        let successCount = 0;
        let failCount = 0;
        
        // 显示加载状态
        const originalBtn = document.getElementById('quick-checkin-btn');
        const originalText = originalBtn.innerHTML;
        originalBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> 打卡中...';
        originalBtn.disabled = true;
        
        for (const taskCard of selectedTasks) {
            const taskId = taskCard.querySelector('.checkin-checkbox').dataset.id;
            try {
                const response = await fetch(`${this.baseUrl}/tasks/checkin`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${this.token}`
                    },
                    body: JSON.stringify({ taskId })
                });
                
                if (response.ok) {
                    successCount++;
                } else {
                    failCount++;
                }
            } catch (error) {
                failCount++;
            }
        }
        
        // 恢复按钮状态
        originalBtn.innerHTML = originalText;
        originalBtn.disabled = false;
        
        if (successCount > 0) {
            this.showToast(`成功打卡 ${successCount} 个任务${failCount > 0 ? `，${failCount} 个失败` : ''}`, 'success');
            
            // 刷新数据
            setTimeout(() => {
                this.loadData();
            }, 1000);
        } else {
            this.showToast('所有任务打卡失败', 'error');
        }
    }
    
    async deleteTask(taskId) {
        if (!confirm('确定要删除这个任务吗？此操作不可恢复。')) {
            return;
        }
        
        try {
            const response = await fetch(`${this.baseUrl}/tasks/${taskId}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${this.token}`
                }
            });
            
            if (response.ok) {
                this.showToast('任务删除成功', 'success');
                this.loadData();
            } else {
                const data = await response.json();
                this.showToast(data.message || '删除失败', 'error');
            }
        } catch (error) {
            this.showToast('网络错误', 'error');
            console.error('Delete task error:', error);
        }
    }
    
    filterTasks(filter) {
        const tasks = document.querySelectorAll('.task-card');
        
        tasks.forEach(task => {
            switch (filter) {
                case 'all':
                    task.style.display = 'block';
                    break;
                case 'pending':
                    task.style.display = task.classList.contains('completed') ? 'none' : 'block';
                    break;
                case 'completed':
                    task.style.display = task.classList.contains('completed') ? 'block' : 'none';
                    break;
            }
        });
    }
    
    async loadStats() {
        if (!this.token) return;
        
        try {
            // 获取统计信息
            const statsResponse = await fetch(`${this.baseUrl}/tasks/stats/daily`, {
                headers: {
                    'Authorization': `Bearer ${this.token}`
                }
            });
            
            if (statsResponse.ok) {
                const stats = await statsResponse.json();
                this.updateStats(stats);
            }
            
            // 获取所有任务用于图表
            const tasksResponse = await fetch(`${this.baseUrl}/tasks`, {
                headers: {
                    'Authorization': `Bearer ${this.token}`
                }
            });
            
            if (tasksResponse.ok) {
                const tasks = await tasksResponse.json();
                this.updateCharts(tasks);
            }
        } catch (error) {
            console.error('Load stats error:', error);
        }
    }
    
    updateStats(stats) {
        document.getElementById('current-streak').textContent = stats.currentStreak || 0;
        document.getElementById('longest-streak').textContent = stats.longestStreak || 0;
        document.getElementById('streak-days').textContent = stats.currentStreak || 0;
        
        // 更新最近打卡记录
        const checkinsContainer = document.getElementById('recent-checkins');
        if (stats.checkIns && stats.checkIns.length > 0) {
            let html = '';
            stats.checkIns.slice(0, 5).forEach(checkin => {
                const time = checkin.checkedAt ? new Date(checkin.checkedAt).toLocaleTimeString() : '未知时间';
                html += `
                    <div class="checkin-item">
                        <div>${checkin.title || '未知任务'}</div>
                        <div style="font-size: 12px; color: #666;">${time}</div>
                    </div>
                `;
            });
            checkinsContainer.innerHTML = html;
        } else {
            checkinsContainer.innerHTML = '<div style="text-align: center; color: #666; padding: 20px;">暂无打卡记录</div>';
        }
    }
    
    initCharts() {
        // 初始化分类图表
        const categoryCtx = document.getElementById('categoryChart').getContext('2d');
        this.categoryChart = new Chart(categoryCtx, {
            type: 'doughnut',
            data: {
                labels: ['暂无数据'],
                datasets: [{
                    data: [1],
                    backgroundColor: ['#e0e0e0']
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });
        
        // 初始化优先级图表
        const priorityCtx = document.getElementById('priorityChart').getContext('2d');
        this.priorityChart = new Chart(priorityCtx, {
            type: 'bar',
            data: {
                labels: ['★', '★★', '★★★', '★★★★', '★★★★★'],
                datasets: [{
                    label: '任务数量',
                    data: [0, 0, 0, 0, 0],
                    backgroundColor: '#4a6cf7'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            stepSize: 1
                        }
                    }
                }
            }
        });
    }
    
    updateCharts(tasks) {
        // 更新分类图表
        const categories = {};
        tasks.forEach(task => {
            const category = task.category || '未分类';
            categories[category] = (categories[category] || 0) + 1;
        });
        
        const categoryLabels = Object.keys(categories);
        const categoryData = Object.values(categories);
        const categoryColors = this.generateColors(categoryLabels.length);
        
        this.categoryChart.data.labels = categoryLabels;
        this.categoryChart.data.datasets[0].data = categoryData;
        this.categoryChart.data.datasets[0].backgroundColor = categoryColors;
        this.categoryChart.update();
        
        // 更新优先级图表
        const priorities = [0, 0, 0, 0, 0];
        tasks.forEach(task => {
            const priority = (task.priority || 1) - 1;
            if (priority >= 0 && priority < 5) {
                priorities[priority]++;
            }
        });
        
        this.priorityChart.data.datasets[0].data = priorities;
        this.priorityChart.update();
    }
    
    generateColors(count) {
        const colors = [
            '#4a6cf7', '#FF6B6B', '#FFD93D', '#6BCF7F', '#845EC2',
            '#FF8066', '#4ECDC4', '#FF9A76', '#45B7D1', '#96CEB4'
        ];
        return colors.slice(0, count);
    }
    
    showToast(message, type = 'success') {
        const toast = document.getElementById('toast');
        toast.textContent = message;
        toast.className = 'toast';
        
        toast.classList.add(type);
        toast.classList.add('show');
        
        setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    }
}

// 启动应用
document.addEventListener('DOMContentLoaded', () => {
    // 添加CORS错误处理
    window.addEventListener('error', function(e) {
        if (e.message.includes('CORS') || e.message.includes('NetworkError')) {
            console.error('CORS或网络错误:', e.message);
            alert('无法连接到后端服务器，请确保后端正在运行在 http://localhost:5000');
        }
    });
    
    window.todoApp = new TodoApp();
});