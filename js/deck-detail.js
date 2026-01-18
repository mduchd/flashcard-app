/* ========================================
   DECK-DETAIL.JS - QUẢN LÝ CHI TIẾT BỘ THẺ
   ======================================== */

let currentDeckId = null;
let currentDeck = null;

// ===== 1. MỞ TRANG DECK DETAIL =====
function openDeckDetail(setId) {
    const set = allSets.find(s => s.id === setId);
    if (!set) {
        showToast('Không tìm thấy bộ thẻ!', 'error');
        return;
    }
    
    currentDeckId = setId;
    currentDeck = set;
    
    // Update UI
    document.getElementById('deck-detail-title').textContent = set.name;
    document.getElementById('deck-detail-description').textContent = set.description;
    
    // Render cards list
    renderCardsList();
    
    // Show screen
    showScreen('deck-detail');
}

// ===== 2. RENDER DANH SÁCH THẺ =====
function renderCardsList(searchQuery = '') {
    const container = document.getElementById('cards-list');
    container.innerHTML = '';
    
    if (!currentDeck || !currentDeck.cards) {
        container.innerHTML = '<p class="empty-state">Chưa có thẻ nào. Hãy thêm thẻ đầu tiên!</p>';
        return;
    }
    
    // Filter cards by search query
    let cards = currentDeck.cards;
    if (searchQuery) {
        cards = cards.filter(card => 
            card.term.toLowerCase().includes(searchQuery.toLowerCase()) ||
            card.definition.toLowerCase().includes(searchQuery.toLowerCase())
        );
    }
    
    if (cards.length === 0) {
        container.innerHTML = '<p class="empty-state">Không tìm thấy kết quả nào!</p>';
        return;
    }
    
    // Render each card
    cards.forEach((card, index) => {
        const cardElement = createCardListItem(card, index);
        container.appendChild(cardElement);
    });
    
    // Reinitialize Lucide icons
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }
}

// ===== 3. TẠO CARD LIST ITEM =====
function createCardListItem(card, index) {
    const div = document.createElement('div');
    div.className = 'card-list-item';
    div.dataset.index = index;
    
    div.innerHTML = `
        <div class="card-list-number">${index + 1}</div>
        <div class="card-list-content">
            <div class="card-term">${card.term}</div>
            <div class="card-definition">${card.definition}</div>
        </div>
        <div class="card-list-actions">
            <button class="card-action-btn edit-card" data-index="${index}" title="Sửa">
                <i data-lucide="pencil"></i>
            </button>
            <button class="card-action-btn delete-card" data-index="${index}" title="Xóa">
                <i data-lucide="trash-2"></i>
            </button>
            <button class="card-action-btn reorder-card" data-index="${index}" title="Di chuyển" draggable="true">
                <i data-lucide="grip-vertical"></i>
            </button>
        </div>
    `;
    
    // Event listeners
    div.querySelector('.edit-card').addEventListener('click', () => editCard(index));
    div.querySelector('.delete-card').addEventListener('click', () => deleteCard(index));
    
    // Drag and drop for reordering
    const reorderBtn = div.querySelector('.reorder-card');
    reorderBtn.addEventListener('dragstart', handleDragStart);
    div.addEventListener('dragover', handleDragOver);
    div.addEventListener('drop', handleDrop);
    div.addEventListener('dragenter', handleDragEnter);
    div.addEventListener('dragleave', handleDragLeave);
    
    return div;
}

// ===== 4. DRAG AND DROP FOR REORDERING =====
let draggedIndex = null;

function handleDragStart(e) {
    draggedIndex = parseInt(this.dataset.index);
    e.dataTransfer.effectAllowed = 'move';
    this.closest('.card-list-item').classList.add('dragging');
}

function handleDragOver(e) {
    if (e.preventDefault) {
        e.preventDefault();
    }
    e.dataTransfer.dropEffect = 'move';
    return false;
}

function handleDragEnter(e) {
    if (this.classList.contains('card-list-item')) {
        this.classList.add('drag-over');
    }
}

function handleDragLeave(e) {
    if (this.classList.contains('card-list-item')) {
        this.classList.remove('drag-over');
    }
}

