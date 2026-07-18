class UIManager {
  constructor(app) {
    this.app = app;
    this.uploaders = {};
    this.bindGlobalEvents();
  }

  bindGlobalEvents() {
    const sidebar = document.getElementById('sidebar');
    
    // Restore sidebar state
    if(localStorage.getItem('sidebar_collapsed') === 'true' && window.innerWidth > 992) {
      sidebar?.classList.add('collapsed');
    }

    document.getElementById('toggle-sidebar')?.addEventListener('click', (e) => {
      e.stopPropagation();
      const isMobile = window.innerWidth <= 992;
      sidebar?.classList.toggle(isMobile ? 'mobile-open' : 'collapsed');
      
      if(!isMobile) {
        localStorage.setItem('sidebar_collapsed', sidebar?.classList.contains('collapsed'));
      }
    });

    // Close on Outside Click
    document.addEventListener('click', (e) => {
      if(window.innerWidth <= 992 && sidebar?.classList.contains('mobile-open')) {
        if(!sidebar.contains(e.target) && !e.target.closest('#toggle-sidebar')) {
          sidebar.classList.remove('mobile-open');
        }
      }
    });

    // Close on Escape
    document.addEventListener('keydown', (e) => {
      if(e.key === 'Escape' && window.innerWidth <= 992) {
        sidebar?.classList.remove('mobile-open');
      }
    });

    document.querySelectorAll('.menu-item[data-view]').forEach(item => {
      item.addEventListener('click', async (e) => {
        if (this.app.isDirty) {
          const proceed = await window.ui.confirm('تحذير', 'توجد تغييرات غير محفوظة. المتابعة؟');
          if (!proceed) return;
        }
        
        // Auto close on mobile
        if(window.innerWidth <= 992) {
          sidebar?.classList.remove('mobile-open');
        }
        
        this.app.navigate(e.currentTarget.getAttribute('data-view'));
      });
    });

    document.querySelectorAll('input, select, textarea').forEach(el => {
      el.addEventListener('input', () => this.app.isDirty = true);
      el.addEventListener('change', () => this.app.isDirty = true);
    });



    // Topbar Global Search
    const globalSearch = document.querySelector('.topbar-right .search-box input');
    globalSearch?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        const val = e.target.value.trim();
        if(val) {
          this.app.navigate('games');
          const gamesSearch = document.querySelector('#view-games .search-box input');
          if(gamesSearch) {
            gamesSearch.value = val;
            gamesSearch.dispatchEvent(new Event('input')); // trigger games search
          }
        }
      }
    });

    // Logout
    document.querySelector('.logout-container .logout')?.addEventListener('click', () => {
      window.ui.confirm('تسجيل الخروج', 'هل أنت متأكد من رغبتك في تسجيل الخروج؟').then(res => {
        if(res) window.ui.toast('تم تسجيل الخروج (واجهة تجريبية)', 'success');
      });
    });
  }

  initUploader(elementId, hiddenInputId, uploaderKey) {
    const el = document.getElementById(elementId);
    if(el) {
      this.uploaders[uploaderKey] = new Uploader(el, {
        onUpload: (base64) => { 
          const input = document.getElementById(hiddenInputId);
          if (input) {
            input.value = base64 || '';
            // Handle Game Thumb URL input clearing
            if (hiddenInputId === 'game-thumb-base64') {
              const urlInput = document.getElementById('game-thumb-url');
              if (urlInput && base64) urlInput.value = '';
            }
            input.dispatchEvent(new Event('input', { bubbles: true }));
          }
          this.app.isDirty = true; 
        }
      });
    }
  }

  getUploader(key) { return this.uploaders[key]; }

  initDragAndDrop(tbody, onReorder) {
    if(!tbody) return;
    const newTbody = tbody.cloneNode(true);
    tbody.parentNode.replaceChild(newTbody, tbody);
    
    let draggedRow = null;
    newTbody.addEventListener('dragstart', (e) => {
      if(e.target.tagName === 'TR') {
        draggedRow = e.target;
        e.dataTransfer.effectAllowed = 'move';
        setTimeout(() => e.target.style.opacity = '0.5', 0);
      }
    });
    newTbody.addEventListener('dragend', (e) => {
      if(e.target.tagName === 'TR') {
        e.target.style.opacity = '1';
        const rows = Array.from(newTbody.querySelectorAll('tr'));
        rows.forEach(r => r.classList.remove('drag-over'));
        onReorder(rows.map(r => r.dataset.id));
      }
    });
    newTbody.addEventListener('dragover', (e) => {
      e.preventDefault();
      const targetRow = e.target.closest('tr');
      if(targetRow && targetRow !== draggedRow) {
        targetRow.classList.add('drag-over');
        const bounding = targetRow.getBoundingClientRect();
        if(e.clientY - (bounding.y + bounding.height / 2) > 0) targetRow.after(draggedRow);
        else targetRow.before(draggedRow);
      }
    });
    newTbody.addEventListener('dragleave', (e) => {
      const targetRow = e.target.closest('tr');
      if(targetRow) targetRow.classList.remove('drag-over');
    });
  }
}
window.UIManager = UIManager;
