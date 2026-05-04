// ========== PAGE LOADER ANIMATION ==========
window.addEventListener('load', function () {
    const loader = document.getElementById('loader');

    // Hide loader after page loads
    setTimeout(() => {
        if (loader) {
            loader.classList.add('hide');

            
            setTimeout(() => {
                if (loader && loader.parentNode) {
                    loader.remove();
                }
            }, 500);
        }
    }, 1500);
});


const form = document.getElementById('form');
const text = document.getElementById('text');
const amount = document.getElementById('amount');
const list = document.getElementById('list');
const balance = document.getElementById('balance');
const incomeEl = document.getElementById('income');
const expenseEl = document.getElementById('expense');
const datetimeEl = document.getElementById('datetime');
const monthFilter = document.getElementById('monthFilter');
const searchInput = document.getElementById('search');
const summaryEl = document.getElementById('monthlySummary');
const toggleTheme = document.getElementById('toggleTheme');
const exportBtn = document.getElementById('exportCSV');

let transactions = JSON.parse(localStorage.getItem('transactions')) || [];

// Unique ID
function generateID() {
    return Date.now() + Math.random();
}

// Live time
setInterval(() => {
    datetimeEl.innerText = new Date().toLocaleString();
}, 1000);

// Populate months
function populateMonths() {
    const months = [...new Set(transactions.map(t => t.month))];
    if (months.length === 0) {
        monthFilter.innerHTML = '<option value="all">All Months</option>';
        return;
    }
    monthFilter.innerHTML = '<option value="all">All Months</option>';  //Adds default option → “All Months”
    months.forEach(m => {
        monthFilter.innerHTML += `<option value="${m}">${m}</option>`;
    });
}

// Update UI
function updateUI() {
    list.innerHTML = '';

    let income = 0, expense = 0;
    const selectedMonth = monthFilter.value;
    const search = searchInput.value.toLowerCase();


    //filtering transactions using search and selected month
    const filtered = transactions.filter(t =>
        (selectedMonth === 'all' || t.month === selectedMonth) &&
        t.text.toLowerCase().includes(search)
    );

    filtered.forEach(t => {
        const row = document.createElement('tr');//creates new table row
        row.classList.add(t.amount > 0 ? 'income' : 'expense');

        row.innerHTML = `
      <td>${t.text}</td>
      <td>$${t.amount}</td>
      <td>${t.date}</td>
      <td><button class="deleteBtn"onclick="removeTransaction(${t.id})">X</button></td>`;//class for dlt button

        list.appendChild(row);

        if (t.amount > 0) income += t.amount;
        else expense += t.amount;
    });

    balance.innerText = `$${income + expense}`;
    incomeEl.innerText = `$${income}`;
    expenseEl.innerText = `$${Math.abs(expense)}`;

    summaryEl.innerText = `Transactions: ${filtered.length}`;

    localStorage.setItem('transactions', JSON.stringify(transactions));
}

// Add
function addTransaction(e) {
    e.preventDefault();
    if (!text.value.trim() || amount.value === '' || amount.value === '0') {
        alert('Please enter valid description and amount');
        return;
    }
    const now = new Date();

    transactions.push({
        id: generateID(),
        text: text.value,
        amount: +amount.value,
        date: now.toLocaleString(),
        month: now.toLocaleString('default', { month: 'long', year: 'numeric' })
    });

    form.reset();
    populateMonths();
    updateUI();
}

// Delete
function removeTransaction(id) {
    transactions = transactions.filter(t => t.id !== id);
    populateMonths();
    updateUI();
}

// Dark mode
toggleTheme.addEventListener('click', () => {
    document.body.classList.toggle('dark');
});

