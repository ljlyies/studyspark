const uploadArea = document.getElementById('upload-area');
const fileInput = document.getElementById('file-input');
const browseBtn = document.getElementById('browse-btn');
const uploadBtn = document.getElementById('upload-btn');
const pdfList = document.getElementById('pdf-list');
const guideList = document.getElementById('guide-list');
const cheatList = document.getElementById('cheat-list');
const practiceList = document.getElementById('practice-list');

let selectedFiles = [];

// Load resources from localStorage on page load
window.addEventListener('DOMContentLoaded', () => {
  loadResources();
});

// Browse button click
browseBtn.addEventListener('click', () => {
  fileInput.click();
});

// File input change
fileInput.addEventListener('change', (e) => {
  selectedFiles = Array.from(e.target.files);
  uploadBtn.disabled = selectedFiles.length === 0;
  if (selectedFiles.length > 0) {
    uploadBtn.textContent = `Upload ${selectedFiles.length} file(s)`;
  }
});

// Upload area drag and drop
uploadArea.addEventListener('dragover', (e) => {
  e.preventDefault();
  uploadArea.style.borderColor = 'var(--accent)';
  uploadArea.style.backgroundColor = 'rgba(85, 212, 178, 0.08)';
});

uploadArea.addEventListener('dragleave', () => {
  uploadArea.style.borderColor = '';
  uploadArea.style.backgroundColor = '';
});

uploadArea.addEventListener('drop', (e) => {
  e.preventDefault();
  uploadArea.style.borderColor = '';
  uploadArea.style.backgroundColor = '';
  selectedFiles = Array.from(e.dataTransfer.files);
  uploadBtn.disabled = selectedFiles.length === 0;
  if (selectedFiles.length > 0) {
    uploadBtn.textContent = `Upload ${selectedFiles.length} file(s)`;
  }
});

// Upload button click
uploadBtn.addEventListener('click', () => {
  if (selectedFiles.length === 0) return;

  selectedFiles.forEach((file) => {
    const category = getFileCategory(file.name);
    const resource = {
      name: file.name,
      size: (file.size / 1024).toFixed(1) + ' KB',
      type: file.type,
      category: category,
      uploadedAt: new Date().toLocaleString()
    };

    // Get existing resources from localStorage
    let resources = JSON.parse(localStorage.getItem('studyResources')) || [];
    resources.push(resource);
    localStorage.setItem('studyResources', JSON.stringify(resources));
  });

  selectedFiles = [];
  fileInput.value = '';
  uploadBtn.disabled = true;
  uploadBtn.textContent = 'Upload Documents';
  loadResources();
});

function getFileCategory(filename) {
  const lower = filename.toLowerCase();
  if (lower.includes('cheat')) return 'cheat';
  if (lower.includes('guide') || lower.includes('study')) return 'guide';
  if (lower.includes('practice') || lower.includes('question') || lower.includes('quiz')) return 'practice';
  return 'pdf';
}

function loadResources() {
  const resources = JSON.parse(localStorage.getItem('studyResources')) || [];

  const pdfResources = resources.filter((r) => r.category === 'pdf');
  const guideResources = resources.filter((r) => r.category === 'guide');
  const cheatResources = resources.filter((r) => r.category === 'cheat');
  const practiceResources = resources.filter((r) => r.category === 'practice');

  renderResources(pdfList, pdfResources);
  renderResources(guideList, guideResources);
  renderResources(cheatList, cheatResources);
  renderResources(practiceList, practiceResources);
}

function renderResources(container, resources) {
  if (resources.length === 0) {
    container.innerHTML = '<p class="empty-state">No documents uploaded yet</p>';
    return;
  }

  container.innerHTML = resources
    .map(
      (resource, index) => `
    <div class="resource-item">
      <div class="resource-item-name" title="${resource.name}">
        ${resource.name}
        <span style="color: var(--muted); font-size: 0.85rem;">(${resource.size})</span>
      </div>
      <div class="resource-item-actions">
        <button class="resource-btn" onclick="deleteResource(${JSON.stringify(resource).replace(/"/g, '&quot;')})">Delete</button>
      </div>
    </div>
  `
    )
    .join('');
}

function deleteResource(resource) {
  let resources = JSON.parse(localStorage.getItem('studyResources')) || [];
  resources = resources.filter((r) => r.name !== resource.name || r.uploadedAt !== resource.uploadedAt);
  localStorage.setItem('studyResources', JSON.stringify(resources));
  loadResources();
}
