class GamesManager {
  constructor(app) {
    this.app = app;
    this.state = { page: 1, limit: 10, search: '', sortBy: 'id', sortDesc: true };
    this.bindEvents();
    setTimeout(() => this.app.ui.initUploader('game-image-uploader', 'game-thumb-base64', 'gameThumb'), 100);
  }

  bindEvents() {
    document.getElementById('btn-add-game')?.addEventListener('click', () => this.openEditor());
    document.getElementById('btn-save-game')?.addEventListener('click', () => this.save(false));
    document.getElementById('btn-save-game-another')?.addEventListener('click', () => this.save(true));
    
    document.querySelector('#view-games .search-box input')?.addEventListener('input', (e) => {
      this.state.search = e.target.value;
      this.state.page = 1;
      this.renderTable();
    });

    document.getElementById('games-filter-category')?.addEventListener('change', (e) => {
      this.state.filterCategory = e.target.value;
      this.state.page = 1;
      this.renderTable();
    });

    document.getElementById('btn-preview-game')?.addEventListener('click', (e) => {
      e.preventDefault();
      this.updateLivePreview();
      const modal = document.getElementById('game-preview-modal');
      if (modal) modal.style.display = 'flex';
    });

    document.getElementById('game-preview-modal')?.addEventListener('click', (e) => {
      if (e.target.id === 'game-preview-modal') {
        e.target.style.display = 'none';
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        const modal = document.getElementById('game-preview-modal');
        if (modal && modal.style.display === 'flex') {
          modal.style.display = 'none';
        }
      }
    });

    const liveFields = ['game-name', 'game-category', 'game-section', 'game-thumb-base64', 'game-thumb-url', 'game-description', 'game-status', 'game-order'];
    liveFields.forEach(id => {
      document.getElementById(id)?.addEventListener('input', () => {
        this.updateLivePreview();
      });
      document.getElementById(id)?.addEventListener('change', () => {
        this.updateLivePreview();
      });
    });

    document.querySelectorAll('#view-games th.sortable').forEach(th => {
      th.addEventListener('click', () => {
        const sort = th.dataset.sort;
        if(this.state.sortBy === sort) this.state.sortDesc = !this.state.sortDesc;
        else { this.state.sortBy = sort; this.state.sortDesc = false; }
        this.renderTable();
      });
    });

    document.getElementById('game-thumb-url')?.addEventListener('change', async (e) => {
      const url = e.target.value.trim();
      if (url) {
        const isValid = await this.validateImageUrl(url);
        if (isValid) {
          document.getElementById('game-thumb-base64').value = '';
          this.app.ui.getUploader('gameThumb')?.setImage(url);
          this.updateLivePreview();
        } else {
          window.ui.toast('رابط الصورة غير صالح أو لا يمكن الوصول إليه', 'error');
          e.target.value = '';
          this.app.ui.getUploader('gameThumb')?.clear();
          this.updateLivePreview();
        }
      } else {
        this.app.ui.getUploader('gameThumb')?.clear();
        this.updateLivePreview();
      }
    });

    document.getElementById('games-select-all')?.addEventListener('change', (e) => {
      document.querySelectorAll('.game-checkbox').forEach(cb => cb.checked = e.target.checked);
    });

    document.getElementById('btn-apply-bulk')?.addEventListener('click', () => this.applyBulkAction());

    document.addEventListener('click', (e) => {
      const editBtn = e.target.closest('.btn-edit-game');
      const delBtn = e.target.closest('.btn-delete-game');
      const dupBtn = e.target.closest('.btn-duplicate-game');
      
      if(editBtn) this.openEditor(editBtn.dataset.id);
      if(delBtn) this.delete(delBtn.dataset.id);
      if(dupBtn) this.duplicate(dupBtn.dataset.id);
    });

    // Immediate Save for Game Visibility & Options
    const optionToggles = ['game-status', 'game-featured', 'game-popular', 'game-new', 'game-recommended'];
    optionToggles.forEach(id => {
      document.getElementById(id)?.addEventListener('change', async (e) => {
        const gameIdStr = document.getElementById('game-id').value;
        if (!gameIdStr) return; 

        const game = await window.api.games.getById(parseInt(gameIdStr));
        if (game) {
          if (id === 'game-status') game.status = e.target.checked ? 'نشط' : 'مخفي';
          else game[id.replace('game-', '')] = e.target.checked;
          
          await window.api.games.save(game);
          this.app.refreshAll();
          window.ui.toast('تم الحفظ تلقائياً', 'success');
        }
      });
    });

    const orderInput = document.getElementById('game-order');
    orderInput?.addEventListener('change', async (e) => {
      let val = parseInt(e.target.value);
      if (isNaN(val) || val < 0) {
        val = 0;
        e.target.value = 0;
        window.ui.toast('الترتيب يجب أن يكون رقماً موجباً', 'error');
        return;
      }
      
      const gameIdStr = document.getElementById('game-id').value;
      if (!gameIdStr) return; 

      const game = await window.api.games.getById(parseInt(gameIdStr));
      if (game) {
        game.orderCategory = val;
        await window.api.games.save(game);
        this.app.refreshAll();
        window.ui.toast('تم حفظ الترتيب تلقائياً', 'success');
      }
    });
  }

