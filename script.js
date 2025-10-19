// State management
let crops = [];
let currentCropId = null;
let cropToDelete = null;
let isEditMode = false;

// Initialize app
function init() {
    loadCrops();
    setupEventListeners();
    renderCrops();
}

// Load crops from localStorage
function loadCrops() {
    const stored = localStorage.getItem('crops');
    if (stored) {
        crops = JSON.parse(stored);
    } else {
        // Mock data
        crops = [
            {
                id: generateId(),
                name: 'Tomatoes',
                plantingDate: '2025-08-15',
                harvestDate: '2025-11-20',
                notes: 'Cherry tomatoes variety',
                status: 'Growing'
            },
            {
                id: generateId(),
                name: 'Corn',
                plantingDate: '2025-07-10',
                harvestDate: '2025-10-25',
                notes: 'Sweet corn',
                status: 'Ready'
            },
            {
                id: generateId(),
                name: 'Lettuce',
                plantingDate: '2025-06-01',
                harvestDate: '2025-09-15',
                notes: 'Butterhead lettuce',
                status: 'Harvested'
            },
            {
                id: generateId(),
                name: 'Carrots',
                plantingDate: '2025-08-20',
                harvestDate: '2025-12-10',
                notes: 'Orange variety',
                status: 'Growing'
            },
            {
                id: generateId(),
                name: 'Potatoes',
                plantingDate: '2025-07-05',
                harvestDate: '2025-11-01',
                notes: 'Russet potatoes',
                status: 'Ready'
            }
        ];
        saveCrops();
    }
}

// Save crops to localStorage
function saveCrops() {
    localStorage.setItem('crops', JSON.stringify(crops));
}

// Generate unique ID
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// Setup event listeners
function setupEventListeners() {
    document.getElementById('addCropBtn').addEventListener('click', openAddModal);
    document.getElementById('cropForm').addEventListener('submit', handleFormSubmit);
    document.getElementById('searchInput').addEventListener('input', handleSearch);
}

// Render crops list
function renderCrops(filter = '') {
    const listView = document.getElementById('listView');
    const filteredCrops = crops.filter(crop => 
        crop.name.toLowerCase().includes(filter.toLowerCase())
    );

    if (filteredCrops.length === 0) {
        listView.innerHTML = `
            <div class="empty-state">
                <div style="font-size: 60px;">🌱</div>
                <h3>No crops found</h3>
                <p>Start by adding your first crop!</p>
            </div>
        `;
        return;
    }

    listView.innerHTML = filteredCrops.map(crop => `
        <div class="crop-card ${crop.status.toLowerCase()}" onclick="showCropDetail('${crop.id}')">
            <h3>${crop.name}</h3>
            <div class="crop-info">📅 Planted: ${formatDate(crop.plantingDate)}</div>
            <div class="crop-info">🌾 Harvest: ${formatDate(crop.harvestDate)}</div>
            <span class="status-badge">${crop.status}</span>
        </div>
    `).join('');
}

