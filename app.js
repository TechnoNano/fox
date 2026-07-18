class App {
  constructor() {
    this.currentView = localStorage.getItem('last_view') || 'home-manager';
    this.isDirty = false;
    
    // Modules
    this.ui = new window.UIManager(this);
    this.games = new window.GamesManager(this);
    this.categories = new window.CategoriesManager(this);
    this.banners = new window.BannersManager(this);
    this.stats = new window.StatisticsManager(this);


    this.init();
  }

  async init() {
    try {
      await window.api.init();
      await this.refreshAll();
      this.navigate(this.currentView);
    } catch (e) {
      console.error(e);
      window.ui?.toast("فشل التهيئة", "error");
    }
  }

  async navigate(viewName) {
    if (this.currentView === viewName && document.getElementById(`view-${viewName}`)?.classList.contains('active')) return;

    if (this.isDirty) {
      const confirmed = await window.ui.confirm('تغييرات غير محفوظة', 'يوجد تغييرات لم تقم بحفظها، هل أنت متأكد من المغادرة؟');
      if (!confirmed) return;
    }

    document.querySelectorAll('.menu-item').forEach(item => {
      item.classList.remove('active');
      if (item.getAttribute('data-view') === viewName) {
        item.classList.add('active');
        const titleEl = document.getElementById('page-title');
        if(titleEl) titleEl.textContent = item.querySelector('.menu-text').textContent;
      }
    });

    document.querySelectorAll('.view-section').forEach(section => {
      section.classList.remove('active');
      if (section.id === `view-${viewName}`) section.classList.add('active');
    });

    this.currentView = viewName;
    localStorage.setItem('last_view', viewName);
    this.isDirty = false;

    // Trigger explicit renders
    if(viewName === 'home-manager') this.stats.render();
    if(viewName === 'games') this.games.renderTable();
    if(viewName === 'categories') this.categories.renderTable();
    if(viewName === 'banners') this.banners.renderTable();
    if(viewName === 'statistics') this.stats.render();
  }

  async refreshAll() {
    if(this.currentView === 'home-manager') this.stats.render();
    if(this.currentView === 'games') this.games.renderTable();
    if(this.currentView === 'categories') this.categories.renderTable();
    if(this.currentView === 'banners') this.banners.renderTable();
    if(this.currentView === 'statistics') this.stats.render();
  }
}

document.addEventListener('DOMContentLoaded', () => { window.app = new App(); });
