// --- ‼️ CONFIGURATION REQUIRED ‼️ ---

<script type="module">
  // Import the functions you need from the SDKs you need
  import { initializeApp } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-app.js";
  import { getAnalytics } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-analytics.js";
  // TODO: Add SDKs for Firebase products that you want to use
  // https://firebase.google.com/docs/web/setup#available-libraries

  // Your web app's Firebase configuration
  // For Firebase JS SDK v7.20.0 and later, measurementId is optional
  const firebaseConfig = {
    apiKey: "AIzaSyAtgTm8ZXEyZtx7qP8yWZkYLaOdvgw6GUM",
    authDomain: "alpha-ultimate-expenses.firebaseapp.com",
    projectId: "alpha-ultimate-expenses",
    storageBucket: "alpha-ultimate-expenses.firebasestorage.app",
    messagingSenderId: "597931965475",
    appId: "1:597931965475:web:58ffe2687d484ada8d0596",
    measurementId: "G-B5WFNFP05X"
  };

  // Initialize Firebase
  const app = initializeApp(firebaseConfig);
  const analytics = getAnalytics(app);
</script>

// STEP 2: PASTE YOUR GOOGLE APPS SCRIPT WEB APP URL HERE
const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbwufA7Nh4v1BBHawC2xJ8DlSHAGBS_xolNSJetgKAknZ0-bp1MbTMmjRevkKFj6KStH6Q/exec"

// --- END OF CONFIGURATION ---


// --- INITIALIZE FIREBASE & AUTHENTICATION ---
if (Object.keys(firebaseConfig).length > 2) {
    firebase.initializeApp(firebaseConfig);
    firebase.auth().onAuthStateChanged(user => {
        if (user) {
            document.getElementById("submitterEmail").value = user.email;
            document.getElementById("submitterName").value = user.displayName || 'Name not in Google Profile';
        } else {
            const provider = new firebase.auth.GoogleAuthProvider();
            firebase.auth().signInWithRedirect(provider);
        }
    });
} else {
    document.getElementById("message").textContent = "Firebase configuration is missing in script.js";
    document.getElementById("message").className = "error";
}

// --- FORM LOGIC ---
document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('expenseDate').valueAsDate = new Date();
    addExpenseRow();

    document.getElementById('addRowBtn').addEventListener('click', addExpenseRow);
    document.getElementById('expenseForm').addEventListener('submit', submitForm);
    document.getElementById('adminPass').addEventListener('input', checkAdminPass);
});

function toggleCustomCategory() {
    const category = document.getElementById('category').value;
    const customField = document.getElementById('customCategory');
    customField.style.display = category === 'Other' ? 'block' : 'none';
    customField.required = category === 'Other';
}

function addExpenseRow() {
    const container = document.getElementById('expenseItemsTable');
    const rowId = `row-${Date.now()}`;
    const row = document.createElement('div');
    row.className = 'item-row';
    row.id = rowId;
    
    // ** UPDATED with camera capture and styled file input **
    row.innerHTML = `
        <input type="text" placeholder="Item Name" name="item_name" required>
        <input type="text" placeholder="Description" name="item_desc" required>
        <input type="number" class="qty" placeholder="Qty" name="item_qty" min="0" value="1" required>
        <input type="number" class="rate" placeholder="Rate (SAR)" name="item_rate" min="0" step="any" required>
        <input type="text" class="amount" name="item_amount" readonly placeholder="Amount">
        <div class="file-upload-wrapper">
             <span id="file-name-${rowId}">Upload Receipt</span>
             <input type="file" name="item_receipt" required accept="image/*" capture="environment" onchange="updateFileName('${rowId}')">
        </div>
        <button type="button" class="delete-btn" onclick="deleteRow('${rowId}')" title="Delete Item">X</button>
    `;

    container.appendChild(row);
    row.querySelectorAll('.qty, .rate').forEach(input => {
        input.addEventListener('input', () => updateRow(row));
    });
    updateRow(row); // Initial calculation
}

function updateFileName(rowId) {
    const input = document.querySelector(`#${rowId} input[type=file]`);
    const fileNameSpan = document.getElementById(`file-name-${rowId}`);
    if (input.files.length > 0) {
        fileNameSpan.textContent = input.files[0].name;
    } else {
        fileNameSpan.textContent = 'Upload Receipt';
    }
}

