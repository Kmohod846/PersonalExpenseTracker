
const expenseForm = document.getElementById("expenseForm");
const expenseList = document.getElementById("expenseList");
const totalAmount = document.getElementById("totalAmount");

const API_URL = "http://localhost:8080/api/expenses";

let editingExpenseId = null;

// Edit expense - fill the form
function editExpense(expense) {
    editingExpenseId = expense.id;

    document.getElementById("title").value = expense.title;
    document.getElementById("amount").value = expense.amount;
    document.getElementById("category").value = expense.category;
    document.getElementById("date").value = expense.date;

    document.querySelector("#expenseForm button").textContent = "Update Expense";
}

// Load expenses from database
async function loadExpenses() {
    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Failed to load expenses");
        }

        const expenses = await response.json();

        expenseList.innerHTML = "";
        let total = 0;

        expenses.forEach(expense => {
            addExpenseToTable(expense);
            total += Number(expense.amount);
        });

        totalAmount.textContent = total.toFixed(2);

    } catch (error) {
        console.error("Error loading expenses:", error);
        alert("Could not connect to the backend.");
    }
}

// Display expense in table
function addExpenseToTable(expense) {

    const row = document.createElement("tr");

    const titleCell = document.createElement("td");
    titleCell.textContent = expense.title;

    const amountCell = document.createElement("td");
    amountCell.textContent = "₹" + Number(expense.amount).toFixed(2);

    const categoryCell = document.createElement("td");
    categoryCell.textContent = expense.category;

    const dateCell = document.createElement("td");
    dateCell.textContent = expense.date;

    const actionCell = document.createElement("td");

    // Edit button
    const editButton = document.createElement("button");
    editButton.textContent = "Edit";
    editButton.classList.add("edit-btn");

    editButton.addEventListener("click", function () {
        editExpense(expense);
    });

    // Delete button
    const deleteButton = document.createElement("button");
    deleteButton.textContent = "Delete";
    deleteButton.classList.add("delete-btn");

    deleteButton.addEventListener("click", async function () {
        await deleteExpense(expense.id);
    });

    actionCell.appendChild(editButton);
    actionCell.appendChild(deleteButton);

    row.appendChild(titleCell);
    row.appendChild(amountCell);
    row.appendChild(categoryCell);
    row.appendChild(dateCell);
    row.appendChild(actionCell);

    expenseList.appendChild(row);
}

// Add or update expense
expenseForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const expense = {
        title: document.getElementById("title").value,
        amount: Number(document.getElementById("amount").value),
        category: document.getElementById("category").value,
        date: document.getElementById("date").value
    };

    try {
        let response;

        if (editingExpenseId !== null) {

            // Update existing expense
            response = await fetch(`${API_URL}/${editingExpenseId}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(expense)
            });

        } else {

            // Add new expense
            response = await fetch(API_URL, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(expense)
            });
        }

        if (!response.ok) {
            throw new Error("Failed to save expense");
        }

        editingExpenseId = null;
        expenseForm.reset();

        document.querySelector("#expenseForm button").textContent = "Add Expense";

        await loadExpenses();

    } catch (error) {
        console.error("Error saving expense:", error);
        alert("Could not save expense. Please try again.");
    }
});

// Delete expense from database
async function deleteExpense(id) {

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: "DELETE"
        });

        if (!response.ok) {
            throw new Error("Failed to delete expense");
        }

        await loadExpenses();

    } catch (error) {
        console.error("Error deleting expense:", error);
        alert("Could not delete expense.");
    }
}

// Load expenses when page opens
loadExpenses();
