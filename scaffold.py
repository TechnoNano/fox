import os

base = r"C:\Users\Windows Dunya\Downloads\777\js"

files = {
    "core/router.js": """export class Router {
  constructor(app) { this.app = app; this.routes = {}; }
  register(path, handler) { this.routes[path] = handler; }
  navigate(path) { 
    if(this.routes[path]) this.routes[path]();
    document.querySelectorAll('.view-section').forEach(el => el.classList.remove('active'));
    document.getElementById(`view-${path}`)?.classList.add('active');
    document.querySelectorAll('.menu-item').forEach(el => {
      el.classList.remove('active');
      if(el.dataset.view === path) el.classList.add('active');
    });
  }
}""",
    "core/state.js": """export class StateManager {
  constructor() { this.state = {}; }
  set(key, val) { this.state[key] = val; }
  get(key) { return this.state[key]; }
}""",
    "components/toast.js": """export class ToastManager {
  show(msg, type='info') {
    window.ui?.toast(msg, type); // Fallback to existing or new implementation
  }
}""",
    "components/modal.js": """export class ModalManager {
  open(id) { document.getElementById(id).style.display = 'flex'; }
  close(id) { document.getElementById(id).style.display = 'none'; }
}""",
    "modules/media/media.repository.js": """import { StorageDB } from '../../core/storage.js';
export class MediaRepository {
  async getMedia() { return await StorageDB.getAll('media') || []; }
  async save(media) { return await StorageDB.save('media', media); }
  async delete(id) { return await StorageDB.delete('media', id); }
}""",
    "modules/media/media.controller.js": """import { MediaRepository } from './media.repository.js';
export class MediaController {
  constructor(app) { this.app = app; this.repo = new MediaRepository(); this.bindEvents(); }
  bindEvents() {}
  async render() {}
}""",
    "main.js": """import { Router } from './core/router.js';
import { StateManager } from './core/state.js';
import { ToastManager } from './components/toast.js';
import { ModalManager } from './components/modal.js';
import { MediaController } from './modules/media/media.controller.js';

class App {
  constructor() {
    this.router = new Router(this);
    this.state = new StateManager();
    this.toast = new ToastManager();
    this.modal = new ModalManager();
    
    this.media = new MediaController(this);
    
    // Will mount other controllers here
  }
}

document.addEventListener('DOMContentLoaded', () => { window.app = new App(); });"""
}

for path, content in files.items():
    full_path = os.path.join(base, path.replace('/', '\\'))
    os.makedirs(os.path.dirname(full_path), exist_ok=True)
    with open(full_path, 'w', encoding='utf-8') as f:
        f.write(content)
print("Scaffolding complete.")
