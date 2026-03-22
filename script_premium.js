import { supabase } from './supabase.js';

// ==========================================
// DADOS INICIAIS (Fallback caso o DB esteja vazio ou falhe)
// ==========================================
const initialSkills = [
    {
        id: "1",
        titulo: "MEMORY_SYNC",
        descricao: "Sincronizacao de dados entre instancias antigravity via API Cloud.",
        categoria: "core",
        tags: ["sync", "backup", "cloud"],
        codigo: "init_sync --force"
    },
    {
        id: "2",
        titulo: "FRONTEND_DESIGN_PRO",
        descricao: "Componentes UI de alta fidelidade com estetica cyberpunk e layouts assimetricos.",
        categoria: "frontend",
        tags: ["css", "canvas", "motion"],
        codigo: "npm install @antigravity/ui-core"
    },
    {
        id: "3",
        titulo: "DEBUG_MATRIX",
        descricao: "Rastreamento de erros em tempo real com mapeamento de pilha avançado.",
        categoria: "core",
        tags: ["debug", "logs"],
        codigo: "debug --verbose --watch"
    }
];

let skills = [];
let currentCategory = 'all';
let searchQuery = '';

// Buscar do Supabase
async function loadDataAndRender() {
    try {
        const { data, error } = await supabase.from('skills').select('*').order('id', { ascending: false });
        if (error) throw error;
        skills = data && data.length > 0 ? data : initialSkills;
    } catch (e) {
        console.warn("Aviso: Supabase indisponível. Usando LocalStorage/Memória.", e);
        skills = JSON.parse(localStorage.getItem('skills_vault_data')) || initialSkills;
    }
    renderSkills();
}

// ==========================================
// INDEXEDDB SETUP (Para arquivos maiores)
// ==========================================
const dbName = "SkillsVaultDB";
const dbVersion = 1;
let db;

function initDB() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(dbName, dbVersion);
        
        request.onerror = (e) => reject("Erro ao abrir DB: " + e.target.error);
        
        request.onsuccess = (e) => {
            db = e.target.result;
            resolve(db);
        };
        
        request.onupgradeneeded = (e) => {
            const database = e.target.result;
            if (!database.objectStoreNames.contains("files")) {
                database.createObjectStore("files", { keyPath: "id" });
            }
        };
    });
}

// Inicializa DB imediatamente
initDB().catch(console.error);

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
const detailTitle = document.getElementById('detail-title');
const detailCategory = document.getElementById('detail-category');
const detailDesc = document.getElementById('detail-desc');
const detailCode = document.getElementById('detail-code');

// Formulário
const skillForm = document.getElementById('skill-form');

// ==========================================
// RENDERIZAÇÃO
// ==========================================

function renderSkills() {
    const filteredSkills = skills.filter(skill => {
        const matchesCategory = currentCategory === 'all' || skill.categoria === currentCategory;
        const matchesSearch = skill.titulo.toLowerCase().includes(searchQuery.toLowerCase()) || 
                             skill.descricao.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesCategory && matchesSearch;
    });

    grid.innerHTML = '';

    if (filteredSkills.length === 0) {
        grid.innerHTML = `
            <div style="grid-column: 1 / -1; text-align: center; color: var(--accent-primary); font-family: var(--font-mono); padding: 4rem; border: 1px dashed var(--border-tech);">
                [!] NO_SKILLS_FOUND_IN_THIS_SECTOR
            </div>
        `;
        return;
    }

    filteredSkills.forEach((skill, index) => {
        const tagsHTML = skill.tags ? skill.tags.map(tag => `<span class="tag-tech">${tag}</span>`).join('') : '';
        
        const card = document.createElement('div');
        card.className = 'skill-card';
        // Adicionar atraso de animação incremental
        card.style.animation = `fadeIn 0.4s ease forwards ${index * 0.1}s`;
        card.style.opacity = '0'; // Começa invisível para animação

        card.innerHTML = `
            <div class="skill-header">
                <div>[${skill.categoria.toUpperCase()}]</div>
                <div style="color: var(--text-mute);">ID:${skill.id.slice(-4)}</div>
            </div>
            <h3 class="skill-title">${skill.titulo}</h3>
            <p class="skill-desc">${skill.descricao}</p>
            <div class="skill-data">
                >_ STATUS: ACTIVE<br>
                >_ TYPE: MODULE
            </div>
            <div class="skill-footer">
                <div class="tags">
                    ${tagsHTML}
                </div>
                <button class="view-btn">
                    _OPEN <i class="fa-solid fa-angle-right"></i>
                </button>
            </div>
        `;

        card.addEventListener('click', () => {
            openDetailModal(skill);
        });

        grid.appendChild(card);
    });

    // Adicionar animação simples de FadeIn via style injetado se não houver no CSS
    if (!document.getElementById('anim-fade')) {
        const style = document.createElement('style');
        style.id = 'anim-fade';
        style.innerHTML = `@keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }`;
        document.head.appendChild(style);
    }
}

// ==========================================
// FUNCIONALIDADES MODAL
// ==========================================

