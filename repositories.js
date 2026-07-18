/**
 * Data Repositories for the CMS
 * These abstract the storage mechanism (IndexedDB) behind domain-specific interfaces.
 */

class BaseRepository {
  constructor(storeName) {
    this.storeName = storeName;
    this.db = window.dbAdapter;
  }

  async getAll() {
    return await this.db.getAll(this.storeName);
  }

  async getById(id) {
    return await this.db.getById(this.storeName, id);
  }

  async save(data) {
    if (!data.id) data.id = Date.now();
    return await this.db.save(this.storeName, data);
  }

  async delete(id) {
    return await this.db.delete(this.storeName, id);
  }

  async bulkDelete(ids) {
    for (const id of ids) {
      await this.delete(id);
    }
  }
}

class GameRepository extends BaseRepository {
  constructor() {
    super('games');
  }

  async getGames(options = {}) {
    let games = await this.getAll();
    
    if(options.search) {
      const q = options.search.toLowerCase();
      games = games.filter(g => g.name.toLowerCase().includes(q) || g.category.toLowerCase().includes(q));
    }

    if(options.filterCategory) {
      games = games.filter(g => g.category === options.filterCategory);
      games.sort((a,b) => (a.orderCategory || 0) - (b.orderCategory || 0));
      return games;
    }
    
    if(options.filterSection) {
      games = games.filter(g => g[options.filterSection]);
      const orderKey = 'order' + options.filterSection.charAt(0).toUpperCase() + options.filterSection.slice(1);
      games.sort((a,b) => (a[orderKey] || 0) - (b[orderKey] || 0));
      return games;
    }

    if(options.sortBy) {
      games.sort((a, b) => {
        let valA = a[options.sortBy];
        let valB = b[options.sortBy];
        if(typeof valA === 'string') valA = valA.toLowerCase();
        if(typeof valB === 'string') valB = valB.toLowerCase();
        
        if (valA < valB) return options.sortDesc ? 1 : -1;
        if (valA > valB) return options.sortDesc ? -1 : 1;
        return 0;
      });
    } else {
      games.sort((a, b) => b.id - a.id);
    }

    return games;
  }

  async reorder(orderedIds, orderKey) {
    const games = await this.getAll();
    for (const g of games) {
      const index = orderedIds.indexOf(g.id.toString());
      if (index > -1) {
        g[orderKey] = index;
        await this.save(g);
      }
    }
  }
}

class CategoryRepository extends BaseRepository {
  constructor() {
    super('categories');
  }

  async getCategories() {
    const cats = await this.getAll();
    return cats.sort((a, b) => a.order - b.order);
  }

  async reorder(orderedIds) {
    const cats = await this.getAll();
    for (const c of cats) {
      const index = orderedIds.indexOf(c.id.toString());
      if (index > -1) {
        c.order = index + 1;
        await this.save(c);
      }
    }
  }
}

class BannerRepository extends BaseRepository {
  constructor() {
    super('banners');
  }

  async getBanners() {
    const banners = await this.getAll();
    return banners.sort((a, b) => a.order - b.order);
  }

  async reorder(orderedIds) {
    const banners = await this.getAll();
    for (const b of banners) {
      const index = orderedIds.indexOf(b.id.toString());
      if (index > -1) {
        b.order = index + 1;
        await this.save(b);
      }
    }
  }
}



// Data Seeder logic for first run
async function seedDataIfEmpty() {
  const gamesRepo = new GameRepository();
  const existingGames = await gamesRepo.getAll();
  if (existingGames.length === 0 && window.mockData) {
    for (let i = 0; i < window.mockData.games.length; i++) {
      let g = window.mockData.games[i];
      g.orderPopular = i; g.orderNew = i; g.orderFeatured = i; g.orderCategory = i;
      g.popular = true; g.new = true; g.featured = true;
      await gamesRepo.save(g);
    }
    
    const catRepo = new CategoryRepository();
    for (let c of window.mockData.categories) await catRepo.save(c);
    
    const bannerRepo = new BannerRepository();
    await bannerRepo.save({ title: 'مهرجان الألعاب', subtitle: 'العب الآن', order: 1, active: true });
  }
}

// Export a unified facade to replace the old api.js
window.api = {
  dbReady: false,
  init: async function() {
    await window.dbAdapter.init();
    await seedDataIfEmpty();
    this.games = new GameRepository();
    this.categories = new CategoryRepository();
    this.banners = new BannerRepository();
    this.dbReady = true;
  }
};
