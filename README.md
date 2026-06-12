# Secure Student Portal with 2-Level Encryption

A secure, full-stack Student Registration & Login Portal featuring full CRUD operations. Sensitive data is protected using a **2-Level Encryption (AES-256-CBC)** flow, ensuring that plaintext data is never exposed to the network or stored unencrypted in the database.

---

## 🛠️ Technology Stack

* **Frontend**: React (v18), TypeScript, Vite, Vanilla CSS
* **Backend**: Node.js, Express, TypeScript
* **Database**: MongoDB (Mongoose ODM)
* **Security & Encryption**:
  * **Level 1 (Client-side)**: `crypto-js` (AES-256-CBC)
  * **Level 2 (Server-side)**: Native Node.js `crypto` module (AES-256-CBC)
  * **Session Security**: JSON Web Token (JWT) authorization

---

## 🔐 Encryption Architecture

This application utilizes a zero-knowledge backend approach where the Express server does not see plaintext credentials or sensitive student information during transit or storage.

```
       [ React Frontend ]
               │
               ▼ (User inputs plaintext)
   ┌───────────────────────┐
   │  Level 1 Encryption   │  AES-256-CBC using CLIENT_SECRET & CLIENT_IV
   └───────────┬───────────┘
               │
               ▼ (Level 1 Ciphertext transmitted over API)
       [ Express Server ]
               │
               ▼ (Server receives Level 1 Ciphertext)
   ┌───────────────────────┐
   │  Level 2 Encryption   │  AES-256-CBC using SERVER_SECRET & SERVER_IV
   └───────────┬───────────┘
               │
               ▼ (Double-encrypted Ciphertext stored)
       [ MongoDB Database ]
```

### Flow Details:
1. **Creation / Registration**:
   * The user fills out the form (Name, Email, Phone, DOB, Gender, Address, Course, Password).
   * **Frontend** encrypts all fields using `encryptL1` (Level 1).
   * **Backend** receives the Level 1 ciphertext, applies `encryptL2` (Level 2), and stores `L2(L1(Plaintext))` in MongoDB.
2. **Authentication / Login**:
   * The user enters their email and password.
   * **Frontend** encrypts both fields using Level 1.
   * **Backend** takes the Level 1 encrypted email, applies Level 2, and queries MongoDB for the exact match.
   * Once the record is found, the backend decrypts the database password by one level (`decryptL2`) and compares the resulting Level 1 ciphertext with the received Level 1 password.
3. **Retrieval / Reading (CRUD)**:
   * **Backend** fetches double-encrypted documents from MongoDB.
   * **Backend** decrypts them by one level (`decryptL2`) to recover Level 1 ciphertext and sends it to the frontend.
   * **Frontend** decrypts the Level 1 ciphertext using `decryptL1` to show the plaintext details in the UI.

---

## 🚀 Setup & Installation

Follow these steps to run the application locally.

### Prerequisites
* **Node.js** (v18+ recommended)
* **MongoDB** (Ensure local MongoDB service is running at `mongodb://localhost:27017` or use an Atlas connection string)

---

### 1. Server Configuration & Startup

1. Open a terminal and navigate to the server folder:
   ```bash
   cd server
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in the `server` directory (a pre-configured one is provided with default dev keys):
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/student_encryption_db
   JWT_SECRET=server_jwt_token_secret_key_1234567890
   SERVER_SECRET_KEY=server-secret-key-32-chars-long!
   SERVER_IV=server-iv-16-chrs
   ```
4. Start the server in development mode:
   ```bash
   npm run dev
   ```
   The backend will start on [http://localhost:5000](http://localhost:5000).

---

### 2. Client Configuration & Startup

1. Open a new terminal and navigate to the client folder:
   ```bash
   cd client
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the client application:
   ```bash
   npm run dev
   ```
   The React application will be available at [http://localhost:5173](http://localhost:5173).

---

## 📁 Project Structure

```
task-react-node-typescript/
┣ client/ (React frontend)
┃ ┣ src/
┃ ┃ ┣ components/
┃ ┃ ┃ ┣ LoginForm.tsx
┃ ┃ ┃ ┣ StudentForm.tsx
┃ ┃ ┃ ┣ StudentList.tsx
┃ ┃ ┣ utils/
┃ ┃ ┃ ┗ crypto.ts // frontend encryption (L1)
┃ ┃ ┣ App.tsx
┃ ┃ ┣ main.tsx
┃ ┃ ┣ index.css
┃ ┣ package.json
┃ ┣ tsconfig.json
┃ ┗ vite.config.ts
┣ server/ (Node + Express backend)
┃ ┣ src/
┃ ┃ ┣ routes/
┃ ┃ ┃ ┗ studentRoutes.ts
┃ ┃ ┣ controllers/
┃ ┃ ┃ ┗ studentController.ts
┃ ┃ ┣ models/
┃ ┃ ┃ ┗ Student.ts
┃ ┃ ┣ middleware/
┃ ┃ ┃ ┗ auth.ts // JWT Authentication gate
┃ ┃ ┣ utils/
┃ ┃ ┃ ┗ crypto.ts // backend encryption (L2)
┃ ┃ ┣ app.ts
┃ ┃ ┣ server.ts
┃ ┣ package.json
┃ ┣ tsconfig.json
┃ ┗ .env
┗ README.md
```
