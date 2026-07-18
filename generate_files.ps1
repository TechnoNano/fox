$baseDir = "C:\Users\Windows Dunya\Downloads\777\js"

function Write-File {
    param($Path, $Content)
    $fullPath = Join-Path $baseDir $Path
    $dir = Split-Path $fullPath
    if (-not (Test-Path $dir)) { New-Item -ItemType Directory -Force -Path $dir | Out-Null }
    [IO.File]::WriteAllText($fullPath, $Content, [Text.Encoding]::UTF8)
}

Write-File "modules\media\media.controller.js" @"
import { MediaRepository } from './media.repository.js';
export class MediaController {
  constructor(app) { this.app = app; this.repo = new MediaRepository(); this.bindEvents(); }
  bindEvents() {}
  async render() {}
}
"@

Write-File "modules\games\games.repository.js" @"
import { StorageDB } from '../../core/storage.js';
export class GameRepository {
  async getAll() { return await StorageDB.getAll('games') || []; }
  async getGames(opts={}) { return await this.getAll(); }
  async getById(id) { return await StorageDB.get('games', id); }
  async save(game) { return await StorageDB.save('games', game); }
  async delete(id) { return await StorageDB.delete('games', id); }
}
"@

Write-File "modules\games\games.controller.js" @"
import { GameRepository } from './games.repository.js';
export class GamesController {
  constructor(app) { this.app = app; this.repo = new GameRepository(); this.bindEvents(); }
  bindEvents() {}
  async renderTable() {}
}
"@

Write-File "modules\categories\categories.repository.js" @"
import { StorageDB } from '../../core/storage.js';
export class CategoryRepository {
  async getAll() { return await StorageDB.getAll('categories') || []; }
  async save(c) { return await StorageDB.save('categories', c); }
}
"@

Write-File "modules\categories\categories.controller.js" @"
import { CategoryRepository } from './categories.repository.js';
export class CategoriesController {
  constructor(app) { this.app = app; this.repo = new CategoryRepository(); }
  async renderTable() {}
}
"@

Write-File "components\uploader.js" @"
export class Uploader {
  constructor(el, opts) { this.el = el; this.opts = opts; }
  openMediaLibrary() { window.app.modal.open('media-library-modal'); }
}
"@

Write-Output "Done generating modules."
