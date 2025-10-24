// DOM Elements
const navLinks = document.querySelectorAll('.nav-link');
const pages = document.querySelectorAll('.page');
const uploadArea = document.getElementById('uploadArea');
const dropZone = document.getElementById('dropZone');
const fileInput = document.getElementById('fileInput');
const uploadBtn = document.getElementById('uploadBtn');
const downloadBtn = document.getElementById('downloadBtn');
const analysisControls = document.querySelectorAll('.control-btn');
const exampleImages = document.querySelectorAll('.example-image');

// State management
let currentPage = 'home';
let uploadedImage = null;
let analysisResult = null;
let history = [];

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    initializeNavigation();
    initializeUpload();
    initializeControls();
    loadHistory();
});

// Navigation functionality
function initializeNavigation() {
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const page = link.dataset.page;
            switchPage(page);
        });
    });
}

function switchPage(page) {
    // Update active nav link
    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.dataset.page === page) {
            link.classList.add('active');
        }
    });
    
    // Update active page
    pages.forEach(p => {
        p.classList.remove('active');
        if (p.id === `${page}-page`) {
            p.classList.add('active');
        }
    });
    
    currentPage = page;
}

// Upload functionality
function initializeUpload() {
    // Upload button click
    uploadBtn.addEventListener('click', () => {
        fileInput.click();
    });
    
    // File input change
    fileInput.addEventListener('change', handleFileSelect);
    
    // Drag and drop
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        dropZone.addEventListener(eventName, preventDefaults, false);
        document.body.addEventListener(eventName, preventDefaults, false);
    });
    
    ['dragenter', 'dragover'].forEach(eventName => {
        dropZone.addEventListener(eventName, highlight, false);
    });
    
    ['dragleave', 'drop'].forEach(eventName => {
        dropZone.addEventListener(eventName, unhighlight, false);
    });
    
    dropZone.addEventListener('drop', handleDrop, false);
    
    // Example image clicks
    exampleImages.forEach(img => {
        img.addEventListener('click', () => {
            const imageSrc = getExampleImageData(img.dataset.src);
            processImage(imageSrc);
        });
    });
}

function preventDefaults(e) {
    e.preventDefault();
    e.stopPropagation();
}

function highlight(e) {
    uploadArea.classList.add('drag-over');
}

function unhighlight(e) {
    uploadArea.classList.remove('drag-over');
}

function handleDrop(e) {
    const dt = e.dataTransfer;
    const files = dt.files;
    
    if (files.length > 0) {
        handleFileSelect({ target: { files: files } });
    }
}

function handleFileSelect(e) {
    const files = e.target.files;
    
    if (files.length > 0) {
        const file = files[0];
        
        // Validate file type
        if (!file.type.startsWith('image/')) {
            alert('Please select a valid image file.');
            return;
        }
        
        // Validate file size (max 10MB)
        if (file.size > 10 * 1024 * 1024) {
            alert('File size must be less than 10MB.');
            return;
        }
        
        const reader = new FileReader();
        reader.onload = function(e) {
            processImage(e.target.result);
        };
        reader.readAsDataURL(file);
    }
}

function processImage(imageSrc) {
    // Show loading state
    showLoadingState();
    
    // Simulate processing time
    setTimeout(() => {
        // Generate mock analysis result
        analysisResult = generateAnalysisResult();
        
        // Update display
        displayResults(imageSrc, analysisResult);
        
        // Add to history
        addToHistory({
            id: Date.now(),
            image: imageSrc,
            result: analysisResult,
            timestamp: new Date().toLocaleString()
        });
        
        // Switch to results page
        switchPage('results');
    }, 2000);
}

function showLoadingState() {
    const originalImage = document.getElementById('originalImage');
    const analyzedImage = document.getElementById('analyzedImage');
    
    // Set original image
    originalImage.style.backgroundImage = `url(${uploadedImage})`;
    
    // Show loading on analyzed image
    analyzedImage.innerHTML = '<div class="loading" style="margin: 120px auto;"></div>';
}