function deleteRow(rowId) {
    document.getElementById(rowId).remove();
    updateTotalAmount();
}

function updateRow(row) {
    const qty = parseFloat(row.querySelector('.qty').value) || 0;
    const rate = parseFloat(row.querySelector('.rate').value) || 0;
    const amount = qty * rate;
    const amountField = row.querySelector('.amount');
    if (amountField) {
       amountField.value = amount.toFixed(2);
    }
    updateTotalAmount();
}

function updateTotalAmount() {
    let total = 0;
    document.querySelectorAll('.item-row').forEach(row => {
        const amount = parseFloat(row.querySelector('.amount').value) || 0;
        total += amount;
    });
    document.getElementById('totalAmount').value = total.toFixed(2);
}

function checkAdminPass(event) {
    const pass = event.target.value;
    const adminPanel = document.getElementById('adminPanel');
    // ‼️ IMPORTANT: This is NOT secure. It is for convenience only.
    if (pass === 'BadSoul') {
        adminPanel.style.display = 'block';
    } else {
        adminPanel.style.display = 'none';
    }
}

function submitForm(e) {
    e.preventDefault();
    if (!SCRIPT_URL || SCRIPT_URL === "YOUR_GOOGLE_APPS_SCRIPT_URL_HERE") {
        alert("Error: The Google Apps Script URL is not configured in script.js.");
        return;
    }

    const form = e.target;
    const loader = document.getElementById('loader');
    const messageDiv = document.getElementById('message');
    const submitBtn = form.querySelector('.submit-btn');
    
    loader.style.display = 'block';
    submitBtn.disabled = true;
    submitBtn.textContent = 'Submitting...';
    messageDiv.style.display = 'none';

    const expenseData = {
        submitterEmail: form.submitterEmail.value,
        submitterName: form.submitterName.value,
        department: form.department.value,
        expenseDate: form.expenseDate.value,
        category: form.category.value === 'Other' ? form.customCategory.value : form.category.value,
        paymentMethod: form.paymentMethod.value,
        adminApproval: form.adminApproval.value,
        items: []
    };

    const itemRows = form.querySelectorAll('.item-row');
    const filePromises = [];

    itemRows.forEach(row => {
        const fileInput = row.querySelector('input[type="file"]');
        const file = fileInput.files[0];

        const itemData = {
            name: row.querySelector('input[name="item_name"]').value,
            description: row.querySelector('input[name="item_desc"]').value,
            quantity: row.querySelector('.qty').value,
            rate: row.querySelector('.rate').value,
            amount: row.querySelector('.amount').value,
            fileName: file ? file.name : "No File"
        };
        expenseData.items.push(itemData);

        if (file) {
            const reader = new FileReader();
            const promise = new Promise(resolve => {
                reader.onload = (e) => {
                    const fileData = {
                        name: file.name,
                        type: file.type,
                        data: e.target.result.split(',')[1] // Base64 data
                    };
                    resolve(fileData);
                }
            });
            reader.readAsDataURL(file);
            filePromises.push(promise);
        }
    });

    Promise.all(filePromises).then(files => {
        const payload = { expenseData, files };

        fetch(SCRIPT_URL, {
            method: 'POST',
            body: JSON.stringify(payload)
        })
        .then(res => res.json())
        .then(res => {
            if (res.success) {
                messageDiv.textContent = `Success! Your expense report has been submitted.`;
                messageDiv.className = 'success';
                form.reset();
                document.getElementById('expenseItemsTable').innerHTML = '';
                addExpenseRow();
                document.getElementById('expenseDate').valueAsDate = new Date();
                document.getElementById('adminPanel').style.display = 'none';
            } else {
                throw new Error(res.error || "Unknown error from server.");
            }
        })
        .catch(err => {
            messageDiv.textContent = 'Submission Failed! Error: ' + err.message;
            messageDiv.className = 'error';
        })
        .finally(() => {
            loader.style.display = 'none';
            submitBtn.disabled = false;
            submitBtn.textContent = 'Submit Expense Report';
        });
    });
}