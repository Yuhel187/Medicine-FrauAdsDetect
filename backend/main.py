from fastapi import FastAPI, HTTPException, UploadFile, File, Form
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
import uvicorn
import shutil
import os
import sys

# Force UTF-8 encoding for Windows console to prevent UnicodeEncodeError
os.environ["PYTHONIOENCODING"] = "utf-8"
if sys.stdout.encoding != 'utf-8':
    sys.stdout.reconfigure(encoding='utf-8')

from services.ai_pipeline import pipeline

app = FastAPI(title="Medicine Fraud Detection API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class AnalyzeRequest(BaseModel):
    raw_transcript: str
    ocr_text: str = ""

@app.on_event("startup")
async def startup_event():
    print("Starting up and loading models...")
    pipeline.load_models()
    print("Models loaded. API is ready.")

@app.post("/api/analyze")
async def analyze_content(request: AnalyzeRequest):
    try:
        result = pipeline.process_data(request.raw_transcript, request.ocr_text)
        return {"status": "success", "data": result}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/analyze-video")
async def analyze_video(
    file: UploadFile = File(...)
):
    try:
        # Save video temporarily
        temp_dir = "temp_videos"
        os.makedirs(temp_dir, exist_ok=True)
        file_path = os.path.join(temp_dir, file.filename)
        
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
            
        print(f"Extracting features from {file_path}...")
        transcript, ocr, segments = pipeline.extract_from_video(file_path)
        
        print("Running AI analysis...")
        # Now run the REAL AI Models (BARTpho, PhoBERT) on segments as well
        result = pipeline.process_data(transcript, ocr, segments)
        
        # Clean up
        if os.path.exists(file_path):
            os.remove(file_path)
            
        return {"status": "success", "data": result}
    except Exception as e:
        print(f"Error processing video: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
