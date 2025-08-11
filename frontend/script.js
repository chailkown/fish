document.addEventListener('DOMContentLoaded', function() {
    const uploadArea = document.getElementById('uploadArea');
    const fileInput = document.getElementById('fileInput');
    const analysisSection = document.getElementById('analysisSection');
    const previewImage = document.getElementById('previewImage');
    const resultSection = document.getElementById('resultSection');
    const fishName = document.getElementById('fishName');
    const confidence = document.getElementById('confidence');
    const confidenceFill = document.getElementById('confidenceFill');
    const loading = document.getElementById('loading');
    const analyzeAgainBtn = document.getElementById('analyzeAgainBtn');

    let selectedFile = null;

    // 파일 업로드 영역 클릭 이벤트
    uploadArea.addEventListener('click', () => {
        fileInput.click();
    });

    // 파일 선택 이벤트
    fileInput.addEventListener('change', handleFileSelect);

    // 드래그 앤 드롭 이벤트
    uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.classList.add('dragover');
    });

    uploadArea.addEventListener('dragleave', () => {
        uploadArea.classList.remove('dragover');
    });

    uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadArea.classList.remove('dragover');
        
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            handleFile(files[0]);
        }
    });

    // 파일 선택 처리
    function handleFileSelect(e) {
        const file = e.target.files[0];
        if (file) {
            handleFile(file);
        }
    }

    // 파일 처리
    function handleFile(file) {
        if (!file.type.startsWith('image/')) {
            showError('이미지 파일만 업로드 가능합니다.');
            return;
        }

        selectedFile = file;
        
        const reader = new FileReader();
        reader.onload = function(e) {
            previewImage.src = e.target.result;
            
            // 업로드 섹션 숨기고 분석 섹션 표시
            uploadArea.parentElement.style.display = 'none';
            analysisSection.style.display = 'block';
            resultSection.style.display = 'none';
            
            // 자동으로 분석 시작
            setTimeout(() => {
                analyzeImage();
            }, 500);
        };
        reader.readAsDataURL(file);
    }

    // 이미지 분석
    async function analyzeImage() {
        try {
            // 로딩 상태 표시
            loading.style.display = 'block';

            const formData = new FormData();
            formData.append('image', selectedFile);

            const response = await fetch('http://localhost:8000/analyze-fish', {
                method: 'POST',
                body: formData
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const result = await response.json();
            
            // 결과 표시
            displayResult(result);
            
        } catch (error) {
            console.error('Error:', error);
            showError('이미지 분석 중 오류가 발생했습니다. 다시 시도해주세요.');
            resetToUpload();
        }
    }

    // 결과 표시
    function displayResult(result) {
        // 분석 섹션 숨기고 결과 섹션 표시
        analysisSection.style.display = 'none';
        resultSection.style.display = 'block';
        
        // 결과 업데이트
        fishName.textContent = result.fish_name;
        const confidencePercent = (result.confidence * 100).toFixed(1);
        confidence.textContent = `신뢰도: ${confidencePercent}%`;
        
        // 신뢰도 바 애니메이션
        setTimeout(() => {
            confidenceFill.style.width = `${confidencePercent}%`;
        }, 100);
    }

    // 다시 분석하기 버튼 클릭 이벤트
    analyzeAgainBtn.addEventListener('click', () => {
        resetToUpload();
    });

    // 업로드 상태로 리셋
    function resetToUpload() {
        uploadArea.parentElement.style.display = 'block';
        analysisSection.style.display = 'none';
        resultSection.style.display = 'none';
        confidenceFill.style.width = '0%';
        fileInput.value = '';
        selectedFile = null;
    }

    // 에러 표시
    function showError(message) {
        // 기존 에러 메시지 제거
        const existingError = document.querySelector('.error');
        if (existingError) {
            existingError.remove();
        }

        const errorDiv = document.createElement('div');
        errorDiv.className = 'error';
        errorDiv.textContent = message;
        
        const container = document.querySelector('.container');
        container.appendChild(errorDiv);

        // 5초 후 에러 메시지 제거
        setTimeout(() => {
            errorDiv.remove();
        }, 5000);
    }
}); 