from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import uvicorn
import io
import os
import pandas as pd
from typing import Dict, Any

# Optional: Load PaddleOCR only when requested or lazily, as it can be heavy
try:
    from paddleocr import PaddleOCR
    # Initialize OCR instance. use_angle_cls=True helps with slanted images.
    ocr = PaddleOCR(use_angle_cls=True, lang='en')
    OCR_AVAILABLE = True
except ImportError:
    OCR_AVAILABLE = False
    print("Warning: PaddleOCR not installed. OCR will fail.")

app = FastAPI(title="Finwell Parsing Service")

# Allow CORS for local Next.js environment
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://localhost:3001",
        "http://localhost:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/health")
async def health_check():
    return {"status": "healthy", "ocr_available": OCR_AVAILABLE}

@app.post("/extract")
async def extract_data(file: UploadFile = File(...)) -> Dict[str, Any]:
    """
    Receives an image or CSV file.
    If CSV, reads it directly via pandas.
    If Image, runs PaddleOCR to extract text blocks.
    Returns raw parsed strings/tables for the Next.js LLM pipeline.
    """
    content = await file.read()
    filename = file.filename.lower()
    
    # 1. Handle CSVs natively via basic Pandas
    if filename.endswith(".csv"):
        try:
            df = pd.read_csv(io.BytesIO(content))
            # Just convert rows to a string representation or list of dicts to return
            records = df.to_dict(orient="records")
            return {
                "type": "csv",
                "raw_text": df.to_string(),
                "records": records
            }
        except Exception as e:
            raise HTTPException(status_code=400, detail=f"Failed to parse CSV: {str(e)}")

    # 2. Handle Images via PaddleOCR
    elif filename.endswith((".png", ".jpg", ".jpeg")):
        if not OCR_AVAILABLE:
            raise HTTPException(status_code=501, detail="PaddleOCR is not installed/loaded in this environment.")
            
        try:
            # We must save the image to disk or pass the exact bytes to Paddle
            temp_path = f"temp_{filename}"
            with open(temp_path, "wb") as f:
                f.write(content)
                
            # Perform OCR (det=True, rec=True)
            result = ocr.ocr(temp_path, cls=True)
            
            # Result is a list of lines for each block
            # Extract just the text from the bounding boxes
            extracted_texts = []
            if result and result[0]:
                for line in result[0]:
                    # line[1][0] is the text content
                    extracted_texts.append(line[1][0])
            
            # Clean up
            if os.path.exists(temp_path):
                os.remove(temp_path)
                
            full_text = "\n".join(extracted_texts)
            
            return {
                "type": "image",
                "raw_text": full_text,
                "records": [] # Raw unstructured text
            }
        except Exception as e:
            raise HTTPException(status_code=500, detail=f"OCR parsing failed: {str(e)}")
            
    else:
        raise HTTPException(status_code=400, detail="Unsupported file format")

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
