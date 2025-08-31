let currentDate = new Date();
let members = [];
let activities = [];

// 檢查登入狀態
function checkAuth() {
    const token = localStorage.getItem('token');
    if (!token) {
        window.location.href = '/login.html';
        return false;
    }
    return token;
}

// API請求帶Token
function apiRequest(url, options = {}) {
    const token = checkAuth();
    if (!token) return Promise.reject('No token');
    
    return fetch(url, {
        ...options,
        headers: {
            ...options.headers,
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
        }
    });
}

// 登出功能
function logout() {
    apiRequest('/api/auth/logout', { method: 'POST' })
        .then(() => {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '/login.html';
        });
}

function showTab(tabName) {
    document.querySelectorAll('.content').forEach(content => {
        content.classList.add('hidden');
    });
    document.querySelectorAll('.tab').forEach(tab => {
        tab.classList.remove('active');
    });
    
    document.getElementById(tabName).classList.remove('hidden');
    event.target.classList.add('active');
    
    if (tabName === 'members') {
        loadMembers();
    } else if (tabName === 'activities') {
        loadActivities();
    } else if (tabName === 'calendar') {
        renderCalendar();
    } else if (tabName === 'email') {
        loadMembersForEmail();
    }
}

async function loadMembers() {
    try {
        const response = await apiRequest('/api/members');
        members = await response.json();
        renderMembers();
    } catch (error) {
        console.error('Error loading members:', error);
    }
}

function renderMembers() {
    const membersList = document.getElementById('membersList');
    membersList.innerHTML = members.map(member => `
        <div class="member-card">
            <h4>${member.name}</h4>
            <p>Email: ${member.email}</p>
            <p>公司: ${member.company || 'N/A'}</p>
            <p>職位: ${member.position || 'N/A'}</p>
            <p>狀態: ${member.status}</p>
            <p>加入日期: ${new Date(member.join_date).toLocaleDateString('zh-TW')}</p>
            ${member.notes ? `<p>備註: ${member.notes}</p>` : ''}
        </div>
    `).join('');
}

async function loadActivities() {
    try {
        const response = await apiRequest('/api/activities');
        activities = await response.json();
        renderActivities();
    } catch (error) {
        console.error('Error loading activities:', error);
    }
}

function renderActivities() {
    const activitiesList = document.getElementById('activitiesList');
    activitiesList.innerHTML = activities.map(activity => `
        <div class="activity-card">
            <h4>${activity.title}</h4>
            <p>${activity.description || ''}</p>
            <p>時間: ${new Date(activity.start_datetime).toLocaleString('zh-TW')}</p>
            ${activity.end_datetime ? `<p>結束: ${new Date(activity.end_datetime).toLocaleString('zh-TW')}</p>` : ''}
            <p>地點: ${activity.location || 'N/A'}</p>
            <p>類型: ${activity.activity_type}</p>
            <p>參與人數: ${activity.participant_count}/${activity.max_participants || '無限制'}</p>
        </div>
    `).join('');
}

function renderCalendar() {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    
    document.getElementById('currentMonth').textContent = 
        `${year}年 ${month + 1}月`;
    
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDate = new Date(firstDay);
    startDate.setDate(startDate.getDate() - firstDay.getDay());
    
    const calendarGrid = document.getElementById('calendarGrid');
    calendarGrid.innerHTML = '';
    
    ['日', '一', '二', '三', '四', '五', '六'].forEach(day => {
        const headerDiv = document.createElement('div');
        headerDiv.className = 'calendar-day calendar-header';
        headerDiv.textContent = day;
        calendarGrid.appendChild(headerDiv);
    });
    
    for (let i = 0; i < 42; i++) {
        const date = new Date(startDate);
        date.setDate(startDate.getDate() + i);
        
        const dayDiv = document.createElement('div');
        dayDiv.className = 'calendar-day';
        dayDiv.innerHTML = `<strong>${date.getDate()}</strong>`;
        
        if (date.getMonth() !== month) {
            dayDiv.style.opacity = '0.3';
        }
        
        const dayActivities = activities.filter(activity => {
            const activityDate = new Date(activity.start_datetime);
            return activityDate.toDateString() === date.toDateString();
        });
        
        dayActivities.forEach(activity => {
            const eventDiv = document.createElement('div');
            eventDiv.className = 'activity-event';
            eventDiv.textContent = activity.title;
            dayDiv.appendChild(eventDiv);
        });
        
        calendarGrid.appendChild(dayDiv);
    }
}

