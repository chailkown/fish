from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, HTMLResponse
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
import requests
import os
from dotenv import load_dotenv
import io
import base64
from PIL import Image
import json

# .env 파일 로드
load_dotenv('.env')

app = FastAPI(title="물고기 분류 AI API", version="1.0.0")

# 정적 파일 서빙 설정
app.mount("/static", StaticFiles(directory="../frontend"), name="static")

# CORS 설정
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # 프로덕션에서는 특정 도메인으로 제한
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Hugging Face API 키
API_KEY = os.getenv("API_KEY")
if not API_KEY:
    raise ValueError("API_KEY가 .env 파일에 설정되지 않았습니다.")

# Hugging Face API 엔드포인트 (물고기 분류 모델)
API_URL = "https://api-inference.huggingface.co/models/microsoft/resnet-50"

headers = {"Authorization": f"Bearer {API_KEY}"}

@app.get("/", response_class=HTMLResponse)
async def root():
    with open("../frontend/index.html", "r", encoding="utf-8") as f:
        html_content = f.read()
    return HTMLResponse(content=html_content)

@app.post("/analyze-fish")
async def analyze_fish(image: UploadFile = File(...)):
    """
    업로드된 이미지를 분석하여 물고기 종류를 분류합니다.
    """
    try:
        # 이미지 파일 검증
        if not image.content_type.startswith('image/'):
            raise HTTPException(status_code=400, detail="이미지 파일만 업로드 가능합니다.")
        
        # 이미지 읽기
        image_data = await image.read()
        
        # 이미지 크기 제한 (10MB)
        if len(image_data) > 10 * 1024 * 1024:
            raise HTTPException(status_code=400, detail="이미지 크기는 10MB 이하여야 합니다.")
        
        # PIL을 사용하여 이미지 검증 및 리사이즈
        try:
            img = Image.open(io.BytesIO(image_data))
            img = img.convert('RGB')  # RGB로 변환
            
            # 이미지 리사이즈 (API 요구사항에 맞게)
            max_size = 224
            img.thumbnail((max_size, max_size), Image.Resampling.LANCZOS)
            
            # 이미지를 바이트로 변환
            img_byte_arr = io.BytesIO()
            img.save(img_byte_arr, format='JPEG', quality=85)
            img_byte_arr = img_byte_arr.getvalue()
            
        except Exception as e:
            raise HTTPException(status_code=400, detail=f"이미지 처리 중 오류가 발생했습니다: {str(e)}")
        
        # Hugging Face API 호출
        try:
            print(f"API 호출 시작: {API_URL}")
            # 이미지를 base64로 인코딩
            import base64
            img_base64 = base64.b64encode(img_byte_arr).decode('utf-8')
            
            response = requests.post(
                API_URL,
                headers=headers,
                json={"inputs": img_base64},
                timeout=30  # 30초 타임아웃
            )
            
            if response.status_code != 200:
                error_detail = f"Hugging Face API 오류: {response.status_code}"
                if response.text:
                    error_detail += f" - 응답: {response.text}"
                print(f"API 오류: {error_detail}")
                raise HTTPException(status_code=500, detail=error_detail)
            
            result = response.json()
            
            # 결과 처리
            if isinstance(result, list) and len(result) > 0:
                # 가장 높은 신뢰도를 가진 결과 선택
                best_result = max(result, key=lambda x: x.get('score', 0))
                
                fish_name = best_result.get('label', '알 수 없는 물고기')
                confidence = best_result.get('score', 0)
                
                return {
                    "fish_name": fish_name,
                    "confidence": confidence,
                    "all_predictions": result[:5]  # 상위 5개 결과
                }
            else:
                raise HTTPException(status_code=500, detail="API 응답 형식이 올바르지 않습니다.")
                
        except requests.exceptions.RequestException as e:
            print(f"API 요청 예외: {str(e)}")
            raise HTTPException(status_code=500, detail=f"API 요청 중 오류가 발생했습니다: {str(e)}")
            
    except HTTPException:
        raise
    except Exception as e:
        print(f"서버 예외: {str(e)}")
        raise HTTPException(status_code=500, detail=f"서버 오류가 발생했습니다: {str(e)}")

@app.get("/health")
async def health_check():
    """헬스 체크 엔드포인트"""
    return {"status": "healthy", "api_key_configured": bool(API_KEY)}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000) 