// Export CSV
exportBtn.addEventListener('click', () => {
    let csv = 'Description,Amount,Date\n';
    transactions.forEach(t => {
        csv += `${t.text},${t.amount},${t.date}\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv' });//Converts data into downloadable file
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = 'transactions.csv';
    a.click();
});


// ========== AI CHATBOT (No API Key Required) ==========

const toggleChatbot = document.getElementById('toggleChatbot');
const chatbotBody = document.getElementById('chatbotBody');
const chatMessages = document.getElementById('chatMessages');
const chatInput = document.getElementById('chatInput');
const sendBtn = document.getElementById('sendChat');

// Toggle chatbot open/close
let isOpen = true;
if (toggleChatbot) {
    toggleChatbot.addEventListener('click', () => {
        if (isOpen) {
            chatbotBody.style.display = 'none';
            toggleChatbot.textContent = '▼';
        } else {
            chatbotBody.style.display = 'block';
            toggleChatbot.textContent = '▲';
        }
        isOpen = !isOpen;
    });
}

// AI Response Function (No API - Works offline)
function getChatbotResponse(question) {
    const lowerQuestion = question.toLowerCase();

    // Calculate financial stats
    const totalIncome = transactions.filter(t => t.amount > 0).reduce((s, t) => s + t.amount, 0);
    const totalExpense = transactions.filter(t => t.amount < 0).reduce((s, t) => s + Math.abs(t.amount), 0);
    const balance = totalIncome - totalExpense;
    const expenseCount = transactions.filter(t => t.amount < 0).length;
    const incomeCount = transactions.filter(t => t.amount > 0).length;

    const topExpense = transactions.filter(t => t.amount < 0).sort((a, b) => a.amount - b.amount)[0];
    const topIncome = transactions.filter(t => t.amount > 0).sort((a, b) => b.amount - a.amount)[0];

    // Balance question
    if (lowerQuestion.includes('balance') || lowerQuestion.includes('total money') || lowerQuestion.includes('how much')) {
        return `💰 Your current balance is <strong>$${balance.toFixed(2)}</strong><br>📈 Income: $${totalIncome.toFixed(2)} | 📉 Expenses: $${totalExpense.toFixed(2)}`;
    }

    // Spending/Expense question
    else if (lowerQuestion.includes('spend') || lowerQuestion.includes('expense') || lowerQuestion.includes('cost')) {
        if (topExpense) {
            return `💸 Your total expenses: <strong>$${totalExpense.toFixed(2)}</strong><br>🔴 Highest expense: "${topExpense.text}" for $${Math.abs(topExpense.amount)}<br>📊 Total expense transactions: ${expenseCount}`;
        }
        return `📊 Total expenses: $${totalExpense.toFixed(2)} on ${expenseCount} transactions`;
    }

    // Income question
    else if (lowerQuestion.includes('income') || lowerQuestion.includes('earn') || lowerQuestion.includes('salary')) {
        if (topIncome) {
            return `💰 Your total income: <strong>$${totalIncome.toFixed(2)}</strong><br>🟢 Highest income: "${topIncome.text}" for $${topIncome.amount}<br>📈 Total income transactions: ${incomeCount}`;
        }
        return `💰 Total income: $${totalIncome.toFixed(2)} from ${incomeCount} sources`;
    }

    // Saving tips/Advice
    else if (lowerQuestion.includes('save') || lowerQuestion.includes('advice') || lowerQuestion.includes('tip') || lowerQuestion.includes('suggest')) {
        if (transactions.length === 0) {
            return `📝 Add some transactions first, then I can give you personalized advice!`;
        }
        if (balance < 0) {
            return `⚠️ <strong>Urgent:</strong> You're spending $${Math.abs(balance)} more than you earn!<br>💡 Tip: Track small expenses and cut 20% of non-essentials.`;
        } else if (balance < totalIncome * 0.2) {
            return `💡 Your savings rate is ${((balance / totalIncome) * 100).toFixed(1)}%<br>🎯 Try to save at least 20%. Reduce dining out or subscriptions.`;
        } else if (balance > totalIncome * 0.5) {
            return `🌟 Amazing! You're saving ${((balance / totalIncome) * 100).toFixed(1)}% of your income!<br>💰 Consider investing your savings for better returns.`;
        }
        return `✅ Good job! You're saving ${((balance / totalIncome) * 100).toFixed(1)}% of your income.<br>📈 Keep tracking your expenses daily!`;
    }

    // Transaction count
    else if (lowerQuestion.includes('transaction') || lowerQuestion.includes('how many') || lowerQuestion.includes('count')) {
        return `📝 Total transactions: <strong>${transactions.length}</strong><br>🟢 Income: ${incomeCount} | 🔴 Expenses: ${expenseCount}`;
    }

    // Greeting
    else if (lowerQuestion.includes('hello') || lowerQuestion.includes('hi') || lowerQuestion.includes('hey')) {
        return `👋 Hello! Ask me:<br>• "What's my balance?"<br>• "How much did I spend?"<br>• "Give me saving tips"<br>• "My top expense"`;
    }

    // Top expense
    else if (lowerQuestion.includes('top expense') || lowerQuestion.includes('biggest')) {
        if (topExpense) {
            return `🔴 Your biggest expense: <strong>"${topExpense.text}"</strong> for <strong>$${Math.abs(topExpense.amount)}</strong>`;
        }
        return `No expenses recorded yet!`;
    }

    // Top income
    else if (lowerQuestion.includes('top income') || lowerQuestion.includes('biggest income')) {
        if (topIncome) {
            return `🟢 Your biggest income: <strong>"${topIncome.text}"</strong> for <strong>$${topIncome.amount}</strong>`;
        }
        return `No income recorded yet!`;
    }

    // Default response
    else {
        return `🤔 I can help with:<br>💰 Balance | 💸 Spending | 💵 Income<br>💡 Saving Tips | 📝 Transactions<br><br>Try asking something like "How much did I spend?"`;
    }
}

// Send message function
function sendChatMessage() {
    const message = chatInput.value.trim();
    if (!message) return;

    // Add user message
    chatMessages.innerHTML += `
        <div style="text-align: right;">
            <div class="user-message">
                ${escapeHtml(message)}
            </div>
        </div>
    `;

    // Get AI response
    const response = getChatbotResponse(message);

    // Add AI response
    chatMessages.innerHTML += `
        <div>
            <div class="ai-message">
                🤖 ${response}
            </div>
        </div>
    `;

    // Scroll to bottom
    chatMessages.scrollTop = chatMessages.scrollHeight;

    // Clear input
    chatInput.value = '';
}

// Helper to prevent HTML injection
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Event listeners
if (sendBtn) {
    sendBtn.addEventListener('click', sendChatMessage);
}
if (chatInput) {
    chatInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') sendChatMessage();
    });
}

// Dark mode support for chatbot
if (toggleTheme) {
    toggleTheme.addEventListener('click', () => {
        setTimeout(() => {
            if (document.body.classList.contains('dark')) {
                if (chatbotBody) chatbotBody.style.background = '#1a1a2e';
                if (chatMessages) chatMessages.style.background = '#16213e';
            } else {
                if (chatbotBody) chatbotBody.style.background = 'white';
                if (chatMessages) chatMessages.style.background = '#f8f9fa';
            }
        }, 10);
    });
}









form.addEventListener('submit', addTransaction);
monthFilter.addEventListener('change', updateUI);
searchInput.addEventListener('input', updateUI);

populateMonths();// initial loads
updateUI();//initial loads