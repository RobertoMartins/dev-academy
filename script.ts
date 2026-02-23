/**
 * Interface que espelha o nosso JSON.
 * Garante que não tentaremos acessar propriedades inexistentes.
 */
interface Curso {
    id: number;
    titulo: string;   // Nome do curso
    tag: string;      // Categoria (ex: Frontend, Backend)
    duracao: string;  // Ex: "6h", "12h"
    nivel: string;    // Ex: "Iniciante", "Intermediário", "Avançado"
}

class CatalogoCursos {
    private container: HTMLElement | null;
    private searchInput: HTMLInputElement | null;
    private allCourses: Curso[] = [];

    constructor() {
        this.container = document.getElementById('cursosGrid');
        this.searchInput = document.getElementById('filterInput') as HTMLInputElement;

        if (this.container && this.searchInput) {
            this.init();
        }
    }

    private async init(): Promise<void> {
        try {
            if (!this.container) return;

            this.container.setAttribute('aria-busy', 'true');

            const response = await fetch('./src/data/cursos.json', { cache: 'no-store' });
            if (!response.ok) throw new Error('Erro ao carregar dados');

            this.allCourses = await response.json();
            this.render(this.allCourses);
            this.setupFilter();
        } catch {
            if (this.container) {
                this.container.innerHTML = `<p class="empty-msg">Erro ao carregar os cursos.</p>`;
            }
        } finally {
            this.container?.setAttribute('aria-busy', 'false');
        }
    }

    private setupFilter(): void {
        this.searchInput?.addEventListener('input', () => {
            const query = (this.searchInput?.value || "").trim().toLowerCase();

            const filtered = this.allCourses.filter((c) =>
                c.titulo.toLowerCase().includes(query) ||
                c.tag.toLowerCase().includes(query)
            );

            this.render(filtered);
        });
    }

    private render(cursos: Curso[]): void {
        if (!this.container) return;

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
    private escapeHtml(value: string): string {
        return value
            .replaceAll('&', '&amp;')
            .replaceAll('<', '&lt;')
            .replaceAll('>', '&gt;')
            .replaceAll('"', '&quot;')
            .replaceAll("'", '&#039;');
    }
}

class MenuNavigation {
    private btn: HTMLButtonElement | null;
    private menu: HTMLElement | null;

    constructor() {
        this.btn = document.getElementById('btnMenu') as HTMLButtonElement;
        this.menu = document.getElementById('menuLinks');

        if (this.btn && this.menu) {
            this.bindEvents();
        }
    }

    private bindEvents(): void {
        this.btn?.addEventListener('click', () => this.toggleMenu());

        // Fecha ao clicar em um link do menu
        this.menu?.addEventListener('click', (e: Event) => {
            const target = e.target as HTMLElement;
            if (target.tagName === 'A') this.closeMenu();
        });

        // Teclado: ESC fecha quando o menu estiver aberto
        document.addEventListener('keydown', (e: KeyboardEvent) => {
            if (e.key !== 'Escape') return;
            if (this.isOpen()) {
                this.closeMenu();
                this.btn?.focus();
            }
        });
    }

    private isOpen(): boolean {
        return !!this.menu?.classList.contains('active');
    }

    private toggleMenu(): void {
        if (!this.menu || !this.btn) return;

        const isOpenNow = this.menu.classList.toggle('active');
        this.btn.classList.toggle('open', isOpenNow);
        this.btn.setAttribute('aria-expanded', isOpenNow.toString());

        // Melhoria: ao abrir, joga foco para o primeiro link; ao fechar, devolve ao botão
        if (isOpenNow) {
            const firstLink = this.menu.querySelector('a') as HTMLAnchorElement | null;
            firstLink?.focus();
        } else {
            this.btn.focus();
        }
    }

    private closeMenu(): void {
        if (!this.menu || !this.btn) return;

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