function openDetailModal(skill) {
    detailTitle.textContent = skill.titulo;
    detailCategory.textContent = `[ CAT: ${skill.categoria.toUpperCase()} ]`;
    detailDesc.textContent = skill.descricao;
    detailCode.innerHTML = skill.codigo || "// SEM DADOS DE EXECUÇÃO";

    // Novos Campos
    const promptSection = document.getElementById('prompt-section');
    const detailPrompt = document.getElementById('detail-prompt');
    const repoSection = document.getElementById('repo-section');
    const detailRepo = document.getElementById('detail-repo');
    const copyBtn = document.getElementById('copy-prompt-btn');

    if (skill.prompt) {
        promptSection.style.display = 'block';
        detailPrompt.textContent = skill.prompt;
        
        // Lógica de copiar
        copyBtn.onclick = () => {
            navigator.clipboard.writeText(skill.prompt);
            const originalText = copyBtn.textContent;
            copyBtn.textContent = '[_COPIED]';
            copyBtn.style.color = 'var(--accent-secondary)';
            setTimeout(() => {
                copyBtn.textContent = originalText;
                copyBtn.style.color = '';
            }, 1500);
        };
    } else {
        promptSection.style.display = 'none';
    }

    if (skill.repo_url) {
        repoSection.style.display = 'block';
        detailRepo.href = skill.repo_url;
    } else {
        repoSection.style.display = 'none';
    }

    // Campo de Arquivo (IndexedDB)
    const fileSection = document.getElementById('file-section');
    const downloadBtn = document.getElementById('detail-download');

    if (db) {
        const transaction = db.transaction(["files"], "readonly");
        const store = transaction.objectStore("files");
        const request = store.get(skill.id);

        request.onsuccess = (e) => {
            const data = e.target.result;
            if (data && data.file) {
                fileSection.style.display = 'block';
                
                downloadBtn.onclick = () => {
                    const url = URL.createObjectURL(data.file);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = data.fileName || `${skill.titulo}_package.zip`;
                    document.body.appendChild(a);
                    a.click();
                    document.body.removeChild(a);
                    URL.revokeObjectURL(url);
                };
            } else {
                fileSection.style.display = 'none';
            }
        };
        request.onerror = () => {
            fileSection.style.display = 'none';
        };
    } else {
        fileSection.style.display = 'none';
    }

    modalDetails.style.display = 'flex';
}

function closeAllModals() {
    modalDetails.style.display = 'none';
    modalForm.style.display = 'none';
}

// ==========================================
// EVENT LISTENERS
// ==========================================

searchInput.addEventListener('input', (e) => {
    searchQuery = e.target.value;
    renderSkills();
});

categoryLinks.forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        categoryLinks.forEach(l => l.classList.remove('active'));
        link.classList.add('active');
        currentCategory = link.getAttribute('data-category');
        renderSkills();
    });
});

btnOpenForm.addEventListener('click', () => {
    modalForm.style.display = 'flex';
});

[closeDetails, closeForm, cancelForm].forEach(btn => {
    btn.addEventListener('click', closeAllModals);
});

window.addEventListener('click', (e) => {
    if (e.target === modalDetails || e.target === modalForm) {
        closeAllModals();
    }
});

skillForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const titulo = document.getElementById('titulo').value;
    const descricao = document.getElementById('descricao').value;
    const categoria = document.getElementById('categoria').value;
    const tagsInput = document.getElementById('tags').value;
    const prompt = document.getElementById('form-prompt').value;
    const repo_url = document.getElementById('form-repo').value;
    const codigo = document.getElementById('codigo').value;

    const tags = tagsInput ? tagsInput.split(',').map(tag => tag.trim()) : [];

    const newSkill = {
        id: Date.now().toString(),
        titulo: titulo.toUpperCase().replace(/\s+/g, '_'), 
        descricao,
        categoria,
        tags,
        prompt,
        repo_url,
        codigo
    };

    skills.unshift(newSkill);
    localStorage.setItem('skills_vault_data', JSON.stringify(skills));

    // Salvar no banco remoto Supabase silenciosamente
    supabase.from('skills').insert([newSkill]).then(({ error }) => {
        if(error) console.error("Erro Supabase Sync:", error);
    });

    // Salvar Arquivo no IndexedDB se houver
    const fileInput = document.getElementById('form-file');
    const file = fileInput.files[0];

    if (file && db) {
        const transaction = db.transaction(["files"], "readwrite");
        const store = transaction.objectStore("files");
        store.put({
            id: newSkill.id,
            file: file,
            fileName: file.name
        });

        transaction.oncomplete = () => {
            finalizeSave();
        };
        transaction.onerror = (e) => {
            console.error("Erro ao salvar arquivo:", e.target.error);
            finalizeSave(); 
        };
    } else {
        finalizeSave();
    }

    function finalizeSave() {
        skillForm.reset();
        closeAllModals();
        renderSkills();
    }
});

// ==========================================
// INICIALIZAÇÃO
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
    loadDataAndRender();
});
