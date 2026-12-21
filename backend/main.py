from fastapi import FastAPI

app = FastAPI(
    title="SmartSpend API",
    description="Personal Finance and Expense Management Platform",
    version="1.0.0"
)

@app.get("/")
def home():
    return {
        "message": "Welcome to SmartSpend!",
        "status": "API is running successfully"
    }

    