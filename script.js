// 전역 변수
let todos = JSON.parse(localStorage.getItem('todos')) || [];
let currentDate = new Date();
let currentView = 'list';

// 초기화
document.addEventListener('DOMContentLoaded', function() {
    // 날짜 입력 필드에 오늘 날짜 설정
    document.getElementById('todoDate').value = formatDateForInput(new Date());
    
    // 뷰 토글 버튼 이벤트 리스너
    document.querySelectorAll('.toggle-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const view = this.getAttribute('data-view');
            switchView(view);
        });
    });
    
    // Enter 키로 투두 추가
    document.getElementById('todoInput').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            addTodo();
        }
    });
    
    // 초기 렌더링
    renderTodos();
    renderCalendar();
    updateStats();
});

// 뷰 전환 함수
function switchView(view) {
    currentView = view;
    
    // 버튼 상태 업데이트
    document.querySelectorAll('.toggle-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.getAttribute('data-view') === view) {
            btn.classList.add('active');
        }
    });
    
    // 뷰 섹션 전환
    document.getElementById('listView').classList.toggle('hidden', view !== 'list');
    document.getElementById('calendarView').classList.toggle('hidden', view !== 'calendar');
    
    if (view === 'calendar') {
        renderCalendar();
    }
}

// 투두 저장 함수
function saveTodos() {
    localStorage.setItem('todos', JSON.stringify(todos));
    updateStats();
}

// 통계 업데이트 함수
function updateStats() {
    const total = todos.length;
    const completed = todos.filter(todo => todo.completed).length;
    const remaining = total - completed;
    
    document.getElementById('totalCount').textContent = total;
    document.getElementById('completedCount').textContent = completed;
    document.getElementById('remainingCount').textContent = remaining;
}

// 투두 추가 함수
function addTodo() {
    const input = document.getElementById('todoInput');
    const dateInput = document.getElementById('todoDate');
    const text = input.value.trim();
    const date = dateInput.value;
    
    if (text === '') {
        alert('할 일을 입력해주세요!');
        return;
    }
    
    if (date === '') {
        alert('날짜를 선택해주세요!');
        return;
    }
    
    const todo = {
        id: Date.now(),
        text: text,
        completed: false,
        date: date,
        createdAt: new Date().toISOString()
    };
    
    todos.push(todo);
    saveTodos();
    renderTodos();
    renderCalendar();
    
    // 입력 필드 초기화
    input.value = '';
    input.focus();
}

// 투두 토글 함수
function toggleTodo(id) {
    const todo = todos.find(t => t.id === id);
    if (todo) {
        todo.completed = !todo.completed;
        saveTodos();
        renderTodos();
        renderCalendar();
    }
}

// 투두 삭제 함수
function deleteTodo(id) {
    if (confirm('정말 삭제하시겠습니까?')) {
        todos = todos.filter(t => t.id !== id);
        saveTodos();
        renderTodos();
        renderCalendar();
    }
}

// 투두 수정 함수
function editTodo(id) {
    const todo = todos.find(t => t.id === id);
    if (!todo) return;
    
    const newText = prompt('할 일을 수정하세요:', todo.text);
    if (newText !== null && newText.trim() !== '') {
        todo.text = newText.trim();
        saveTodos();
        renderTodos();
        renderCalendar();
    }
}

// 투두 리스트 렌더링 함수
function renderTodos() {
    const todoList = document.getElementById('todoList');
    
    if (todos.length === 0) {
        todoList.innerHTML = `
            <div class="empty-state">
                <div class="emoji">📝</div>
                <h3>할 일이 없습니다</h3>
                <p>새로운 할 일을 추가해보세요!</p>
            </div>
        `;
        return;
    }
    
    // 날짜별로 정렬
    const sortedTodos = [...todos].sort((a, b) => {
        if (a.date !== b.date) {
            return a.date.localeCompare(b.date);
        }
        return a.completed - b.completed;
    });
    
    todoList.innerHTML = sortedTodos.map(todo => `
        <li class="todo-item ${todo.completed ? 'completed' : ''}">
            <input type="checkbox" 
                   class="todo-checkbox" 
                   ${todo.completed ? 'checked' : ''} 
                   onchange="toggleTodo(${todo.id})">
            <span class="todo-text">${todo.text}</span>
            <span class="todo-date">${formatDate(todo.date)}</span>
            <button class="edit-btn" onclick="editTodo(${todo.id})" style="background: #17a2b8; color: white; border: none; padding: 8px 12px; border-radius: 10px; cursor: pointer; font-size: 14px; margin-right: 5px;">수정</button>
            <button class="delete-btn" onclick="deleteTodo(${todo.id})">삭제</button>
        </li>
    `).join('');
}

// 달력 렌더링 함수
function renderCalendar() {
    const calendarDays = document.getElementById('calendarDays');
    const currentMonthElement = document.getElementById('currentMonth');
    
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    
    // 현재 월 표시
    currentMonthElement.textContent = `${year}년 ${month + 1}월`;
    
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDate = new Date(firstDay);
    startDate.setDate(startDate.getDate() - firstDay.getDay());
    
    let calendarHTML = '';
    const today = new Date();
    
    for (let i = 0; i < 42; i++) {
        const currentDate = new Date(startDate);
        currentDate.setDate(startDate.getDate() + i);
        
        const isOtherMonth = currentDate.getMonth() !== month;
        const isToday = currentDate.toDateString() === today.toDateString();
        const dateString = formatDateForInput(currentDate);
        
        // 해당 날짜의 투두들 가져오기
        const dayTodos = todos.filter(todo => todo.date === dateString);
        const hasTodos = dayTodos.length > 0;
        
        let todoPreview = '';
        if (hasTodos) {
            todoPreview = dayTodos.slice(0, 3).map(todo => 
                `${todo.completed ? '✓' : '○'} ${todo.text}`
            ).join('<br>');
            if (dayTodos.length > 3) {
                todoPreview += `<br>+${dayTodos.length - 3}개 더...`;
            }
        }
        
        const classes = [
            'calendar-day',
            isOtherMonth ? 'other-month' : '',
            isToday ? 'today' : '',
            hasTodos ? 'has-todos' : ''
        ].filter(Boolean).join(' ');
        
        calendarHTML += `
            <div class="${classes}" onclick="showDayTodos('${dateString}')">
                <div class="date-number">${currentDate.getDate()}</div>
                <div class="todo-preview">${todoPreview}</div>
            </div>
        `;
    }
    
    calendarDays.innerHTML = calendarHTML;
}

// 특정 날짜의 투두 보기 함수
function showDayTodos(dateString) {
    const dayTodos = todos.filter(todo => todo.date === dateString);
    const formattedDate = formatDate(dateString);
    
    if (dayTodos.length === 0) {
        alert(`${formattedDate}에는 할 일이 없습니다.`);
        return;
    }
    
    let message = `${formattedDate}의 할 일:\n\n`;
    dayTodos.forEach((todo, index) => {
        const status = todo.completed ? '✓ 완료' : '○ 미완료';
        message += `${index + 1}. ${todo.text} (${status})\n`;
    });
    
    alert(message);
}

// 이전 월 함수
function previousMonth() {
    currentDate.setMonth(currentDate.getMonth() - 1);
    renderCalendar();
}

// 다음 월 함수
function nextMonth() {
    currentDate.setMonth(currentDate.getMonth() + 1);
    renderCalendar();
}

// 날짜 포맷팅 함수들
function formatDate(dateString) {
    const date = new Date(dateString);
    return `${date.getFullYear()}년 ${date.getMonth() + 1}월 ${date.getDate()}일`;
}

function formatDateForInput(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
} 