class User {
  constructor(firstName, lastName, email, password, balance = 0.0) {
    this.firstName = firstName;
    this.lastName = lastName;
    this.email = email;
    this.password = password;
    this.balance = balance;
    this.transactions = [];
  }
  addTransaction(type, amount) {
    this.transactions.push({ type, amount });
    updateTransactionHistory(type, amount);
  }
}

const users = [
  new User("Seth", "Gartz", "seth.com", "123"),
  new User("KaRanda", "Krompel", "karanda.com", "123"),
  new User("Asia", "Haws", "asia.com", "123"),
  new User("Jake", "Edbert", "jake.com", "123"),
];

let loggedInUser = null;

// UI helper functions

//show or hide elements by class name

function toggleVisability(className, shouldShow) {
  const elements = document.getElementsByClassName(className);
  Array.from(elements).forEach((element) => {
    element.classList.toggle("hidden", !shouldShow);
  });
}

function updateTextContent(className, text) {
  const element = document.querySelector(`.${className}`);
  if (element) element.textContent = text;
}

// show a greeting to the logged in user

function showGreeting() {
  if (loggedInUser) {
    updateTextContent("user-greeting", `Hello ${loggedInUser.firstName}!`);
  }
}

// display the user's current balance
function showBalance() {
  if (loggedInUser) {
    updateTextContent(
      "balance-display",
      `your balance is $${loggedInUser.balance.toFixed(2)}`
    );
  }
}

// authentication functions
function login() {
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  const user = users.find(
    (user) => user.email === email && user.password === password
  );
  if (user) {
    loggedInUser = user;
    toggleVisability("login-section", false);
    toggleVisability("atm-menu", true);
    toggleVisability("transaction-history", true);
    showBalance();
    showGreeting();
  } else {
    toggleVisability("login-error", true);
  }
}

function logout() {
  ["atm-menu", "transaction-history", "receipt-section"].forEach((className) =>
    toggleVisability(className, false)
  );
  document.querySelector(".transaction-list").innerHTML = "";
  document.getElementById("email").value = "";
  document.getElementById("password").value = "";
  loggedInUser = null;
  toggleVisability("login-section", true);
}

// transaction functions
// show deposit or withdraw sections

function toggleTransaction(type) {
  toggleVisability("deposit-section", type === "deposit");
  toggleVisability("withdraw-section", type === "withdraw");
}

//complete a deposit or withdrawl
function completeTransaction(type) {
  const amountInputId =
    type === "deposit" ? "deposit-amount" : "withdraw-amount";
  const amount = parseFloat(document.getElementById(amountInputId).value);
  const errorClass = `${type}-error`;
  let errorMessage = "";

  if (isNaN(amount) || amount <= 0) {
    errorMessage = "Please enter a valid amount.";
  } else if (type === "withdraw" && amount > loggedInUser.balance) {
    errorMessage = "Insufficient funds.";
  }
  if (errorMessage) {
    const errorEl = document.querySelector(`.${errorClass}`);
    errorEl.textContent = errorMessage;
    toggleVisability(errorClass, true);
    setTimeout(() => toggleVisability(errorClass, false), 3000);
  } else {
    toggleVisability(errorClass, false);
    loggedInUser.balance += type === "deposit" ? amount : -amount;
    loggedInUser.addTransaction(
      type === "deposit" ? "Deposit" : "Withdrawal",
      amount
    );
    showBalance();
    document.getElementById(amountInputId).value = "";
    toggleVisability(`${type}-section`, false);
  }
}

// update the transaction history list
function updateTransactionHistory(type, amount) {
  const transactionList = document.querySelector(".transaction-list");
  const transactionItem = document.createElement("li");
  transactionItem.classList.add(type === "Deposit" ? "deposit" : "withdraw");
  transactionItem.textContent = `${type}: $${amount.toFixed(2)}`;
  transactionList.appendChild(transactionItem);

  while (transactionList.children.length > 5) {
    transactionList.removeChild(transactionList.firstChild);
  }
}