function handleDrop(e) {
    if (e.stopPropagation) {
        e.stopPropagation();
    }
    
    const dropIndex = parseInt(this.dataset.index);
    
    if (draggedIndex !== null && draggedIndex !== dropIndex) {
        // Reorder cards
        const card = currentDeck.cards.splice(draggedIndex, 1)[0];
        currentDeck.cards.splice(dropIndex, 0, card);
        
        // Update in allSets
        const setIndex = allSets.findIndex(s => s.id === currentDeckId);
        if (setIndex !== -1) {
            allSets[setIndex] = currentDeck;
        }
        
        saveDataToStorage();
        renderCardsList();
        showToast('Đã sắp xếp lại thẻ!', 'success');
    }
    
    // Clean up
    document.querySelectorAll('.card-list-item').forEach(item => {
        item.classList.remove('dragging', 'drag-over');
    });
    draggedIndex = null;
    
    return false;
}

// ===== 5. THÊM THẺ MỚI =====
function addNewCard() {
    const term = prompt('Nhập thuật ngữ (Term):');
    if (!term) return;
    
    const definition = prompt('Nhập định nghĩa (Definition):');
    if (!definition) return;
    
    currentDeck.cards.push({ term, definition });
    
    // Update in allSets
    const setIndex = allSets.findIndex(s => s.id === currentDeckId);
    if (setIndex !== -1) {
        allSets[setIndex] = currentDeck;
    }
    
    saveDataToStorage();
    renderCardsList();
    showToast('Đã thêm thẻ mới!', 'success');
}

// ===== 6. SỬA THẺ =====
function editCard(index) {
    const card = currentDeck.cards[index];
    
    const term = prompt('Sửa thuật ngữ:', card.term);
    if (term === null) return;
    
    const definition = prompt('Sửa định nghĩa:', card.definition);
    if (definition === null) return;
    
    currentDeck.cards[index] = { term, definition };
    
    // Update in allSets
    const setIndex = allSets.findIndex(s => s.id === currentDeckId);
    if (setIndex !== -1) {
        allSets[setIndex] = currentDeck;
    }
    
    saveDataToStorage();
    renderCardsList();
    showToast('Đã cập nhật thẻ!', 'success');
}

// ===== 7. XÓA THẺ =====
function deleteCard(index) {
    showConfirm('Xóa thẻ này?', function() {
        currentDeck.cards.splice(index, 1);
        
        // Update in allSets
        const setIndex = allSets.findIndex(s => s.id === currentDeckId);
        if (setIndex !== -1) {
            allSets[setIndex] = currentDeck;
        }
        
        saveDataToStorage();
        renderCardsList();
        showToast('Đã xóa thẻ!', 'success');
    });
}

