import os
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from forensic_engines import analyze_image_file, analyze_pdf_file, analyze_video_file

app = FastAPI(title="ForensiScan Backend", description="Digital Forensics Analysis API")

# Enable CORS for frontend requests
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/analyze/image")
async def analyze_image(file: UploadFile = File(...)):
    try:
        content = await file.read()
        filename = file.filename
        
        # Verify it's an image
        ext = os.path.splitext(filename.lower())[1]
        if ext not in [".jpg", ".jpeg", ".png"]:
            raise HTTPException(status_code=400, detail="Only JPG and PNG files are supported for image forensics.")
            
        results = analyze_image_file(content, filename)
        return results
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Image analysis error: {str(e)}")

@app.post("/analyze/pdf")
async def analyze_pdf(file: UploadFile = File(...)):
    try:
        content = await file.read()
        filename = file.filename
        
        # Verify it's a PDF
        ext = os.path.splitext(filename.lower())[1]
        if ext != ".pdf":
            raise HTTPException(status_code=400, detail="Only PDF files are supported for PDF forensics.")
            
        results = analyze_pdf_file(content, filename)
        return results
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"PDF analysis error: {str(e)}")

@app.post("/analyze/video")
async def analyze_video(file: UploadFile = File(...)):
    try:
        content = await file.read()
        filename = file.filename
        
        # Verify it's a video
        ext = os.path.splitext(filename.lower())[1]
        if ext != ".mp4":
            raise HTTPException(status_code=400, detail="Only MP4 files are supported for video forensics.")
            
        results = analyze_video_file(content, filename)
        return results
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Video analysis error: {str(e)}")

@app.get("/health")
def health_check():
    return {"status": "online", "message": "ForensiScan Forensic engines ready."}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)
