# Emergency Directory Dashboard

### 1. Python Backend Setup (Terminal 1)

**Step 1:** Open Terminal in the `Report` folder and create a virtual environment
```cmd
python -m venv venv
```

**Step 2:** Activate the virtual environment (Windows Command Prompt)
```cmd
venv\Scripts\activate
```

**Step 3:** Install Python dependencies
```cmd
pip install fastapi uvicorn
```

**Step 4:** Navigate to the `backend` folder and start the API server
```cmd
cd backend
uvicorn main:app --host 127.0.0.1 --port 8000 --reload
```
---

### 2. React Frontend Setup (Terminal 2)

**Step 1:** Open a **new** Terminal in the `Report` folder and go to the frontend directory
```cmd
cd frontend-react
```

**Step 2:** Install Node packages
```cmd
npm install
```

**Step 3:** Start the React development server
```cmd
npm run dev
```

---

