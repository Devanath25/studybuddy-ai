document.addEventListener('DOMContentLoaded', () => {
    // Navigation Logic
    const navItems = document.querySelectorAll('.nav-links li');
    const sections = document.querySelectorAll('.content-area section');

    navItems.forEach(item => {
        item.addEventListener('click', () => {
            // Remove active classes
            navItems.forEach(nav => nav.classList.remove('active'));
            sections.forEach(sec => sec.classList.remove('active-section'));

            // Add active class to clicked item and corresponding section
            item.classList.add('active');
            const targetId = item.getAttribute('data-target');
            document.getElementById(targetId).classList.add('active-section');
        });
    });

    // Chat Logic
    const chatInput = document.getElementById('chat-input');
    const chatSendBtn = document.getElementById('chat-send');
    const chatBox = document.getElementById('chat-box');

    async function sendChatMessage() {
        const text = chatInput.value.trim();
        if (!text) return;

        // Add user message
        addMessage(text, 'user');
        chatInput.value = '';

        // Typing indicator
        const typingId = 'typing-' + Date.now();
        addMessage('...', 'bot', typingId);

        try {
            const res = await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: text })
            });
            const data = await res.json();
            
            // Remove typing indicator
            const typeEle = document.getElementById(typingId);
            if(typeEle) typeEle.remove();
            
            if (data.reply) {
                addMessage(data.reply, 'bot');
            } else {
                addMessage('Sorry, an error occurred: ' + (data.error || ''), 'bot');
            }
        } catch (error) {
            const typeEle = document.getElementById(typingId);
            if(typeEle) typeEle.remove();
            addMessage('Failed to connect to server.', 'bot');
        }
    }

    chatSendBtn.addEventListener('click', sendChatMessage);
    chatInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') sendChatMessage();
    });

    function addMessage(text, sender, id = null) {
        const msgDiv = document.createElement('div');
        msgDiv.className = `message ${sender}`;
        if (id) msgDiv.id = id;
        
        const p = document.createElement('p');
        // Simple line break support for responses
        p.innerHTML = text.replace(/\n/g, '<br>');
        msgDiv.appendChild(p);
        
        chatBox.appendChild(msgDiv);
        chatBox.scrollTop = chatBox.scrollHeight;
    }

    // Quiz Generator Logic
    const generateQuizBtn = document.getElementById('generate-quiz-btn');
    const quizTopicInput = document.getElementById('quiz-topic');
    const quizContainer = document.getElementById('quiz-container');
    const quizForm = document.getElementById('quiz-form');
    let currentQuizData = [];

    generateQuizBtn.addEventListener('click', async () => {
        const topic = quizTopicInput.value.trim();
        if (!topic) return alert('Please enter a topic');

        generateQuizBtn.textContent = 'Generating...';
        generateQuizBtn.disabled = true;

        try {
            const res = await fetch('/api/quiz', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ topic })
            });
            const data = await res.json();
            
            if (data.quiz) {
                currentQuizData = data.quiz;
                displayQuiz(data.quiz);
            } else {
                alert('Failed to generate quiz: ' + (data.error || 'Unknown error'));
            }
        } catch (error) {
            alert('Failed to connect to server.');
        } finally {
            generateQuizBtn.textContent = 'Generate Quiz';
            generateQuizBtn.disabled = false;
        }
    });

    function displayQuiz(quizArray) {
        quizForm.innerHTML = '';
        quizArray.forEach((q, index) => {
            const qDiv = document.createElement('div');
            qDiv.className = 'quiz-question';
            
            let optionsHtml = '';
            q.options.forEach((opt, optIndex) => {
                optionsHtml += `
                    <label class="quiz-option">
                        <input type="radio" name="q${index}" value="${optIndex}">
                        ${opt}
                    </label>
                `;
            });

            qDiv.innerHTML = `
                <h3>${index + 1}. ${q.question}</h3>
                <div class="quiz-options">
                    ${optionsHtml}
                </div>
            `;
            quizForm.appendChild(qDiv);
        });
        quizContainer.style.display = 'block';
        document.getElementById('quiz-result').innerHTML = '';
    }

    document.getElementById('submit-quiz').addEventListener('click', async () => {
        let score = 0;
        let allAnswered = true;

        currentQuizData.forEach((q, index) => {
            const selected = document.querySelector(`input[name="q${index}"]:checked`);
            if (!selected) {
                allAnswered = false;
            } else if (parseInt(selected.value) === q.answer) {
                score++;
            }
        });

        if (!allAnswered) {
            return alert('Please answer all questions before submitting.');
        }

        const total = currentQuizData.length;
        const resultDiv = document.getElementById('quiz-result');
        const percentage = Math.round((score / total) * 100);
        
        resultDiv.innerHTML = `<div class="result-box" style="display:block; background: ${percentage >= 60 ? '#e6ffe6' : '#ffe6e6'}; border-left-color: ${percentage >= 60 ? '#4CAF50' : '#f44336'}; margin-top: 20px;">
            <h3>You scored ${score} out of ${total} (${percentage}%)</h3>
        </div>`;

        // Update progress history stub
        updateProgress(quizTopicInput.value, score, total);
    });

    // Schedule Logic
    document.getElementById('create-schedule-btn').addEventListener('click', async () => {
        const date = document.getElementById('exam-date').value;
        const topics = document.getElementById('weak-topics').value;
        if (!date || !topics) return alert('Please fill in both fields.');

        const btn = document.getElementById('create-schedule-btn');
        btn.textContent = 'Creating...';
        btn.disabled = true;

        try {
            const res = await fetch('/api/schedule', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ date, topics })
            });
            const data = await res.json();
            const resBox = document.getElementById('schedule-result');
            resBox.innerHTML = `<strong>Success!</strong> ${data.message}`;
            resBox.style.display = 'block';
        } catch (error) {
            alert('Failed to connect to server.');
        } finally {
            btn.textContent = 'Create Schedule';
            btn.disabled = false;
        }
    });

    // Resource Logic
    const findResourcesBtn = document.getElementById('find-resources-btn');
    const resourceTopicInput = document.getElementById('resource-topic');
    const resourcesContainer = document.getElementById('resources-container');

    findResourcesBtn.addEventListener('click', async () => {
        const topic = resourceTopicInput.value.trim();
        if (!topic) return alert('Please enter a topic.');

        findResourcesBtn.textContent = 'Searching...';
        findResourcesBtn.disabled = true;

        try {
            const res = await fetch('/api/resources', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ topic })
            });
            const data = await res.json();
            
            resourcesContainer.innerHTML = '';
            if (data.resources && data.resources.length > 0) {
                data.resources.forEach(r => {
                    resourcesContainer.innerHTML += `
                        <div class="resource-card">
                            <h3>${r.title}</h3>
                            <p>Resource Type: ${r.type}</p>
                            <a href="${r.link}" target="_blank">View Resource</a>
                        </div>
                    `;
                });
            } else {
                resourcesContainer.innerHTML = '<p>No resources found.</p>';
            }
        } catch (error) {
            alert('Failed to connect to server.');
        } finally {
            findResourcesBtn.textContent = 'Find Resources';
            findResourcesBtn.disabled = false;
        }
    });

    // Progress Dashboard (Local update on quiz submit)
    let totalQuizzes = 0;
    let sumPercentages = 0;

    async function updateProgress(topic, score, total) {
        totalQuizzes++;
        const perc = Math.round((score / total) * 100);
        sumPercentages += perc;
        
        document.getElementById('quizzes-count').textContent = totalQuizzes;
        document.getElementById('average-score').textContent = Math.round(sumPercentages / totalQuizzes) + '%';
        
        const list = document.getElementById('activity-list');
        const item = document.createElement('li');
        item.innerHTML = `<span>Quiz: ${topic}</span> <strong>${score}/${total}</strong>`;
        list.prepend(item);

        // Ping backend to save
        try {
            await fetch('/api/progress', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ topic, score })
            });
        } catch (e) { console.error("Sheet sync failed", e); }
    }
});