  async renderTable() {
    const tbody = document.getElementById('games-table-tbody');
    if(!tbody) return;

    window.ui.showSkeleton(tbody, 5, 7);

    // Populate category filter
    const filterSelect = document.getElementById('games-filter-category');
    if (filterSelect) {
      const currentVal = filterSelect.value;
      const cats = await window.api.categories.getCategories();
      filterSelect.innerHTML = '<option value="">كل الأقسام</option>' + cats.map(c => `<option value="${c.nameAr}">${c.nameAr}</option>`).join('');
      filterSelect.value = currentVal;
    }

    const games = await window.api.games.getGames(this.state);

    const start = (this.state.page - 1) * this.state.limit;
    const paginated = games.slice(start, start + this.state.limit);

    if (paginated.length === 0) {
      tbody.innerHTML = `<tr><td colspan="7" style="text-align: center;">لا توجد ألعاب مطابقة.</td></tr>`;
      return;
    }

    tbody.innerHTML = paginated.map(g => `
      <tr>
        <td><input type="checkbox" class="game-checkbox" value="${g.id}"></td>
        <td>
          <div style="display: flex; align-items: center; gap: 12px;">
            <img src="${g.thumb || 'https://via.placeholder.com/40'}" style="width: 40px; height: 40px; border-radius: 8px; object-fit: cover;">
            <span style="font-weight: 500;">${g.name}</span>
          </div>
        </td>
        <td><span class="badge" style="background: var(--primary-light); color: var(--primary);">${g.category}</span></td>
        <td><span class="badge ${g.status==='نشط'?'badge-success':'badge-secondary'}">${g.status || 'نشط'}</span></td>
        <td>${g.views || 0}</td>
        <td>${g.date || '-'}</td>
        <td>
          <button class="btn-icon btn-edit-game" data-id="${g.id}"><i class='bx bx-edit'></i></button>
          <button class="btn-icon btn-duplicate-game" data-id="${g.id}" style="color: var(--info)"><i class='bx bx-copy'></i></button>
          <button class="btn-icon btn-delete-game" data-id="${g.id}" style="color: var(--danger)"><i class='bx bx-trash'></i></button>
        </td>
      </tr>
    `).join('');

    this.renderPagination(Math.ceil(games.length / this.state.limit));
  }

  renderPagination(totalPages) {
    const paginationContainer = document.querySelector('#view-games .pagination');
    if(!paginationContainer) return;

    if(totalPages <= 1) {
      paginationContainer.style.display = 'none';
      return;
    }
    paginationContainer.style.display = 'flex';

    let html = `<button class="page-btn" onclick="app.games.changePage(${this.state.page - 1})" ${this.state.page === 1 ? 'disabled' : ''}><i class='bx bx-chevron-right'></i></button>`;
    
    for(let i = 1; i <= totalPages; i++) {
      html += `<button class="page-btn ${this.state.page === i ? 'active' : ''}" onclick="app.games.changePage(${i})">${i}</button>`;
    }
    
    html += `<button class="page-btn" onclick="app.games.changePage(${this.state.page + 1})" ${this.state.page === totalPages ? 'disabled' : ''}><i class='bx bx-chevron-left'></i></button>`;

    paginationContainer.innerHTML = html;
  }

  changePage(page) {
    this.state.page = page;
    this.renderTable();
  }

