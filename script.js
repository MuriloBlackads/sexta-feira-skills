// ==========================================
// DADOS INICIAIS (FALLBACK)
// ==========================================
const initialSkills = [
    {
        id: "1",
        titulo: "Memory Sync",
        descricao: "Sincronização entre máquinas da memória do Antigravity, conhecimento e skills via APIs de armazenamento em nuvem.",
        categoria: "core",
        tags: ["sincronização", "backup", "nuvem"],
        codigo: "Usar quando configurar uma nova máquina, sincronizar memória entre computadores ou gerenciar skills entre contas."
    },
    {
        id: "2",
        titulo: "Frontend Design",
        descricao: "Criar interfaces de usuário (UI) de alta qualidade, modernas, responsivas e visualmente excelentes.",
        categoria: "frontend",
        tags: ["css", "design", "animações", "responsivo"],
        codigo: "Ideal para construir dashboards, sites interativos e componentes premium. Evite Tailwind a menos que solicitado."
    },
    {
        id: "3",
        titulo: "Depuração de Código (Debugging)",
        descricao: "Capacidade de rastrear erros complexos, analisar logs e corrigir bugs em código legado ou novo.",
        categoria: "core",
        tags: ["debug", "refatoração", "logs"],
        codigo: "Utilize logs detalhados e ferramentas de inspeção do navegador ou do terminal para rastrear a origem do erro."
    },
    {
        id: "4",
        titulo: "Automação de Tarefas",
        descricao: "Criação de scripts para automatizar processos repetitivos no sistema operacional ou navegador.",
        categoria: "tools",
        tags: ["scripts", "automacao", "produtividade"],
        codigo: "use run_command para executar scripts Python ou Node.js que automatizam tarefas de arquivo ou API."
    }
];

// ==========================================
// ESTADO DA APLICAÇÃO
// ==========================================
let skills = JSON.parse(localStorage.getItem('skills_vault_data')) || initialSkills;
let currentCategory = 'all';
let searchQuery = '';

// Se for a primeira vez (vazio no localStorage), salva os iniciais
if (!localStorage.getItem('skills_vault_data')) {
    localStorage.setItem('skills_vault_data', JSON.stringify(skills));
}

// ==========================================
// SELETORES DOM
// ==========================================
const grid = document.getElementById('skills-grid');
const searchInput = document.getElementById('search');
const categoryLinks = document.querySelectorAll('.nav-link[data-category]');

// Modals
const modalDetails = document.getElementById('modal-details');
const modalForm = document.getElementById('modal-form');

// Botões & Close
const btnOpenForm = document.getElementById('btn-open-form');
const closeDetails = document.getElementById('close-details');
const closeForm = document.getElementById('close-form');
const cancelForm = document.getElementById('cancel-form');

// Elementos do Modal de Detalhes
const detailIcon = document.getElementById('detail-icon');
const detailTitle = document.getElementById('detail-title');
const detailCategory = document.getElementById('detail-category');
const detailDesc = document.getElementById('detail-desc');
const detailCode = document.getElementById('detail-code');

// Elementos do Formulário
const skillForm = document.getElementById('skill-form');

// ==========================================
// RENDERIZAÇÃO
// ==========================================

function getCategoryIcon(cat) {
    const icons = {
        core: "fa-brain",
        frontend: "fa-code",
        backend: "fa-server",
        tools: "fa-screwdriver-wrench"
    };
    return icons[cat] || "fa-gear";
}

