if not exist "venv" (
    echo Creating virtual environment...
    python -m venv venv
)

call venv\Scripts\activate

pip install --upgrade pip
pip install "fastapi[standard]" pandas

uvicorn main:app --app-dir api --reload