// Format date
function formatDate(dateStr) {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

// Show crop detail
function showCropDetail(id) {
    const crop = crops.find(c => c.id === id);
    if (!crop) return;

    currentCropId = id;
    document.getElementById('listView').style.display = 'none';
    const detailView = document.getElementById('detailView');
    detailView.style.display = 'block';

    detailView.innerHTML = `
        <div class="detail-view">
            <div class="detail-header">
                <h2>${crop.name}</h2>
                <button class="back-btn" onclick="showListView()">← Back</button>
            </div>
            <div class="detail-info">
                <div class="detail-info-item">
                    <strong>Status:</strong> 
                    <span class="status-badge">${crop.status}</span>
                </div>
                <div class="detail-info-item">
                    <strong>Planting Date:</strong> ${formatDate(crop.plantingDate)}
                </div>
                <div class="detail-info-item">
                    <strong>Harvest Date:</strong> ${formatDate(crop.harvestDate)}
                </div>
                <div class="detail-info-item">
                    <strong>Notes:</strong> ${crop.notes || 'No notes'}
                </div>
            </div>
            <div class="btn-group">
                <button class="btn btn-primary" onclick="openEditModal('${crop.id}')">✏️ Edit</button>
                <button class="btn btn-secondary" onclick="updateStatus('${crop.id}')">🔄 Update Status</button>
                <button class="btn btn-danger" onclick="openDeleteModal('${crop.id}')">🗑️ Delete</button>
            </div>
        </div>
    `;
}

// Show list view
function showListView() {
    document.getElementById('detailView').style.display = 'none';
    document.getElementById('listView').style.display = 'grid';
    currentCropId = null;
}

// Open add modal
function openAddModal() {
    isEditMode = false;
    document.getElementById('modalTitle').textContent = 'Add New Crop';
    document.getElementById('cropForm').reset();
    clearErrors();
    document.getElementById('cropModal').classList.add('active');
}

// Open edit modal
function openEditModal(id) {
    isEditMode = true;
    currentCropId = id;
    const crop = crops.find(c => c.id === id);
    
    document.getElementById('modalTitle').textContent = 'Edit Crop';
    document.getElementById('cropName').value = crop.name;
    document.getElementById('plantingDate').value = crop.plantingDate;
    document.getElementById('harvestDate').value = crop.harvestDate;
    document.getElementById('cropStatus').value = crop.status;
    document.getElementById('cropNotes').value = crop.notes;
    
    clearErrors();
    document.getElementById('cropModal').classList.add('active');
}

// Close modal
function closeModal() {
    document.getElementById('cropModal').classList.remove('active');
    document.getElementById('cropForm').reset();
    clearErrors();
}

// Clear errors
function clearErrors() {
    document.getElementById('nameError').textContent = '';
    document.getElementById('plantingError').textContent = '';
    document.getElementById('harvestError').textContent = '';
}

// Handle form submit
function handleFormSubmit(e) {
    e.preventDefault();
    clearErrors();

    const name = document.getElementById('cropName').value.trim();
    const plantingDate = document.getElementById('plantingDate').value;
    const harvestDate = document.getElementById('harvestDate').value;
    const status = document.getElementById('cropStatus').value;
    const notes = document.getElementById('cropNotes').value.trim();

    // Validation
    let hasError = false;

    if (!name) {
        document.getElementById('nameError').textContent = 'Crop name is required';
        hasError = true;
    }

    if (!plantingDate) {
        document.getElementById('plantingError').textContent = 'Planting date is required';
        hasError = true;
    }

    if (!harvestDate) {
        document.getElementById('harvestError').textContent = 'Harvest date is required';
        hasError = true;
    }

    if (plantingDate && harvestDate && new Date(plantingDate) >= new Date(harvestDate)) {
        document.getElementById('harvestError').textContent = 'Harvest date must be after planting date';
        hasError = true;
    }

    if (hasError) return;

    // Save crop
    if (isEditMode) {
        const index = crops.findIndex(c => c.id === currentCropId);
        crops[index] = {
            ...crops[index],
            name,
            plantingDate,
            harvestDate,
            status,
            notes
        };
        showNotification('Crop updated successfully!');
    } else {
        crops.push({
            id: generateId(),
            name,
            plantingDate,
            harvestDate,
            status,
            notes
        });
        showNotification('Crop added successfully!');
    }

    saveCrops();
    closeModal();
    
    if (document.getElementById('detailView').style.display === 'block') {
        showCropDetail(currentCropId);
    } else {
        renderCrops();
    }
}

// Update status
function updateStatus(id) {
    const crop = crops.find(c => c.id === id);
    const statuses = ['Growing', 'Ready', 'Harvested'];
    const currentIndex = statuses.indexOf(crop.status);
    const nextIndex = (currentIndex + 1) % statuses.length;
    
    crop.status = statuses[nextIndex];
    saveCrops();
    showCropDetail(id);
    showNotification('Status updated!');
}

// Open delete modal
function openDeleteModal(id) {
    cropToDelete = id;
    document.getElementById('deleteModal').classList.add('active');
}

// Close delete modal
function closeDeleteModal() {
    document.getElementById('deleteModal').classList.remove('active');
    cropToDelete = null;
}

// Confirm delete
function confirmDelete() {
    if (cropToDelete) {
        crops = crops.filter(c => c.id !== cropToDelete);
        saveCrops();
        closeDeleteModal();
        showListView();
        renderCrops();
        showNotification('Crop deleted successfully!');
    }
}

// Handle search
function handleSearch(e) {
    renderCrops(e.target.value);
}

// Show notification
function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    document.body.appendChild(notification);

    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// Initialize app on load
window.addEventListener('DOMContentLoaded', init);