function renderSkills() {
    // Filtrar
    const filteredSkills = skills.filter(skill => {
        const matchesCategory = currentCategory === 'all' || skill.categoria === currentCategory;
        const matchesSearch = skill.titulo.toLowerCase().includes(searchQuery.toLowerCase()) || 
                             skill.descricao.toLowerCase().includes(searchQuery.toLowerCase()) ||
                             (skill.tags && skill.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase())));
        return matchesCategory && matchesSearch;
    });

    // Limpar Grid
    grid.innerHTML = '';

    // Renderizar Cards
    if (filteredSkills.length === 0) {
        grid.innerHTML = `
            <div style="grid-column: 1 / -1; text-align: center; color: var(--text-secondary); padding: 3rem;">
                <i class="fa-solid fa-folder-open" style="font-size: 3rem; margin-bottom: 1rem; color: var(--text-muted);"></i>
                <p>Nenhuma skill encontrada.</p>
            </div>
        `;
        return;
    }

    filteredSkills.forEach(skill => {
        const icon = getCategoryIcon(skill.categoria);
        const tagsHTML = skill.tags ? skill.tags.map(tag => `<span class="tag">${tag}</span>`).join('') : '';
        
        const card = document.createElement('div');
        card.className = 'skill-card glass glow-hover';
        card.innerHTML = `
            <div class="skill-header">
                <div class="skill-icon">
                    <i class="fa-solid ${icon}"></i>
                </div>
                <span class="skill-badge">${skill.categoria.toUpperCase()}</span>
            </div>
            <div>
                <h3 class="skill-title">${skill.titulo}</h3>
                <p class="skill-desc">${skill.descricao}</p>
            </div>
            <div class="skill-footer">
                <div class="skill-tags">
                    ${tagsHTML}
                </div>
                <button class="view-btn">
                    Ver <i class="fa-solid fa-chevron-right"></i>
                </button>
            </div>
        `;

        // Evento de clique para abrir detalhes
        card.addEventListener('click', () => {
            openDetailModal(skill);
        });

        grid.appendChild(card);
    });
}

// ==========================================
// FUNCIONALIDADES MODAL
// ==========================================

function openDetailModal(skill) {
    detailIcon.innerHTML = `<i class="fa-solid ${getCategoryIcon(skill.categoria)}"></i>`;
    detailTitle.textContent = skill.titulo;
    detailCategory.textContent = skill.categoria.toUpperCase();
    detailDesc.textContent = skill.descricao;
    detailCode.textContent = skill.codigo || "// Sem snippet de código disponível.";

    modalDetails.style.display = 'flex';
}

function closeAllModals() {
    modalDetails.style.display = 'none';
    modalForm.style.display = 'none';
}

// ==========================================
// EVENT LISTENERS
// ==========================================

// Barra de Pesquisa
searchInput.addEventListener('input', (e) => {
    searchQuery = e.target.value;
    renderSkills();
});

// Sidebar Filtros
categoryLinks.forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        
        // Remover active de todos
        categoryLinks.forEach(l => l.classList.remove('active'));
        
        // Adicionar active ao clicado
        link.classList.add('active');
        
        currentCategory = link.getAttribute('data-category');
        renderSkills();
    });
});

// Modals Open/Close
btnOpenForm.addEventListener('click', () => {
    modalForm.style.display = 'flex';
});

[closeDetails, closeForm, cancelForm].forEach(btn => {
    btn.addEventListener('click', closeAllModals);
});

// Fechar com clique fora do modal
window.addEventListener('click', (e) => {
    if (e.target === modalDetails || e.target === modalForm) {
        closeAllModals();
    }
});

// Formulário de Criação de Skill
skillForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const titulo = document.getElementById('titulo').value;
    const descricao = document.getElementById('descricao').value;
    const categoria = document.getElementById('categoria').value;
    const tagsInput = document.getElementById('tags').value;
    const codigo = document.getElementById('codigo').value;

    const tags = tagsInput ? tagsInput.split(',').map(tag => tag.trim()) : [];

    const newSkill = {
        id: Date.now().toString(),
        titulo,
        descricao,
        categoria,
        tags,
        codigo
    };

    // Adicionar ao array e salvar
    skills.unshift(newSkill); // Adiciona no início
    localStorage.setItem('skills_vault_data', JSON.stringify(skills));

    // Resetar e fechar
    skillForm.reset();
    closeAllModals();
    
    // Re-renderizar
    renderSkills();
});

// ==========================================
// INICIALIZAÇÃO
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
    renderSkills();
});
