# 🐟 물고기 분류 AI 앱

AI를 활용한 물고기 이미지 분류 웹 애플리케이션 및 모바일 앱입니다.

## ✨ 주요 기능

- 📸 **이미지 업로드**: 갤러리에서 이미지 선택 또는 카메라로 촬영
- 🤖 **AI 분석**: Hugging Face API를 활용한 물고기 이미지 분류
- 📱 **크로스 플랫폼**: 웹 브라우저 및 React Native 모바일 앱 지원
- 📊 **결과 표시**: 분류 결과와 신뢰도 시각화

## 🏗️ 프로젝트 구조

```
test/
├── backend/                 # FastAPI 백엔드 서버
│   ├── main.py             # 메인 서버 파일
│   ├── requirements.txt    # Python 의존성
│   └── .env               # 환경 변수 (API 키)
├── frontend/               # 웹 프론트엔드
│   ├── index.html         # 메인 HTML
│   ├── style.css          # 스타일시트
│   └── script.js          # JavaScript 로직
├── FishClassifierApp/      # React Native 모바일 앱
│   ├── App.tsx            # 메인 앱 컴포넌트
│   ├── android/           # Android 네이티브 코드
│   └── ios/               # iOS 네이티브 코드
└── README.md               # 프로젝트 설명서
```

## 🚀 설치 및 실행

### 백엔드 서버 실행

1. **가상환경 생성 및 활성화**
```bash
cd backend
python -m venv venv
venv\Scripts\Activate.ps1  # Windows
source venv/bin/activate    # macOS/Linux
```

2. **의존성 설치**
```bash
pip install -r requirements.txt
```

3. **환경 변수 설정**
```bash
# .env 파일 생성
API_KEY="your_huggingface_api_key_here"
```

4. **서버 실행**
```bash
python main.py
```

서버는 `http://localhost:8000`에서 실행됩니다.

### 웹 프론트엔드

브라우저에서 `http://localhost:8000`에 접속하면 웹 인터페이스를 사용할 수 있습니다.

### 모바일 앱 빌드

1. **의존성 설치**
```bash
cd FishClassifierApp
npm install
```

2. **Android APK 빌드**
```bash
cd android
.\gradlew assembleRelease
```

생성된 APK는 `android/app/build/outputs/apk/release/app-release.apk`에 위치합니다.

## 🔧 기술 스택

### 백엔드
- **FastAPI**: Python 웹 프레임워크
- **Hugging Face API**: AI 모델 추론
- **Pillow**: 이미지 처리
- **Uvicorn**: ASGI 서버

### 프론트엔드
- **HTML/CSS/JavaScript**: 웹 인터페이스
- **React Native**: 모바일 앱
- **Axios**: HTTP 클라이언트

### AI/ML
- **Microsoft ResNet-50**: 이미지 분류 모델
- **Hugging Face Inference API**: 클라우드 AI 서비스

## 📱 모바일 앱 권한

- **카메라**: 사진 촬영
- **저장소**: 갤러리 접근
- **인터넷**: 백엔드 서버 통신

## 🌐 API 엔드포인트

- `GET /`: 메인 페이지
- `POST /analyze-fish`: 물고기 이미지 분석
- `GET /static/{file}`: 정적 파일 서빙

## ⚠️ 주의사항

- `.env` 파일에 API 키를 저장하세요 (Git에 업로드하지 마세요)
- 모바일 앱에서 실제 기기 사용 시 서버 IP 주소를 변경해야 합니다
- 에뮬레이터에서는 `10.0.2.2:8000`을 사용합니다

## 📄 라이선스

이 프로젝트는 MIT 라이선스 하에 배포됩니다.

## 🤝 기여

버그 리포트, 기능 제안, 풀 리퀘스트를 환영합니다! 