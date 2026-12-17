
from fastapi import FastAPI

# Create the FastAPI application
app = FastAPI(title="Smart Kirana ERP")

# Home page API
@app.get("/")
def home():
    return {
        "message": "Welcome to Smart Kirana ERP!"
    }


