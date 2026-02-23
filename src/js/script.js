"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
class CatalogoCursos {
    constructor() {
        this.allCourses = [];
        this.container = document.getElementById('cursosGrid');
        this.searchInput = document.getElementById('filterInput');
        if (this.container && this.searchInput) {
            this.init();
        }
    }
    init() {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            try {
                if (!this.container)
                    return;
                this.container.setAttribute('aria-busy', 'true');
                const response = yield fetch('./src/data/cursos.json', { cache: 'no-store' });
                if (!response.ok)
                    throw new Error('Erro ao carregar dados');
                this.allCourses = yield response.json();
                this.render(this.allCourses);
                this.setupFilter();
            }
            catch (_b) {
                if (this.container) {
                    this.container.innerHTML = `<p class="empty-msg">Erro ao carregar os cursos.</p>`;
                }
            }
            finally {
                (_a = this.container) === null || _a === void 0 ? void 0 : _a.setAttribute('aria-busy', 'false');
            }
        });
    }
    setupFilter() {
        var _a;
        (_a = this.searchInput) === null || _a === void 0 ? void 0 : _a.addEventListener('input', () => {
            var _a;
            const query = (((_a = this.searchInput) === null || _a === void 0 ? void 0 : _a.value) || "").trim().toLowerCase();
            const filtered = this.allCourses.filter((c) => c.titulo.toLowerCase().includes(query) ||
                c.tag.toLowerCase().includes(query));
            this.render(filtered);
        });
    }
    render(cursos) {
        if (!this.container)
            return;
        if (cursos.length === 0) {
            this.container.innerHTML = `<p class="empty-msg">Nenhum curso encontrado.</p>`;
            return;
        }
        this.container.innerHTML = cursos.map((c) => `
        <article class="course-card" data-id="${c.id}">
        <header class="card-header">
            <span class="badge badge-accent">${this.escapeHtml(c.nivel)}</span>
            <h3>${this.escapeHtml(c.titulo)}</h3>

            <p class="course-tagline">
                <strong>${this.escapeHtml(c.tag)}</strong>
                <span class="tag-desc"> — trilha recomendada para você.</span>
            </p>
        </header>
          <div class="meta">
            <div>Duração: <strong>${this.escapeHtml(c.duracao)}</strong></div>
          </div>
  
          <button class="btn-primary" type="button">Saber mais</button>
        </article>
      `).join('');
    }
    /**
     * Evita injeção acidental de HTML quando os dados vêm de fonte externa (JSON).
     * Mantém o render por template string, mas com saída segura.
     */
    escapeHtml(value) {
        return value
            .replaceAll('&', '&amp;')
            .replaceAll('<', '&lt;')
            .replaceAll('>', '&gt;')
            .replaceAll('"', '&quot;')
            .replaceAll("'", '&#039;');
    }
}
class MenuNavigation {
    constructor() {
        this.btn = document.getElementById('btnMenu');
        this.menu = document.getElementById('menuLinks');
        if (this.btn && this.menu) {
            this.bindEvents();
        }
    }
    bindEvents() {
        var _a, _b;
        (_a = this.btn) === null || _a === void 0 ? void 0 : _a.addEventListener('click', () => this.toggleMenu());
        // Fecha ao clicar em um link do menu
        (_b = this.menu) === null || _b === void 0 ? void 0 : _b.addEventListener('click', (e) => {
            const target = e.target;
            if (target.tagName === 'A')
                this.closeMenu();
        });
        // Teclado: ESC fecha quando o menu estiver aberto
        document.addEventListener('keydown', (e) => {
            var _a;
            if (e.key !== 'Escape')
                return;
            if (this.isOpen()) {
                this.closeMenu();
                (_a = this.btn) === null || _a === void 0 ? void 0 : _a.focus();
            }
        });
    }
    isOpen() {
        var _a;
        return !!((_a = this.menu) === null || _a === void 0 ? void 0 : _a.classList.contains('active'));
    }
    toggleMenu() {
        if (!this.menu || !this.btn)
            return;
        const isOpenNow = this.menu.classList.toggle('active');
        this.btn.classList.toggle('open', isOpenNow);
        this.btn.setAttribute('aria-expanded', isOpenNow.toString());
        // Melhoria: ao abrir, joga foco para o primeiro link; ao fechar, devolve ao botão
        if (isOpenNow) {
            const firstLink = this.menu.querySelector('a');
            firstLink === null || firstLink === void 0 ? void 0 : firstLink.focus();
        }
        else {
            this.btn.focus();
        }
    }
    closeMenu() {
        if (!this.menu || !this.btn)
            return;
        this.menu.classList.remove('active');
        this.btn.classList.remove('open');
        this.btn.setAttribute('aria-expanded', 'false');
    }
}
// Inicialização segura
window.addEventListener('DOMContentLoaded', () => {
    new MenuNavigation();
    new CatalogoCursos();
});
