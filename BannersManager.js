class BannersManager {
  constructor(app) {
    this.app = app;
    this.state = { search: '' };
    this.bindEvents();
    setTimeout(() => this.app.ui.initUploader('banner-image-uploader-editor', 'banner-image-base64', 'bannerImage'), 100);
  }

  bindEvents() {
    document.getElementById('btn-add-banner')?.addEventListener('click', () => this.openEditor());
    document.getElementById('btn-save-banner')?.addEventListener('click', () => this.save());

    document.getElementById('banners-search')?.addEventListener('input', (e) => {
      this.state.search = e.target.value.toLowerCase();
      this.renderTable();
    });

    document.getElementById('banners-select-all')?.addEventListener('change', (e) => {
      document.querySelectorAll('.banner-checkbox').forEach(cb => cb.checked = e.target.checked);
    });

    document.getElementById('btn-apply-bulk-banners')?.addEventListener('click', () => this.applyBulkAction());

    document.addEventListener('click', (e) => {
      const editBtn = e.target.closest('.btn-edit-banner');
      const delBtn = e.target.closest('.btn-delete-banner');
      if(editBtn) this.openEditor(editBtn.dataset.id);
      if(delBtn) this.delete(delBtn.dataset.id);
    });
  }

  async renderTable() {
    const tbody = document.getElementById('banners-table-tbody');
    if(!tbody) return;

    window.ui.showSkeleton(tbody, 3, 6);

    let banners = await window.api.banners.getBanners();
    
    if (this.state.search) {
      banners = banners.filter(b => b.title.toLowerCase().includes(this.state.search) || b.subtitle?.toLowerCase().includes(this.state.search));
    }

    if(banners.length === 0) {
       tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;">لا يوجد بنرات مطابقة.</td></tr>`;
       return;
    }

    tbody.innerHTML = banners.map(b => `
      <tr data-id="${b.id}">
        <td><input type="checkbox" class="banner-checkbox" value="${b.id}"></td>
        <td>
          <img src="${b.image || 'https://via.placeholder.com/100x50'}" style="width:100px;height:50px;border-radius:4px;object-fit:cover;">
        </td>
        <td style="font-weight: 500;">${b.title}</td>
        <td>${b.subtitle || '-'}</td>
        <td><span class="badge ${b.status!==false ?'badge-success':'badge-secondary'}">${b.status!==false?'نشط':'مخفي'}</span></td>
        <td>
          <button class="btn-icon btn-edit-banner" data-id="${b.id}"><i class='bx bx-edit'></i></button>
          <button class="btn-icon btn-delete-banner" data-id="${b.id}" style="color: var(--danger)"><i class='bx bx-trash'></i></button>
        </td>
      </tr>
    `).join('');

    this.app.ui.initDragAndDrop(tbody, async (ids) => {
      await window.api.banners.reorder(ids);
      this.app.refreshAll();
    });
  }

  async openEditor(id = null) {
    this.app.navigate('banner-editor');
    document.getElementById('banner-id').value = id || '';
    document.getElementById('banner-title').value = '';
    document.getElementById('banner-subtitle').value = '';
    document.getElementById('banner-status').checked = true;
    document.getElementById('banner-image-base64').value = '';
    this.app.ui.getUploader('bannerImage')?.clear();

    if (id) {
      const b = await window.api.banners.getById(parseInt(id));
      if (b) {
        document.getElementById('banner-title').value = b.title;
        document.getElementById('banner-subtitle').value = b.subtitle || '';
        document.getElementById('banner-status').checked = b.active !== false;
        if(b.image) {
          document.getElementById('banner-image-base64').value = b.image;
          this.app.ui.getUploader('bannerImage')?.setImage(b.image);
        }
      }
    }
  }

  async save() {
    const title = document.getElementById('banner-title').value.trim();
    if (!title) return window.ui.toast('العنوان مطلوب', 'error');

    await window.api.banners.save({
      id: document.getElementById('banner-id').value ? parseInt(document.getElementById('banner-id').value) : null,
      title,
      subtitle: document.getElementById('banner-subtitle').value,
      active: document.getElementById('banner-status').checked,
      image: document.getElementById('banner-image-base64').value
    });

    window.ui.toast('تم الحفظ', 'success');
    this.app.isDirty = false;
    this.app.refreshAll();
    this.app.navigate('banners');
  }

  async delete(id) {
    if(await window.ui.confirm('حذف بنر', 'تأكيد حذف هذا البنر؟')) {
      await window.api.banners.delete(parseFloat(id));
      window.ui.toast('تم الحذف', 'success');
      this.app.refreshAll();
    }
  }

  async applyBulkAction() {
    const action = document.getElementById('banners-bulk-action').value;
    const selected = Array.from(document.querySelectorAll('.banner-checkbox:checked')).map(cb => parseFloat(cb.value));
    
    if(!action || selected.length === 0) return window.ui.toast('اختر إجراء وعناصر أولاً', 'error');
    if(!await window.ui.confirm('تأكيد', 'تنفيذ الإجراء الجماعي؟')) return;

    if(action === 'delete') {
      await window.api.banners.bulkDelete(selected);
      window.ui.toast('تم الحذف الجماعي', 'success');
    } else if(action === 'status_active' || action === 'status_hidden') {
      const status = action === 'status_active';
      for(let id of selected) {
        const item = await window.api.banners.getById(id);
        if(item) {
          item.status = status;
          await window.api.banners.save(item);
        }
      }
      window.ui.toast('تم تحديث الحالة', 'success');
    }
    document.getElementById('banners-select-all').checked = false;
    this.app.refreshAll();
  }
}
window.BannersManager = BannersManager;
