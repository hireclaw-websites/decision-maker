// DecisionMaker - Main JavaScript

// State
let decisionHistory = JSON.parse(localStorage.getItem('decisionHistory')) || [];
let wheelRotation = 0;
let isSpinning = false;

// 8-Ball Responses
const eightBallResponses = [
    "It is certain",
    "It is decidedly so",
    "Without a doubt",
    "Yes definitely",
    "You may rely on it",
    "As I see it, yes",
    "Most likely",
    "Outlook good",
    "Yes",
    "Signs point to yes",
    "Reply hazy, try again",
    "Ask again later",
    "Better not tell you now",
    "Cannot predict now",
    "Concentrate and ask again",
    "Don't count on it",
    "My reply is no",
    "My sources say no",
    "Outlook not so good",
    "Very doubtful"
];

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    initTabs();
    loadHistory();
    initWheel();
});

// Tab Navigation
function initTabs() {
    const tabs = document.querySelectorAll('.tab-btn');
    const sections = document.querySelectorAll('.method-section');

    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const method = tab.dataset.method;

            // Update active tab
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');

            // Update active section
            sections.forEach(s => s.classList.remove('active'));
            document.getElementById(`${method}-section`).classList.add('active');
        });
    });
}

// ==================== COIN FLIP ====================
function flipCoin() {
    const option1 = document.getElementById('coin-option-1').value.trim() || 'Heads';
    const option2 = document.getElementById('coin-option-2').value.trim() || 'Tails';
    const resultDiv = document.getElementById('coin-result');

    // Create coin element
    resultDiv.innerHTML = `
        <div class="coin" id="coin">
            <div class="coin-face coin-heads">${option1}</div>
            <div class="coin-face coin-tails">${option2}</div>
        </div>
    `;
    resultDiv.classList.remove('has-result', 'winner');

    const coin = document.getElementById('coin');
    const isHeads = Math.random() < 0.5;
    const winner = isHeads ? option1 : option2;

    // Animate
    coin.classList.add('flipping');

    setTimeout(() => {
        coin.style.transform = isHeads ? 'rotateY(1800deg)' : 'rotateY(1980deg)';
        resultDiv.classList.add('has-result', 'winner');
        resultDiv.innerHTML += `
            <div class="result-title">Winner</div>
            <div class="result-value">${winner}</div>
        `;

        addToHistory('Coin Flip', `${option1} vs ${option2}`, winner);
    }, 1000);
}

// ==================== RANDOM PICKER ====================
function addOption() {
    const container = document.getElementById('random-options');
    const count = container.children.length + 1;

    const div = document.createElement('div');
    div.className = 'option-item';
    div.innerHTML = `
        <input type="text" placeholder="Option ${count}" class="option-input">
        <button class="remove-btn" onclick="removeOption(this)">×</button>
    `;
    container.appendChild(div);
}

function removeOption(btn) {
    const container = document.getElementById('random-options');
    if (container.children.length > 2) {
        btn.parentElement.remove();
    } else {
        showToast('Need at least 2 options!');
    }
}

function pickRandom() {
    const inputs = document.querySelectorAll('#random-options .option-input');
    const options = Array.from(inputs)
        .map(i => i.value.trim())
        .filter(v => v);

    if (options.length < 2) {
        showToast('Please enter at least 2 options!');
        return;
    }

    const resultDiv = document.getElementById('random-result');
    resultDiv.classList.remove('has-result', 'winner');

    // Shuffle animation
    let iterations = 0;
    const maxIterations = 15;
    const interval = setInterval(() => {
        const randomOption = options[Math.floor(Math.random() * options.length)];
        resultDiv.innerHTML = `
            <div class="result-value" style="opacity: 0.5;">${randomOption}</div>
        `;
        iterations++;

        if (iterations >= maxIterations) {
            clearInterval(interval);
            const winner = options[Math.floor(Math.random() * options.length)];
            resultDiv.classList.add('has-result', 'winner');
            resultDiv.innerHTML = `
                <div class="result-title">Selected</div>
                <div class="result-value">${winner}</div>
            `;
            addToHistory('Random Picker', options.join(', '), winner);
        }
    }, 100);
}

// ==================== WHEEL SPINNER ====================
function initWheel() {
    drawWheel();
}

function getWheelOptions() {
    const inputs = document.querySelectorAll('#wheel-options-list .wheel-option-input');
    return Array.from(inputs)
        .map(i => i.value.trim())
        .filter(v => v);
}