function displayResults(imageSrc, result) {
    const originalImage = document.getElementById('originalImage');
    const analyzedImage = document.getElementById('analyzedImage');
    
    // Set original image
    originalImage.style.backgroundImage = `url(${imageSrc})`;
    
    // Set analyzed image with result visualization
    if (result.isReal) {
        analyzedImage.style.backgroundImage = `url(${imageSrc})`;
        analyzedImage.style.filter = 'hue-rotate(120deg) brightness(1.1)';
    } else {
        analyzedImage.style.backgroundImage = `url(${imageSrc})`;
        analyzedImage.style.filter = 'hue-rotate(0deg) brightness(0.8) contrast(1.2)';
    }
    
    // Add result overlay
    const resultOverlay = document.createElement('div');
    resultOverlay.style.cssText = `
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: ${result.isReal ? 'rgba(76, 175, 80, 0.9)' : 'rgba(244, 67, 54, 0.9)'};
        color: white;
        padding: 1rem 2rem;
        border-radius: 0.5rem;
        font-weight: bold;
        font-size: 1.2rem;
        text-align: center;
    `;
    resultOverlay.innerHTML = `
        <div>${result.isReal ? '✓ REAL' : '✗ FAKE'}</div>
        <div style="font-size: 0.8rem; opacity: 0.8; margin-top: 0.5rem;">
            Confidence: ${(result.confidence * 100).toFixed(1)}%
        </div>
    `;
    
    analyzedImage.style.position = 'relative';
    analyzedImage.appendChild(resultOverlay);
}

function generateAnalysisResult() {
    // Simulate AI analysis with realistic results
    const isReal = Math.random() > 0.3; // 70% chance of being real
    const confidence = isReal ? 
        (0.7 + Math.random() * 0.25) : // 70-95% for real
        (0.6 + Math.random() * 0.35);  // 60-95% for fake
    
    return {
        isReal: isReal,
        confidence: confidence,
        analysis: isReal ? 
            'This image appears to be authentic. No signs of manipulation detected.' :
            'This image shows signs of digital manipulation or deepfake generation.',
        timestamp: new Date().toISOString()
    };
}

// Controls functionality
function initializeControls() {
    downloadBtn.addEventListener('click', downloadResult);
    
    analysisControls.forEach(btn => {
        btn.addEventListener('click', () => {
            const action = btn.id.replace('Btn', '');
            handleControlAction(action);
        });
    });
}

function handleControlAction(action) {
    switch(action) {
        case 'zoom':
            // Toggle zoom functionality
            const analyzedImage = document.getElementById('analyzedImage');
            const currentZoom = analyzedImage.style.transform.match(/scale\(([^)]+)\)/);
            const currentScale = currentZoom ? parseFloat(currentZoom[1]) : 1;
            const newScale = currentScale > 1 ? 1 : 1.5;
            analyzedImage.style.transform = `scale(${newScale})`;
            analyzedImage.style.transformOrigin = 'center center';
            break;
            
        case 'undo':
            console.log('Undo action');
            // Placeholder for undo functionality
            break;
            
        case 'redo':
            console.log('Redo action');
            // Placeholder for redo functionality
            break;
    }
}