function changeMonth(direction) {
    currentDate.setMonth(currentDate.getMonth() + direction);
    renderCalendar();
}

async function loadMembersForEmail() {
    await loadMembers();
    const checkboxContainer = document.getElementById('memberCheckboxes');
    checkboxContainer.innerHTML = members.map(member => `
        <label style="display: block; margin-bottom: 10px;">
            <input type="checkbox" name="member" value="${member.id}" style="width: auto; margin-right: 10px;">
            ${member.name} (${member.email})
        </label>
    `).join('');
}

document.getElementById('memberForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const memberData = {
        name: document.getElementById('memberName').value,
        email: document.getElementById('memberEmail').value,
        phone: document.getElementById('memberPhone').value,
        company: document.getElementById('memberCompany').value,
        position: document.getElementById('memberPosition').value,
        notes: document.getElementById('memberNotes').value
    };
    
    try {
        const response = await apiRequest('/api/members', {
            method: 'POST',
            body: JSON.stringify(memberData)
        });
        
        const messageDiv = document.getElementById('memberMessage');
        if (response.ok) {
            messageDiv.innerHTML = '<div class="success">會員新增成功！</div>';
            document.getElementById('memberForm').reset();
            loadMembers();
        } else {
            const error = await response.json();
            messageDiv.innerHTML = `<div class="error">錯誤: ${error.error}</div>`;
        }
    } catch (error) {
        document.getElementById('memberMessage').innerHTML = `<div class="error">錯誤: ${error.message}</div>`;
    }
});

document.getElementById('activityForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const activityData = {
        title: document.getElementById('activityTitle').value,
        description: document.getElementById('activityDescription').value,
        start_datetime: document.getElementById('activityStart').value,
        end_datetime: document.getElementById('activityEnd').value,
        location: document.getElementById('activityLocation').value,
        activity_type: document.getElementById('activityType').value,
        max_participants: document.getElementById('activityMaxParticipants').value || null
    };
    
    try {
        const response = await apiRequest('/api/activities', {
            method: 'POST',
            body: JSON.stringify(activityData)
        });
        
        const messageDiv = document.getElementById('activityMessage');
        if (response.ok) {
            messageDiv.innerHTML = '<div class="success">活動新增成功！</div>';
            document.getElementById('activityForm').reset();
            loadActivities();
        } else {
            const error = await response.json();
            messageDiv.innerHTML = `<div class="error">錯誤: ${error.error}</div>`;
        }
    } catch (error) {
        document.getElementById('activityMessage').innerHTML = `<div class="error">錯誤: ${error.message}</div>`;
    }
});

document.getElementById('emailForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const selectedMembers = Array.from(document.querySelectorAll('input[name="member"]:checked'))
        .map(checkbox => parseInt(checkbox.value));
    
    if (selectedMembers.length === 0) {
        document.getElementById('emailMessage').innerHTML = '<div class="error">請選擇至少一位收件人</div>';
        return;
    }
    
    const emailData = {
        member_ids: selectedMembers,
        subject: document.getElementById('emailSubject').value,
        content: document.getElementById('emailContent').value
    };
    
    try {
        const response = await apiRequest('/api/email/send', {
            method: 'POST',
            body: JSON.stringify(emailData)
        });
        
        const result = await response.json();
        const messageDiv = document.getElementById('emailMessage');
        
        if (response.ok) {
            messageDiv.innerHTML = `<div class="success">成功發送 ${result.sent} 封郵件，失敗 ${result.failed} 封</div>`;
            document.getElementById('emailForm').reset();
            document.querySelectorAll('input[name="member"]').forEach(cb => cb.checked = false);
        } else {
            messageDiv.innerHTML = `<div class="error">錯誤: ${result.error}</div>`;
        }
    } catch (error) {
        document.getElementById('emailMessage').innerHTML = `<div class="error">錯誤: ${error.message}</div>`;
    }
});

document.addEventListener('DOMContentLoaded', function() {
    checkAuth();
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    if (user.username) {
        document.getElementById('userWelcome').textContent = `歡迎回來，${user.username}！`;
    }
    loadMembers();
    loadActivities();
});