  async openEditor(id = null) {
    this.app.navigate('game-editor');
    this.app.isDirty = false;
    
    // Clear form
    document.getElementById('game-id').value = id || '';
    document.getElementById('game-name').value = '';
    document.getElementById('game-description').value = '';
    document.getElementById('game-category').value = '';
    document.getElementById('game-section').value = '';
    document.getElementById('game-url').value = '';
    document.getElementById('game-thumb-base64').value = '';
    document.getElementById('game-thumb-url').value = '';
    document.getElementById('game-status').checked = true;
    document.getElementById('game-order').value = 0;
    this.app.ui.getUploader('gameThumb')?.clear();

    // Populate Categories Dropdown
    const cats = await window.api.categories.getCategories();
    const catSelect = document.getElementById('game-category');
    if(catSelect) {
      catSelect.innerHTML = cats.map(c => `<option value="${c.nameAr}">${c.nameAr}</option>`).join('');
    }

    if (id) {
      const game = await window.api.games.getById(parseInt(id));
      if (game) {
        document.getElementById('game-name').value = game.name || '';
        document.getElementById('game-description').value = game.description || '';
        document.getElementById('game-url').value = game.url || '';
        if (game.thumb) {
          if (game.thumb.startsWith('data:')) {
            document.getElementById('game-thumb-base64').value = game.thumb;
            this.app.ui.getUploader('gameThumb')?.setImage(game.thumb);
          } else {
            document.getElementById('game-thumb-url').value = game.thumb;
            this.app.ui.getUploader('gameThumb')?.setImage(game.thumb);
          }
        }
        if(catSelect && game.category) catSelect.value = game.category;
        
        let appSection = '';
        if (game.popular) appSection = 'popular';
        else if (game.featured) appSection = 'featured';
        else if (game.new) appSection = 'new';
        else if (game.recommended) appSection = 'recommended';
        document.getElementById('game-section').value = appSection;
        
        document.getElementById('game-status').checked = game.status === 'نشط' || game.status === true;
        document.getElementById('game-order').value = game.orderCategory || 0;
      }
    }
    
    // Ensure live preview reflects the loaded (or empty) data
    this.updateLivePreview();
  }

  async save(addAnother = false) {
    const name = document.getElementById('game-name').value.trim();
    const category = document.getElementById('game-category').value;
    const section = document.getElementById('game-section').value;
    const url = document.getElementById('game-url').value.trim();

    if (!name) return window.ui.toast('اسم اللعبة مطلوب', 'error');
    if (!category) return window.ui.toast('التصنيف مطلوب', 'error');
    if (!section) return window.ui.toast('حالة اللعبة مطلوبة', 'error');
    if (!url) return window.ui.toast('رابط اللعبة مطلوب', 'error');

    const base64Thumb = document.getElementById('game-thumb-base64').value;
    const urlThumb = document.getElementById('game-thumb-url').value.trim();
    const thumb = base64Thumb || urlThumb;

    if (!thumb) return window.ui.toast('صورة اللعبة مطلوبة', 'error');

    if (urlThumb && !base64Thumb) {
      const isValid = await this.validateImageUrl(urlThumb);
      if (!isValid) return window.ui.toast('رابط الصورة غير صالح', 'error');
    }

    const gameData = {
      id: document.getElementById('game-id').value ? parseInt(document.getElementById('game-id').value) : null,
      name,
      description: document.getElementById('game-description').value,
      url,
      thumb,
      category,
      appSection: section,
      status: document.getElementById('game-status').checked ? 'نشط' : 'مخفي',
      featured: section === 'featured',
      popular: section === 'popular',
      new: section === 'new',
      recommended: section === 'recommended',
      orderCategory: parseInt(document.getElementById('game-order').value) || 0,
      date: new Date().toISOString().split('T')[0]
    };

    await window.api.games.save(gameData);
    
    window.ui.toast('تم الحفظ بنجاح', 'success');
    this.app.isDirty = false;
    this.app.refreshAll();
    
    if (addAnother) {
      this.openEditor();
    } else {
      this.app.navigate('games');
    }
  }

  async delete(id) {
    if(await window.ui.confirm('تأكيد', 'هل أنت متأكد من الحذف؟')) {
      await window.api.games.delete(parseInt(id));
      window.ui.toast('تم الحذف', 'success');
      this.app.refreshAll();
    }
  }

  async duplicate(id) {
    const game = await window.api.games.getById(parseInt(id));
    if (game) {
      delete game.id;
      game.name = game.name + ' (نسخة)';
      await window.api.games.save(game);
      window.ui.toast('تم تكرار اللعبة', 'success');
      this.app.refreshAll();
    }
  }

