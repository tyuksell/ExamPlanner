let exams = JSON.parse(localStorage.getItem('exams')) || [];
let currentExamId = null;

const modal = document.getElementById('exam-modal');
const topicModal = document.getElementById('topic-modal');
const openModalBtn = document.getElementById('open-modal-btn');
const closeModalBtn = document.getElementById('close-modal-btn');
const closeTopicModalBtn = document.getElementById('close-topic-modal');
const examGrid = document.getElementById('exam-grid');

if (openModalBtn) openModalBtn.onclick = () => modal.style.display = 'flex';
if (closeModalBtn) closeModalBtn.onclick = () => modal.style.display = 'none';
if (closeTopicModalBtn) closeTopicModalBtn.onclick = () => topicModal.style.display = 'none';

window.onclick = (e) => {
    if (e.target == modal) modal.style.display = 'none';
    if (e.target == topicModal) topicModal.style.display = 'none';
}

function calculateProgress(exam) {
    if (!exam.topics || exam.topics.length === 0) return 0;
    const completedCount = exam.topics.filter(t => t.completed).length;
    return Math.round((completedCount / exam.topics.length) * 100);
}

function addExam() {
    const nameInput = document.getElementById('exam-name');
    const dateInput = document.getElementById('exam-date');
    const priorityInput = document.getElementById('exam-priority');

    if (!nameInput.value || !dateInput.value) {
        alert("Please fill in all fields!");
        return;
    }

    const newExam = {
        id: Date.now(),
        name: nameInput.value,
        date: new Date(dateInput.value).getTime(),
        priority: priorityInput.value,
        topics: []
    };

    exams.push(newExam);
    saveData();
    modal.style.display = 'none';
    resetForm();
}

function openTopicModal(examId) {
    currentExamId = examId;
    const exam = exams.find(e => e.id === examId);
    if (!exam) return;

    document.getElementById('target-exam-name').innerText = exam.name;
    renderTopics();
    topicModal.style.display = 'flex';
}

function addTopic() {
    const input = document.getElementById('new-topic-name');
    if (!input || !input.value.trim()) return;

    const exam = exams.find(e => e.id === currentExamId);
    if (exam) {
        exam.topics.push({
            id: Date.now(),
            name: input.value.trim(),
            completed: false
        });
        input.value = '';
        saveData();
        renderTopics();
    }
}

function toggleTopic(topicId) {
    const exam = exams.find(e => e.id === currentExamId);
    if (exam) {
        const topic = exam.topics.find(t => t.id === topicId);
        if (topic) {
            topic.completed = !topic.completed;
            saveData();
            renderTopics();
        }
    }
}

function deleteTopic(topicId) {
    const exam = exams.find(e => e.id === currentExamId);
    if (exam) {
        exam.topics = exam.topics.filter(t => t.id !== topicId);
        saveData();
        renderTopics();
    }
}

function renderTopics() {
    const list = document.getElementById('topic-list');
    const exam = exams.find(e => e.id === currentExamId);
    if (!exam || !list) return;

    list.innerHTML = exam.topics.map(topic => `
        <li style="display:flex; justify-content:space-between; align-items:center; background:rgba(255,255,255,0.05); padding:10px; border-radius:10px; margin-bottom:8px;">
            <div style="display:flex; align-items:center; gap:10px;">
                <input type="checkbox" class="topic-checkbox" 
                       ${topic.completed ? 'checked' : ''} 
                       onchange="toggleTopic(${topic.id})">
                <span style="${topic.completed ? 'text-decoration:line-through; opacity:0.6;' : ''}">${topic.name}</span>
            </div>
            <i class="fas fa-times" onclick="deleteTopic(${topic.id})" style="cursor:pointer; color:var(--danger); font-size: 0.9rem;"></i>
        </li>
    `).join('');
}

function deleteExam(id) {
    exams = exams.filter(e => e.id !== id);
    saveData();
}

function saveData() {
    localStorage.setItem('exams', JSON.stringify(exams));
    renderExams();
}

function renderExams() {
    if (!examGrid) return;
    examGrid.innerHTML = '';
    const sorted = [...exams].sort((a, b) => a.date - b.date);

    sorted.forEach(exam => {
        const progress = calculateProgress(exam);
        const card = document.createElement('div');
        card.className = 'glass-card exam-card';
        
        const dateStr = new Date(exam.date).toLocaleString('en-US', { 
            day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' 
        });

        card.innerHTML = `
            <div style="display:flex; justify-content:space-between; align-items:start">
                <h3><span class="priority-tag ${exam.priority}"></span>${exam.name}</h3>
                <button onclick="deleteExam(${exam.id})" class="btn-danger"><i class="fas fa-trash"></i></button>
            </div>
            <p style="color:var(--text-dim); font-size:0.9rem; margin-top:5px;">${dateStr}</p>
            
            <div class="progress-wrapper">
                <div class="progress-info">
                    <span>Preparation</span>
                    <span>${progress}%</span>
                </div>
                <div class="progress-container">
                    <div class="progress-bar" style="width: ${progress}%"></div>
                </div>
            </div>

            <div style="display:flex; justify-content:center; margin-top: 15px;">
                <button onclick="openTopicModal(${exam.id})" class="btn-sm-topic" style="width: 100%;">
                    <i class="fas fa-list-check"></i> Manage Topics
                </button>
            </div>
        `;
        examGrid.appendChild(card);
    });
    updateHero();
}

function updateHero() {
    const heroTitle = document.getElementById('hero-title');
    if (exams.length === 0) {
        if (heroTitle) heroTitle.innerText = "No Exams Scheduled";
        return;
    }

    const sorted = [...exams].sort((a, b) => a.date - b.date);
    const next = sorted[0];
    const now = new Date().getTime();
    const diff = next.date - now;

    if (heroTitle) heroTitle.innerText = next.name;

    if (diff > 0) {
        document.getElementById('hero-days').innerText = String(Math.floor(diff / (1000 * 60 * 60 * 24))).padStart(2, '0');
        document.getElementById('hero-hours').innerText = String(Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))).padStart(2, '0');
        document.getElementById('hero-mins').innerText = String(Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))).padStart(2, '0');
        document.getElementById('hero-secs').innerText = String(Math.floor((diff % (1000 * 60)) / 1000)).padStart(2, '0');
    } else {
        document.getElementById('hero-days').innerText = "00";
        document.getElementById('hero-hours').innerText = "00";
        document.getElementById('hero-mins').innerText = "00";
        document.getElementById('hero-secs').innerText = "00";
    }
}

function resetForm() {
    document.getElementById('exam-name').value = '';
    document.getElementById('exam-date').value = '';
}

setInterval(updateHero, 1000);
renderExams();