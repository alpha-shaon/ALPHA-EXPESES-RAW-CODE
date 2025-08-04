# Alpha Ultimate Ltd. - Expense Form Setup Guide

This guide will walk you through setting up and deploying your new expense recording system.

## **Part 1: Setting up the Backend (Google & Firebase)**

You need to do this part first. This will give you the keys and URLs needed for the form to work.

### **Step 1.A: Set up the Google Sheet**

1.  Go to [sheets.google.com](https://sheets.google.com).
2.  Create a **new spreadsheet**. Name it `Alpha Ultimate Expense Sheet`.
3.  In the first sheet (rename it to `Alpha expenses`), create the following headers in row 1, **in this exact order**:
    * `Submission Timestamp`
    * `Submitter Email`
    * `Submitter Name`
    * `Department`
    * `Expense Date`
    * `Category`
    * `Item Name`
    * `Item Description`
    * `Quantity`
    * `Rate`
    * `Amount`
    * `Payment Method`
    * `Admin Approval`
    * `Receipts Folder URL`
4.  Copy the **Spreadsheet ID** from the URL. It's the long string of characters between `/d/` and `/edit`.
    * Example: `https://docs.google.com/spreadsheets/d/THIS_IS_THE_ID/edit`

### **Step 1.B: Set up Google Drive**

1.  Go to [drive.google.com](https://drive.google.com).
2.  Create a **new folder**. Name it `Alpha Expense Uploads`.
3.  Open the folder and copy the **Folder ID** from the URL. It's the long string of characters after `folders/`.
    * Example: `https://drive.google.com/drive/folders/THIS_IS_THE_ID`

### **Step 1.C: Create the Google Apps Script**

1.  Go to [script.google.com](https://script.google.com) and start a **New Project**.
2.  Delete the placeholder code in the `Code.gs` window.
3.  **Copy all the code** from the `appsScript.gs.txt` file and **paste it** into the editor.
4.  In the script, replace `"YOUR_SPREADSHEET_ID_HERE"` with the ID you copied in Step 1.A.
5.  Click the **Project Settings** (⚙️ icon) on the left.
6.  Scroll down to **Script Properties** and click **Add script property**.
    * **Property**: `DRIVE_FOLDER_ID`
    * **Value**: Paste the Folder ID you copied in Step 1.B.
7.  Click the **Deploy** button > **New deployment**.
8.  Click the **Select type** (⚙️ icon) > **Web app**.
9.  For **"Who has access"**, select **"Anyone with Google account"**.
10. Click **Deploy**.
11. **Authorize access** when prompted. You will need to click "Advanced" and "Go to (unsafe)" to approve the permissions for your script. This is safe because you wrote the script.
12. Copy the **Web app URL**. This is your script URL.

### **Step 1.D: Set up Firebase for User Login**

1.  Go to the [Firebase Console](https://console.firebase.google.com/) and click **Add project**.
2.  Give it a name (e.g., "Alpha-Ultimate-Expenses") and follow the steps to create the project.
3.  Once in your project, click the **Web icon (`</>`)** to add a web app.
4.  Register the app with a nickname and click **Register app**.
5.  You will see a `firebaseConfig` object. **Copy this entire object**. You will need it for the `script.js` file.
6.  After creating the app, go to **Authentication** from the left menu.
7.  Click **Get started**, then choose **Google** from the list of sign-in providers.
8.  **Enable** the Google provider and select a project support email. Click **Save**.

## **Part 2: Configuring the Frontend**

Now you will edit the `script.js` file to connect it to your backend.

1.  Open the `script.js` file in a text editor.
2.  **Paste your `firebaseConfig` object** where it says `// PASTE YOUR FIREBASE CONFIG HERE`.
3.  **Paste your Web app URL** (from Step 1.C) where it says `"YOUR_GOOGLE_APPS_SCRIPT_URL_HERE"`.
4.  To change the admin password, find the line `if (pass === 'BadSoul')` and change `'BadSoul'` to your desired password.
5.  Save the file.

## **Part 3: Deploying the Form**

You now have a folder with `index.html`, `style.css`, `script.js`, and an `assets` subfolder. Here’s how to upload it.

### **Option A: Deploy to Render (Recommended)**

1.  Put all your files (`index.html`, `style.css`, `script.js`, `assets` folder) into a **ZIP file**.
2.  Go to your [Render.com](https://render.com/) dashboard.
3.  Click **New +** > **Static Site**.
4.  Select **"Upload a .zip or .tar.gz file"** and upload your ZIP file.
5.  Give your site a name. The other settings can be left as default.
6.  Click **Create Static Site**. Render will automatically deploy it.

### **Option B: Deploy to IONOS or similar (FTP/cPanel)**

1.  Log in to your IONOS account's control panel or use an FTP client (like FileZilla).
2.  Navigate to your root web directory (usually `public_html`, `www`, or `/`).
3.  You can create a new subfolder inside it, like `/expenses`.
4.  **Upload all your files and the `assets` folder** into that directory.
5.  You will be able to access the form at `http://your-domain.com/expenses`.

### **Option C: Deploy to GitHub Pages (Free)**

1.  Create a new repository on [GitHub](https://github.com/).
2.  Click **"uploading an existing file"**.
3.  Drag and drop your `index.html`, `style.css`, `script.js` files and the `assets` folder.
4.  Once uploaded, go to the repository's **Settings** tab.
5.  Click on **Pages** in the left menu.
6.  Under "Branch", select **main** and `/root`. Click **Save**.
7.  GitHub will give you a public URL for your form (e.g., `https://your-username.github.io/your-repo-name/`).