  updateLivePreview() {
    try {
      const nameEl = document.getElementById('game-name');
      const finalName = (nameEl && nameEl.value.trim()) ? nameEl.value.trim() : 'اسم اللعبة';

      const descEl = document.getElementById('game-description');
      const description = (descEl && descEl.value.trim()) ? descEl.value.trim() : 'وصف اللعبة...';

      const orderEl = document.getElementById('game-order');
      const order = (orderEl && orderEl.value) ? orderEl.value : '0';

      const catSelect = document.getElementById('game-category');
      const category = (catSelect && catSelect.options.length > 0 && catSelect.selectedIndex >= 0) 
                        ? catSelect.options[catSelect.selectedIndex].text 
                        : 'غير محدد';

      const sectionSelect = document.getElementById('game-section');
      const section = sectionSelect ? sectionSelect.value : '';
      const sectionText = (sectionSelect && sectionSelect.options.length > 0 && sectionSelect.selectedIndex > 0)
                           ? sectionSelect.options[sectionSelect.selectedIndex].text 
                           : 'غير محدد';

      const base64Thumb = document.getElementById('game-thumb-base64')?.value;
      const urlThumb = document.getElementById('game-thumb-url')?.value?.trim();
      const thumb = base64Thumb || urlThumb || 'https://via.placeholder.com/100';

      const statusCheckbox = document.getElementById('game-status');
      const isVisible = statusCheckbox ? statusCheckbox.checked : true;

      // Print data object before rendering
      console.log('Preview Data Render:', { 
        name: finalName, 
        description, 
        category, 
        section, 
        sectionText, 
        thumb, 
        isVisible, 
        order 
      });

      const titleEl = document.getElementById('preview-modal-title');
      if (titleEl) titleEl.textContent = finalName;

      const descModalEl = document.getElementById('preview-modal-description');
      if (descModalEl) descModalEl.textContent = description;

      const orderModalEl = document.getElementById('preview-modal-order');
      if (orderModalEl) orderModalEl.textContent = order;

      const imgEl = document.getElementById('preview-modal-img');
      if (imgEl) {
        imgEl.onerror = function() {
          this.onerror = null;
          this.src = 'https://via.placeholder.com/100';
        };
        imgEl.src = thumb;
      }
      
      const catEl = document.getElementById('preview-modal-category'); if(catEl) catEl.textContent = category;
      const catEl2 = document.getElementById('preview-modal-category-2'); if(catEl2) catEl2.textContent = category;
      
      const secEl = document.getElementById('preview-modal-section'); if(secEl) secEl.textContent = sectionText;
      const secEl2 = document.getElementById('preview-modal-section-2'); if(secEl2) secEl2.textContent = sectionText;

      // Badges Overlay
      const badgesContainer = document.getElementById('preview-modal-badges');
      if (badgesContainer) {
        let badgesHtml = '';
        if (section === 'new') {
          badgesHtml += `<div style="background: #ef4444; color: white; font-size: 10px; font-weight: bold; padding: 2px 6px; border-radius: 4px; border: 1px solid white;">جديد</div>`;
        } else if (section === 'popular') {
          badgesHtml += `<div style="background: #3b82f6; color: white; font-size: 10px; font-weight: bold; padding: 2px 6px; border-radius: 4px; border: 1px solid white;">شائع</div>`;
        } else if (section === 'featured') {
          badgesHtml += `<div style="background: #f59e0b; color: white; font-size: 10px; font-weight: bold; padding: 2px 6px; border-radius: 4px; border: 1px solid white;">مميز</div>`;
        } else if (section === 'recommended') {
          badgesHtml += `<div style="background: #10b981; color: white; font-size: 10px; font-weight: bold; padding: 2px 6px; border-radius: 4px; border: 1px solid white;">موصى به</div>`;
        }
        
        if (isVisible) {
          badgesHtml += `<div style="background: #10b981; color: white; font-size: 10px; font-weight: bold; padding: 2px 6px; border-radius: 4px; border: 1px solid white;">مرئي</div>`;
        } else {
          badgesHtml += `<div style="background: #6b7280; color: white; font-size: 10px; font-weight: bold; padding: 2px 6px; border-radius: 4px; border: 1px solid white;">مخفي</div>`;
        }
        
        badgesContainer.innerHTML = badgesHtml;
      }
    } catch (e) {
      console.error('Error in updateLivePreview:', e);
    }
  }

  validateImageUrl(url) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve(true);
      img.onerror = () => resolve(false);
      img.src = url;
    });
  }

  async applyBulkAction() {
    const action = document.getElementById('games-bulk-action').value;
    const selected = Array.from(document.querySelectorAll('.game-checkbox:checked')).map(cb => parseInt(cb.value));
    
    if(!action || selected.length === 0) return window.ui.toast('اختر إجراء وعناصر أولاً', 'error');
    if(!await window.ui.confirm('تأكيد', 'تنفيذ الإجراء الجماعي؟')) return;

    if(action === 'delete') {
      await window.api.games.bulkDelete(selected);
      window.ui.toast('تم الحذف الجماعي', 'success');
    } else if(action === 'status_active' || action === 'status_hidden') {
      const status = action === 'status_active' ? 'نشط' : 'مخفي';
      for(let id of selected) {
        const game = await window.api.games.getById(id);
        if(game) {
          game.status = status;
          await window.api.games.save(game);
        }
      }
      window.ui.toast('تم تحديث الحالة الجماعي', 'success');
    }
    document.getElementById('games-select-all').checked = false;
    this.app.refreshAll();
  }
}
window.GamesManager = GamesManager;
