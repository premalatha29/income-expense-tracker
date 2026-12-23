// Get HTML elements
const form = document.getElementById("transactionForm");
const description = document.getElementById("description");
const amount = document.getElementById("amount");
const type = document.getElementById("type");
const category = document.getElementById("category");
const date = document.getElementById("date");

const totalIncome = document.getElementById("totalIncome");
const totalExpense = document.getElementById("totalExpense");
const balance = document.getElementById("balance");

const transactionList = document.getElementById("transactionList");
const errorMessage = document.getElementById("errorMessage");
const filterType = document.getElementById("filterType");
const themeToggle = document.getElementById("themeToggle");
const exportBtn = document.getElementById("exportBtn");

// Load saved transactions
let transactions = [];

try {
    transactions = JSON.parse(localStorage.getItem("transactions")) || [];

    if (!Array.isArray(transactions)) {
        transactions = [];
    }
} catch (error) {
    transactions = [];
}

// Today's date
const today = new Date();

const todayString = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0")
].join("-");

date.value = todayString;
date.max = todayString;

// Save transactions
function saveData() {
    try {
        localStorage.setItem("transactions", JSON.stringify(transactions));
        return true;
    } catch (error) {
        errorMessage.textContent = "Unable to save data.";
        return false;
    }
}

// Format currency
function formatMoney(value) {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR"
    }).format(value);
}

// Update summary
function updateSummary() {
    const income = transactions
        .filter(item => item.type === "income")
        .reduce((sum, item) => sum + item.amount, 0);

    const expense = transactions
        .filter(item => item.type === "expense")
        .reduce((sum, item) => sum + item.amount, 0);

    totalIncome.textContent = formatMoney(income);
    totalExpense.textContent = formatMoney(expense);
    balance.textContent = formatMoney(income - expense);
}

// Display transactions
function displayTransactions() {
    transactionList.innerHTML = "";

    const selected = filterType.value;

    const filtered = transactions.filter(item => {
        return selected === "all" || item.type === selected;
    });

    if (filtered.length === 0) {
        const message = document.createElement("p");

        message.textContent = transactions.length === 0
            ? "No transactions yet. Add your first transaction!"
            : "No transactions found.";

        transactionList.appendChild(message);
        return;
    }

    filtered.forEach(item => {
        const row = document.createElement("div");
        row.className = "transaction-item " + item.type;

        const info = document.createElement("div");
        info.className = "transaction-info";

        const title = document.createElement("h3");
        title.textContent = item.description;

        const details = document.createElement("p");
        details.textContent = item.category + " | " + item.date;

        info.appendChild(title);
        info.appendChild(details);

        const amountText = document.createElement("span");

        amountText.className = "transaction-amount " +
            (item.type === "income" ? "income-text" : "expense-text");

        amountText.textContent =
            (item.type === "income" ? "+" : "-") +
            formatMoney(item.amount);

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";
        deleteButton.type = "button";

        deleteButton.addEventListener("click", function() {
            deleteTransaction(item.id);
        });

        row.appendChild(info);
        row.appendChild(amountText);
        row.appendChild(deleteButton);

        transactionList.appendChild(row);
    });
}

// Add transaction
form.addEventListener("submit", function(event) {
    event.preventDefault();

    errorMessage.textContent = "";

    const descriptionValue = description.value.trim();
    const amountValue = Number(amount.value);
    const typeValue = type.value;
    const categoryValue = category.value;
    const dateValue = date.value;

    if (
        !descriptionValue ||
        amount.value.trim() === "" ||
        !typeValue ||
        !categoryValue ||
        !dateValue
    ) {
        errorMessage.textContent = "Please fill in all fields.";
        return;
    }

    if (!Number.isFinite(amountValue) || amountValue <= 0) {
        errorMessage.textContent = "Enter a valid positive amount.";
        return;
    }

    if (dateValue > todayString) {
        errorMessage.textContent = "Future dates are not allowed.";
        return;
    }

    const transaction = {
        id: Date.now() + Math.random(),
        description: descriptionValue,
        amount: amountValue,
        type: typeValue,
        category: categoryValue,
        date: dateValue
    };

    transactions.unshift(transaction);

    if (!saveData()) {
        transactions.shift();
        return;
    }

    updateSummary();
    displayTransactions();

    form.reset();
    date.value = todayString;
});

// Delete transaction
function deleteTransaction(id) {
    const previous = transactions;

    transactions = transactions.filter(item => item.id !== id);

    if (!saveData()) {
        transactions = previous;
        return;
    }

    updateSummary();
    displayTransactions();
}

// Filter transactions
filterType.addEventListener("change", displayTransactions);

// Dark mode
if (localStorage.getItem("theme") === "dark") {
    document.body.classList.add("dark-mode");
    themeToggle.textContent = "Light Mode";
}

themeToggle.addEventListener("click", function() {
    document.body.classList.toggle("dark-mode");

    const dark = document.body.classList.contains("dark-mode");

    localStorage.setItem("theme", dark ? "dark" : "light");

    themeToggle.textContent = dark ? "Light Mode" : "Dark Mode";
});

// Export CSV
exportBtn.addEventListener("click", function() {
    if (transactions.length === 0) {
        alert("No transactions to export.");
        return;
    }

    const headers = [
        "Description",
        "Amount",
        "Type",
        "Category",
        "Date"
    ];

    const rows = transactions.map(item => [
        item.description,
        item.amount,
        item.type,
        item.category,
        item.date
    ]);

    const escapeCSV = value => {
        return '"' + String(value).replace(/"/g, '""') + '"';
    };

    const csv = [headers, ...rows]
        .map(row => row.map(escapeCSV).join(","))
        .join("\r\n");

    const blob = new Blob(
        ["\uFEFF" + csv],
        { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "moneymate-transactions.csv";

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
});

// Initialize application
updateSummary();
displayTransactions();

console.log("MoneyMate is working!");
