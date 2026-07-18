class StatisticsManager {
  constructor(app) {
    this.app = app;
  }

  async render() {
    const games = await window.api.games.getAll();
    const totalGames = games.length;
    const cats = await window.api.categories.getAll();
    const banners = await window.api.banners.getAll();
    
    const views = games.reduce((acc, g) => acc + (parseInt(g.views)||0), 0);
    
    const tGamesEl = document.getElementById('stat-total-games');
    const tCatsEl = document.getElementById('stat-total-cats');
    const tBanEl = document.getElementById('stat-total-banners');
    
    if(tGamesEl) tGamesEl.textContent = totalGames;
    if(tCatsEl) tCatsEl.textContent = cats.length;
    if(tBanEl) tBanEl.textContent = banners.length;

    // Also update statistics view
    const stGamesEl = document.getElementById('stat-total-games-stats');
    const stCatsEl = document.getElementById('stat-total-cats-stats');
    const stBanEl = document.getElementById('stat-total-banners-stats');
    
    if(stGamesEl) stGamesEl.textContent = totalGames;
    if(stCatsEl) stCatsEl.textContent = cats.length;
    if(stBanEl) stBanEl.textContent = banners.length;

    // Recent Games in Dashboard and Stats
    const recentGamesTbody = document.getElementById('recent-games-tbody');
    const recentGamesStatsTbody = document.getElementById('recent-games-stats-tbody');
    
    const recentGames = [...games].sort((a,b) => new Date(b.date || 0) - new Date(a.date || 0)).slice(0, 5);
    const html = recentGames.length === 0 ? 
      '<tr><td colspan="3" style="text-align:center;">لا توجد ألعاب مضافة حديثاً</td></tr>' :
      recentGames.map(g => `
        <tr>
          <td>
            <div style="display: flex; align-items: center; gap: 12px;">
              <img src="${g.thumb || 'https://via.placeholder.com/40'}" style="width: 40px; height: 40px; border-radius: 8px; object-fit: cover;">
              <span style="font-weight: 500;">${g.name}</span>
            </div>
          </td>
          <td><span class="badge" style="background: var(--primary-light); color: var(--primary);">${g.category}</span></td>
          <td><span class="badge ${g.status==='نشط'?'badge-success':'badge-secondary'}">${g.status || 'نشط'}</span></td>
        </tr>
      `).join('');

    if (recentGamesTbody) recentGamesTbody.innerHTML = html;
    if (recentGamesStatsTbody) recentGamesStatsTbody.innerHTML = html;
  }
}
window.StatisticsManager = StatisticsManager;