function downloadResult() {
    if (!analysisResult) return;
    
    // Create a result report
    const report = {
        timestamp: new Date().toISOString(),
        result: analysisResult,
        analysisTime: new Date().toLocaleString()
    };
    
    const reportText = `
TrustEye Analysis Report
========================

Analysis Date: ${report.analysisTime}
Image Status: ${analysisResult.isReal ? 'REAL' : 'FAKE'}
Confidence Level: ${(analysisResult.confidence * 100).toFixed(1)}%

Detailed Analysis:
${analysisResult.analysis}

---
Generated by TrustEye Deepfake Detection
    `;
    
    // Create and download file
    const blob = new Blob([reportText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `trusteye-analysis-${Date.now()}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

// History functionality
function addToHistory(item) {
    history.unshift(item);
    
    // Keep only last 20 items
    if (history.length > 20) {
        history = history.slice(0, 20);
    }
    
    saveHistory();
    updateHistoryDisplay();
}

function saveHistory() {
    localStorage.setItem('trusteye-history', JSON.stringify(history));
}

function loadHistory() {
    const saved = localStorage.getItem('trusteye-history');
    if (saved) {
        history = JSON.parse(saved);
        updateHistoryDisplay();
    }
}

function updateHistoryDisplay() {
    const historyList = document.getElementById('historyList');
    
    if (history.length === 0) {
        historyList.innerHTML = '<p class="no-history">No analysis history yet. Upload an image to get started!</p>';
        return;
    }
    
    historyList.innerHTML = history.map(item => `
        <div class="history-item">
            <div class="history-info">
                <div class="history-thumbnail" style="background-image: url(${item.image});"></div>
                <div class="history-details">
                    <h4>${item.result.isReal ? 'REAL Image' : 'FAKE Image'}</h4>
                    <p>Confidence: ${(item.result.confidence * 100).toFixed(1)}%</p>
                    <p>${item.timestamp}</p>
                </div>
            </div>
            <div class="history-actions">
                <button class="control-btn" onclick="viewHistoryItem(${item.id})" title="View Details">
                    <svg viewBox="0 0 24 24" fill="currentColor" width="16" height="16">
                        <path d="M12,4.5C7,4.5 2.73,7.61 1,12C2.73,16.39 7,19.5 12,19.5C17,19.5 21.27,16.39 23,12C21.27,7.61 17,4.5 12,4.5M12,17C9.24,17 7,14.76 7,12C7,9.24 9.24,7 12,7C14.76,7 17,9.24 17,12C17,14.76 14.76,17 12,17M12,9C10.34,9 9,10.34 9,12C9,13.66 10.34,15 12,15C13.66,15 15,13.66 15,12C15,10.34 13.66,9 12,9Z"/>
                    </svg>
                </button>
            </div>
        </div>
    `).join('');
}

// Example image data
function getExampleImageData(exampleType) {
    // Generate gradient examples as data URLs
    const gradients = {
        'example1.jpg': 'linear-gradient(45deg, #ff6b6b, #4ecdc4)',
        'example2.jpg': 'linear-gradient(45deg, #667eea, #764ba2)',
        'example3.jpg': 'linear-gradient(45deg, #f093fb, #f5576c)'
    };
    
    // Create canvas for example image
    const canvas = document.createElement('canvas');
    canvas.width = 400;
    canvas.height = 400;
    const ctx = canvas.getContext('2d');
    
    // Apply gradient
    const gradient = ctx.createLinearGradient(0, 0, 400, 400);
    const [color1, color2] = gradients[exampleType].match(/#[a-f0-9]{6}/gi);
    gradient.addColorStop(0, color1);
    gradient.addColorStop(1, color2);
    
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 400, 400);
    
    // Add some pattern to make it look more like a photo
    for (let i = 0; i < 50; i++) {
        ctx.fillStyle = `rgba(255, 255, 255, ${Math.random() * 0.1})`;
        ctx.beginPath();
        ctx.arc(
            Math.random() * 400,
            Math.random() * 400,
            Math.random() * 10,
            0,
            Math.PI * 2
        );
        ctx.fill();
    }
    
    return canvas.toDataURL();
}

// View history item
function viewHistoryItem(id) {
    const item = history.find(h => h.id === id);
    if (item) {
        displayResults(item.image, item.result);
        switchPage('results');
    }
}

// Login functionality (placeholder)
document.querySelector('.login-btn').addEventListener('click', () => {
    alert('Login functionality would be implemented here. This is a demo version.');
});

// Export functions for global access
window.viewHistoryItem = viewHistoryItem;