function drawWheel() {
    const canvas = document.getElementById('wheel-canvas');
    const ctx = canvas.getContext('2d');
    const options = getWheelOptions();

    if (options.length === 0) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#251a35';
        ctx.beginPath();
        ctx.arc(200, 200, 180, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#a78bfa';
        ctx.font = '16px Inter';
        ctx.textAlign = 'center';
        ctx.fillText('Add options to spin!', 200, 205);
        return;
    }

    const colors = [
        '#7c3aed', '#ec4899', '#8b5cf6', '#f472b6',
        '#a78bfa', '#fb7185', '#c084fc', '#fda4af'
    ];

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.translate(200, 200);
    ctx.rotate(wheelRotation * Math.PI / 180);

    const sliceAngle = (Math.PI * 2) / options.length;

    options.forEach((option, i) => {
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, 180, i * sliceAngle, (i + 1) * sliceAngle);
        ctx.closePath();
        ctx.fillStyle = colors[i % colors.length];
        ctx.fill();
        ctx.stroke();

        // Text
        ctx.save();
        ctx.rotate(i * sliceAngle + sliceAngle / 2);
        ctx.textAlign = 'right';
        ctx.fillStyle = 'white';
        ctx.font = 'bold 14px Inter';
        ctx.fillText(option.substring(0, 15), 160, 5);
        ctx.restore();
    });

    ctx.restore();

    // Center circle
    ctx.beginPath();
    ctx.arc(200, 200, 30, 0, Math.PI * 2);
    ctx.fillStyle = '#1a1225';
    ctx.fill();
    ctx.strokeStyle = '#7c3aed';
    ctx.lineWidth = 3;
    ctx.stroke();
}

function addWheelOption() {
    const container = document.getElementById('wheel-options-list');
    const count = container.children.length + 1;

    const div = document.createElement('div');
    div.className = 'option-item';
    div.innerHTML = `
        <input type="text" placeholder="Option ${count}" class="wheel-option-input">
        <button class="remove-btn" onclick="removeWheelOption(this)">×</button>
    `;
    container.appendChild(div);

    // Update wheel on input change
    div.querySelector('input').addEventListener('input', drawWheel);
}

function removeWheelOption(btn) {
    const container = document.getElementById('wheel-options-list');
    if (container.children.length > 2) {
        btn.parentElement.remove();
        drawWheel();
    } else {
        showToast('Need at least 2 options!');
    }
}

function spinWheel() {
    if (isSpinning) return;

    const options = getWheelOptions();
    if (options.length < 2) {
        showToast('Please enter at least 2 options!');
        return;
    }

    isSpinning = true;
    const btn = document.getElementById('spin-btn');
    btn.disabled = true;

    const resultDiv = document.getElementById('wheel-result');
    resultDiv.classList.remove('has-result', 'winner');
    resultDiv.innerHTML = '';

    // Calculate spin
    const spinDegrees = 1800 + Math.random() * 1800;
    const finalRotation = wheelRotation + spinDegrees;
    const duration = 4000;
    const startTime = performance.now();

    function animate(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const easeOut = 1 - Math.pow(1 - progress, 3);

        wheelRotation = wheelRotation + (spinDegrees * easeOut - (wheelRotation - (finalRotation - spinDegrees)));
        drawWheel();

        if (progress < 1) {
            requestAnimationFrame(animate);
        } else {
            // Calculate winner
            const sliceAngle = 360 / options.length;
            const normalizedRotation = ((360 - (wheelRotation % 360)) + 90) % 360;
            const winnerIndex = Math.floor(normalizedRotation / sliceAngle) % options.length;
            const winner = options[winnerIndex];

            isSpinning = false;
            btn.disabled = false;

            resultDiv.classList.add('has-result', 'winner');
            resultDiv.innerHTML = `
                <div class="result-title">The Wheel Chooses</div>
                <div class="result-value">${winner}</div>
            `;
            addToHistory('Wheel Spinner', options.join(', '), winner);
        }
    }

    requestAnimationFrame(animate);
}

// Update wheel when inputs change
document.addEventListener('input', (e) => {
    if (e.target.classList.contains('wheel-option-input')) {
        drawWheel();
    }
});

// ==================== PROS & CONS ====================
function addPro() {
    const container = document.getElementById('pros-list');

    const div = document.createElement('div');
    div.className = 'procon-item';
    div.innerHTML = `
        <input type="text" placeholder="Add a pro..." class="procon-input">
        <select class="weight-select">
            <option value="1">Low</option>
            <option value="2" selected>Medium</option>
            <option value="3">High</option>
        </select>
        <button class="remove-btn" onclick="removeProCon(this)">×</button>
    `;
    container.appendChild(div);
}

function addCon() {
    const container = document.getElementById('cons-list');

    const div = document.createElement('div');
    div.className = 'procon-item';
    div.innerHTML = `
        <input type="text" placeholder="Add a con..." class="procon-input">
        <select class="weight-select">
            <option value="1">Low</option>
            <option value="2" selected>Medium</option>
            <option value="3">High</option>
        </select>
        <button class="remove-btn" onclick="removeProCon(this)">×</button>
    `;
    container.appendChild(div);
}