// ===== 8. EXPORT CSV =====
function exportDeckCSV() {
    if (!currentDeck || !currentDeck.cards) return;
    
    let csv = 'Term,Definition\n';
    currentDeck.cards.forEach(card => {
        csv += `"${card.term}","${card.definition}"\n`;
    });
    
    // Download CSV
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `${currentDeck.name}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    showToast('Đã export CSV!', 'success');
}

// ===== 9. IMPORT CSV =====
function importDeckCSV() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.csv,.tsv,.txt';
    
    input.onchange = function(e) {
        const file = e.target.files[0];
        const reader = new FileReader();
        
        reader.onload = function(event) {
            const text = event.target.result;
            const lines = text.split('\n');
            
            // Skip header
            const newCards = [];
            for (let i = 1; i < lines.length; i++) {
                const line = lines[i].trim();
                if (!line) continue;
                
                // Simple CSV parsing (handles quotes)
                const match = line.match(/"([^"]*)","([^"]*)"/);
                if (match) {
                    newCards.push({
                        term: match[1],
                        definition: match[2]
                    });
                }
            }
            
            if (newCards.length > 0) {
                currentDeck.cards.push(...newCards);
                
                // Update in allSets
                const setIndex = allSets.findIndex(s => s.id === currentDeckId);
                if (setIndex !== -1) {
                    allSets[setIndex] = currentDeck;
                }
                
                saveDataToStorage();
                renderCardsList();
                showToast(`Đã import ${newCards.length} thẻ!`, 'success');
            } else {
                showToast('Không tìm thấy dữ liệu hợp lệ!', 'error');
            }
        };
        
        reader.readAsText(file);
    };
    
    input.click();
}

// ===== 10. EVENT LISTENERS =====
document.addEventListener('DOMContentLoaded', function() {
    // Back button
    const backBtn = document.getElementById('back-to-home-from-detail');
    if (backBtn) {
        backBtn.addEventListener('click', function() {
            showScreen('home');
        });
    }
    
    // Add card button
    const addBtn = document.getElementById('add-card-btn');
    if (addBtn) {
        addBtn.addEventListener('click', addNewCard);
    }
    
    // Export button
    const exportBtn = document.getElementById('deck-export-btn');
    if (exportBtn) {
        exportBtn.addEventListener('click', exportDeckCSV);
    }
    
    // Import button
    const importBtn = document.getElementById('deck-import-btn');
    if (importBtn) {
        importBtn.addEventListener('click', importDeckCSV);
    }
    
    // Search box
    const searchBox = document.getElementById('deck-search-box');
    if (searchBox) {
        searchBox.addEventListener('input', function(e) {
            renderCardsList(e.target.value);
        });
    }
    
    // Bulk Edit button
    const bulkEditBtn = document.getElementById('bulk-edit-btn');
    if (bulkEditBtn) {
        bulkEditBtn.addEventListener('click', openBulkEdit);
    }
    
    // Settings button
    const settingsBtn = document.getElementById('deck-settings-btn');
    if (settingsBtn) {
        settingsBtn.addEventListener('click', openSettings);
    }
});

// ===== 11. BULK EDIT =====
function openBulkEdit() {
    if (!currentDeck || !currentDeck.cards) return;
    
    // Convert current cards to text format
    const text = currentDeck.cards.map(card => `${card.term} | ${card.definition}`).join('\n');
    
    // Show modal
    const modal = document.getElementById('bulk-edit-modal');
    const textarea = document.getElementById('bulk-edit-textarea');
    textarea.value = text;
    modal.classList.remove('hidden');
    modal.classList.add('show');
    
    // Focus textarea
    setTimeout(() => textarea.focus(), 100);
}

function saveBulkEdit() {
    const textarea = document.getElementById('bulk-edit-textarea');
    const text = textarea.value.trim();
    
    if (!text) {
        showToast('Chưa có dữ liệu!', 'warning');
        return;
    }
    
    // Parse text vào cards
    const lines = text.split('\n');
    const newCards = [];
    
    lines.forEach(line => {
        line = line.trim();
        if (!line) return;
        
        // Split by | or tab
        const parts = line.split(/\s*\|\s*|\t/);
        if (parts.length >= 2) {
            newCards.push({
                term: parts[0].trim(),
                definition: parts[1].trim()
            });
        }
    });
    
    if (newCards.length === 0) {
        showToast('Không tìm thấy thẻ hợp lệ!', 'error');
        return;
    }
    
    // Replace current cards
    currentDeck.cards = newCards;
    
    // Update in allSets
    const setIndex = allSets.findIndex(s => s.id === currentDeckId);
    if (setIndex !== -1) {
        allSets[setIndex] = currentDeck;
    }
    
    saveDataToStorage();
    renderCardsList();
    
    // Close modal
    document.getElementById('bulk-edit-modal').classList.add('hidden');
    
    showToast(`Đã cập nhật ${newCards.length} thẻ!`, 'success');
}

// ===== 12. SETTINGS =====
function openSettings() {
    if (!currentDeck) return;
    
    // Load current settings
    const settings = currentDeck.settings || {};
    
    document.getElementById('setting-shuffle').checked = settings.shuffle || false;
    document.getElementById('setting-reverse').checked = settings.reverse || false;
    document.getElementById('setting-term-lang').value = settings.termLang || 'en';
    document.getElementById('setting-def-lang').value = settings.defLang || 'vi';
    
    // Show modal
    const modal = document.getElementById('settings-modal');
    modal.classList.remove('hidden');
    modal.classList.add('show');
}

function saveSettings() {
    if (!currentDeck) return;
    
    // Get settings
    const settings = {
        shuffle: document.getElementById('setting-shuffle').checked,
        reverse: document.getElementById('setting-reverse').checked,
        termLang: document.getElementById('setting-term-lang').value,
        defLang: document.getElementById('setting-def-lang').value
    };
    
    // Save to deck
    currentDeck.settings = settings;
    
    // Update in allSets
    const setIndex = allSets.findIndex(s => s.id === currentDeckId);
    if (setIndex !== -1) {
        allSets[setIndex] = currentDeck;
    }
    
    saveDataToStorage();
    
    // Close modal
    document.getElementById('settings-modal').classList.add('hidden');
    
    showToast('Đã lưu cài đặt!', 'success');
}
