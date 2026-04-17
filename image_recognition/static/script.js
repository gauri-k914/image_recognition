document.addEventListener('DOMContentLoaded', function() {
    const uploadArea = document.getElementById('uploadArea');
    const imageInput = document.getElementById('imageInput');
    const imagePreview = document.getElementById('imagePreview');
    const previewImg = document.getElementById('previewImg');
    const removeImage = document.getElementById('removeImage');
    const predictBtn = document.getElementById('predictBtn');
    const results = document.getElementById('results');
    const predictionsList = document.getElementById('predictionsList');
    const fileInputLabel = document.getElementById('fileInputLabel');
    const loading = document.getElementById('loading'); // ✅ FIX

    // Click upload
    uploadArea.addEventListener('click', () => imageInput.click());
    fileInputLabel.addEventListener('click', () => imageInput.click());

    // Prevent default drag behavior
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        uploadArea.addEventListener(eventName, preventDefaults, false);
    });

    function preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }

    // Highlight on drag
    ['dragenter', 'dragover'].forEach(eventName => {
        uploadArea.addEventListener(eventName, () => {
            uploadArea.classList.add('highlight');
        }, false);
    });

    ['dragleave', 'drop'].forEach(eventName => {
        uploadArea.addEventListener(eventName, () => {
            uploadArea.classList.remove('highlight');
        }, false);
    });

    // Handle drop
    uploadArea.addEventListener('drop', (e) => {
        const files = e.dataTransfer.files;
        handleFiles(files);
    });

    // File input change
    imageInput.addEventListener('change', (e) => {
        handleFiles(e.target.files);
    });

    function handleFiles(files) {
        if (files.length > 0) {
            const file = files[0];

            if (!file.type.startsWith('image/')) {
                alert("Please upload a valid image!");
                return;
            }

            const reader = new FileReader();
            reader.onload = (e) => {
                previewImg.src = e.target.result;
                imagePreview.style.display = 'block';
                uploadArea.style.display = 'none';
                predictBtn.disabled = false;
            };
            reader.readAsDataURL(file);
        }
    }

    // Remove image
    removeImage.addEventListener('click', () => {
        imagePreview.style.display = 'none';
        uploadArea.style.display = 'block';
        predictBtn.disabled = true;
        results.style.display = 'none';
        imageInput.value = '';
    });

    // Predict
    predictBtn.addEventListener('click', async () => {
        const file = imageInput.files[0];
        if (!file) return;

        showLoading(true);

        const formData = new FormData();
        formData.append('image', file);

        try {
            const response = await fetch('/predict', {
                method: 'POST',
                body: formData
            });

            const data = await response.json();

            if (data.success) {
                displayResults(data.predictions);
            } else {
                alert('Error: ' + data.error);
            }

        } catch (error) {
            alert('Prediction failed: ' + error.message);
        } finally {
            showLoading(false);
        }
    });

    // Display results
    function displayResults(predictions) {
        predictionsList.innerHTML = '';
        results.style.display = 'block';

        predictions.forEach(pred => {
            if (pred.error) {
                predictionsList.innerHTML = `<p style="color: red;">Error: ${pred.error}</p>`;
                return;
            }

            const item = document.createElement('div');
            item.className = 'prediction-item';

            item.innerHTML = `
                <div style="display:flex; justify-content:space-between;">
                    <strong>#${pred.rank} ${pred.label}</strong>
                    <span>${pred.confidence.toFixed(1)}%</span>
                </div>
                <div class="confidence-bar">
                    <div class="confidence-fill" style="width:${pred.confidence}%"></div>
                </div>
            `;

            predictionsList.appendChild(item);
        });
    }

    // Loading function (FIXED)
    function showLoading(show) {
        if (show) {
            loading.style.display = 'block';
            predictBtn.disabled = true;
            predictBtn.textContent = 'Analyzing...';
        } else {
            loading.style.display = 'none';
            predictBtn.disabled = false;
            predictBtn.textContent = 'Predict Objects';
        }
    }
});