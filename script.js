document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const addForm = document.getElementById('add-form');
    const categorySelect = document.getElementById('category-select');
    const itemInput = document.getElementById('item-input');
    const charCount = document.getElementById('char-count');
    const itemList = document.getElementById('item-list');
    const filterTabs = document.getElementById('filter-tabs');
    const progressText = document.getElementById('progress-text');
    const progressBarFill = document.getElementById('progress-bar-fill');

    // State
    let items = JSON.parse(localStorage.getItem('travel_items')) || [];
    let currentFilter = '전체';

    // Initialization
    function init() {
        renderItems();
        updateProgress();
        setupEventListeners();
    }

    // Save to LocalStorage
    function saveItems() {
        localStorage.setItem('travel_items', JSON.stringify(items));
        updateProgress();
    }

    // Update Progress Bar & Text
    function updateProgress() {
        const totalItems = items.length;
        const checkedItems = items.filter(item => item.checked).length;
        
        if (totalItems === 0) {
            progressText.textContent = '등록된 항목이 없습니다';
            progressBarFill.style.width = '0%';
        } else {
            const percentage = Math.round((checkedItems / totalItems) * 100);
            progressText.textContent = `${checkedItems} / ${totalItems} (${percentage}%)`;
            progressBarFill.style.width = `${percentage}%`;
        }
    }

    // Render Items based on filter
    function renderItems() {
        itemList.innerHTML = '';
        
        const filteredItems = currentFilter === '전체' 
            ? items 
            : items.filter(item => item.category === currentFilter);

        if (filteredItems.length === 0) {
            itemList.innerHTML = '<li class="empty-message">해당 카테고리에 등록된 준비물이 없습니다.</li>';
            return;
        }

        filteredItems.forEach(item => {
            const li = document.createElement('li');
            li.className = `list-item ${item.checked ? 'checked' : ''}`;
            li.dataset.id = item.id;

            li.innerHTML = `
                <div class="item-checkbox-wrapper">
                    <input type="checkbox" class="item-checkbox" ${item.checked ? 'checked' : ''}>
                </div>
                <div class="item-details">
                    <span class="item-name">${escapeHTML(item.name)}</span>
                    <span class="item-category-tag">[${item.category}]</span>
                </div>
                <button class="delete-btn" aria-label="Delete">✖</button>
            `;

            itemList.appendChild(li);
        });
    }

    // Escape HTML to prevent XSS
    function escapeHTML(str) {
        return str.replace(/[&<>'"]/g, 
            tag => ({
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                "'": '&#39;',
                '"': '&quot;'
            }[tag] || tag)
        );
    }

    // Event Listeners
    function setupEventListeners() {
        // Input character count & limit
        itemInput.addEventListener('input', (e) => {
            let val = e.target.value;
            if (val.length > 20) {
                e.target.value = val.substring(0, 20);
                val = e.target.value;
            }
            charCount.textContent = `${val.length} / 20`;
        });

        // Add form submit
        addForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const category = categorySelect.value;
            let name = itemInput.value.trim();

            // 1단계: 카테고리 정상 선택 확인
            if (!category) {
                alert('카테고리를 선택해주세요');
                return;
            }

            // 2단계: 빈 문자열 확인
            if (!name) {
                alert('준비물을 입력해주세요');
                return;
            }

            // 3단계: 새로운 객체 추가
            const newItem = {
                id: Date.now().toString(),
                category: category,
                name: name,
                checked: false
            };

            items.push(newItem);
            
            // 4단계: 화면 갱신 및 입력창 초기화
            saveItems();
            renderItems();
            
            itemInput.value = '';
            charCount.textContent = '0 / 20';
            categorySelect.value = '';
        });

        // Event delegation for List (Checkbox & Delete)
        itemList.addEventListener('click', (e) => {
            const listItem = e.target.closest('.list-item');
            if (!listItem) return;
            
            const id = listItem.dataset.id;

            // Delete button clicked
            if (e.target.classList.contains('delete-btn')) {
                items = items.filter(item => item.id !== id);
                saveItems();
                renderItems();
            }
            
            // Checkbox clicked
            if (e.target.classList.contains('item-checkbox')) {
                const item = items.find(item => item.id === id);
                if (item) {
                    item.checked = e.target.checked;
                    saveItems();
                    
                    // Toggle visual checked class
                    if (item.checked) {
                        listItem.classList.add('checked');
                    } else {
                        listItem.classList.remove('checked');
                    }
                }
            }
        });

        // Filter Tabs
        filterTabs.addEventListener('click', (e) => {
            if (e.target.classList.contains('tab-btn')) {
                // Update active class
                document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
                e.target.classList.add('active');
                
                // Update current filter and re-render
                currentFilter = e.target.dataset.category;
                renderItems();
            }
        });
    }

    // Boot
    init();
});