function removeProCon(btn) {
    btn.parentElement.remove();
}

function calculateProCon() {
    const title = document.getElementById('decision-title').value.trim() || 'Decision';

    const proInputs = document.querySelectorAll('#pros-list .procon-item');
    const conInputs = document.querySelectorAll('#cons-list .procon-item');

    let proScore = 0;
    let conScore = 0;
    let proCount = 0;
    let conCount = 0;

    proInputs.forEach(item => {
        const text = item.querySelector('.procon-input').value.trim();
        const weight = parseInt(item.querySelector('.weight-select').value);
        if (text) {
            proScore += weight;
            proCount++;
        }
    });

    conInputs.forEach(item => {
        const text = item.querySelector('.procon-input').value.trim();
        const weight = parseInt(item.querySelector('.weight-select').value);
        if (text) {
            conScore += weight;
            conCount++;
        }
    });

    if (proCount === 0 && conCount === 0) {
        showToast('Please add at least one pro or con!');
        return;
    }

    const resultDiv = document.getElementById('procon-result');
    resultDiv.classList.remove('has-result', 'winner');

    const total = proScore + conScore;
    const proPercentage = total > 0 ? Math.round((proScore / total) * 100) : 50;
    const conPercentage = 100 - proPercentage;

    let recommendation = '';
    let decision = '';

    if (proScore > conScore) {
        recommendation = '👍 Go for it!';
        decision = 'YES';
    } else if (conScore > proScore) {
        recommendation = '👎 Maybe reconsider...';
        decision = 'NO';
    } else {
        recommendation = '🤔 It\'s a tie!';
        decision = 'MAYBE';
    }

    resultDiv.classList.add('has-result');
    resultDiv.innerHTML = `
        <div class="result-title">${title}</div>
        <div class="result-value">${recommendation}</div>
        <div class="result-score">
            👍 Pros: ${proScore} (${proPercentage}%) | 👎 Cons: ${conScore} (${conPercentage}%)
        </div>
    `;

    addToHistory('Pros & Cons', title, decision);
}

// ==================== MAGIC 8-BALL ====================
function shakeEightBall() {
    const question = document.getElementById('eightball-question').value.trim();
    const ball = document.getElementById('eightball');
    const answerDiv = document.getElementById('eightball-answer');
    const resultDiv = document.getElementById('eightball-result');

    if (!question) {
        showToast('Ask a question first!');
        return;
    }

    ball.classList.add('shaking');
    answerDiv.classList.remove('revealed');
    answerDiv.textContent = '8';
    resultDiv.classList.remove('has-result');
    resultDiv.innerHTML = '';

    setTimeout(() => {
        ball.classList.remove('shaking');
        const response = eightBallResponses[Math.floor(Math.random() * eightBallResponses.length)];

        answerDiv.classList.add('revealed');
        answerDiv.textContent = response;

        resultDiv.classList.add('has-result');
        resultDiv.innerHTML = `
            <div class="result-title">Answer to: "${question}"</div>
            <div class="result-value">${response}</div>
        `;

        addToHistory('Magic 8-Ball', question, response);
    }, 1500);
}

// ==================== HISTORY ====================
function addToHistory(method, question, answer) {
    const item = {
        method,
        question: question.length > 50 ? question.substring(0, 50) + '...' : question,
        answer: answer.length > 30 ? answer.substring(0, 30) + '...' : answer,
        time: new Date().toLocaleString()
    };

    decisionHistory.unshift(item);
    if (decisionHistory.length > 20) {
        decisionHistory = decisionHistory.slice(0, 20);
    }

    localStorage.setItem('decisionHistory', JSON.stringify(decisionHistory));
    loadHistory();
}

function loadHistory() {
    const container = document.getElementById('history-list');

    if (decisionHistory.length === 0) {
        container.innerHTML = '<p class="empty-history">No decisions yet. Make your first one!</p>';
        return;
    }

    container.innerHTML = decisionHistory.map(item => `
        <div class="history-item">
            <div class="method">${item.method}</div>
            <div class="decision">${item.question} → <strong>${item.answer}</strong></div>
            <div class="time">${item.time}</div>
        </div>
    `).join('');
}

function clearHistory() {
    decisionHistory = [];
    localStorage.removeItem('decisionHistory');
    loadHistory();
}

// ==================== UTILITIES ====================
function showToast(message) {
    const existing = document.querySelector('.toast');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    toast.style.cssText = `
        position: fixed;
        bottom: 20px;
        left: 50%;
        transform: translateX(-50%);
        background: var(--danger);
        color: white;
        padding: 12px 24px;
        border-radius: 8px;
        z-index: 1000;
        animation: fadeInUp 0.3s ease;
    `;

    document.body.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transition = 'opacity 0.3s';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// Initial wheel draw
drawWheel();
