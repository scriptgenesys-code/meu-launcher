/**
 * PARCEIRO DE PROGRAMAÇÃO - LAUNCHER V24 (ANTI-DUPLICIDADE)
 * DESIGN: Glassmorphism / Dark Mode Auto
 * CORREÇÃO: Remove versões antigas antes de iniciar para evitar painéis duplicados.
 */

(function() {
    // === 0. LIMPEZA DE INSTÂNCIAS ANTERIORES ===
    // Remove qualquer versão anterior do Launcher que já esteja rodando na página.
    const removerAntigo = (id) => {
        const el = document.getElementById(id);
        if (el) el.remove();
    };
    removerAntigo('lp-float');
    removerAntigo('lp-panel');
    removerAntigo('lp-estilos-v24');

    const CONFIG = {
        urlBase: "https://revan-atendimento.brisanet.net.br/#/yoda/attendance/",
        corPrimaria: "#e11c2a",
        storageKeyCount: "lp_total_concluidos",
        storageKeyList: "lp_chamados_feitos",
        somNotificacao: "https://actions.google.com/sounds/v1/notifications/done.ogg"
    };

    // Inicialização da Memória Persistente
    if (!localStorage.getItem(CONFIG.storageKeyCount)) localStorage.setItem(CONFIG.storageKeyCount, "0");
    if (!localStorage.getItem(CONFIG.storageKeyList)) localStorage.setItem(CONFIG.storageKeyList, JSON.stringify([]));

    const estilos = `
        :root {
            --lp-bg: rgba(255, 255, 255, 0.85);
            --lp-text: #1a1a1a;
            --lp-card-bg: #ffffff;
            --lp-border: rgba(0, 0, 0, 0.1);
        }
        @media (prefers-color-scheme: dark) {
            :root {
                --lp-bg: rgba(30, 30, 30, 0.9);
                --lp-text: #f0f0f0;
                --lp-card-bg: #2d2d2d;
                --lp-border: rgba(255, 255, 255, 0.1);
            }
        }

        #lp-float { 
            position: fixed; bottom: 30px; right: 30px; z-index: 10000;
            width: 65px; height: 65px; background: linear-gradient(135deg, #e11c2a 0%, #8b111a 100%);
            border-radius: 22px; display: flex; align-items: center; justify-content: center;
            color: white; cursor: grab; box-shadow: 0 10px 25px rgba(225, 28, 42, 0.4);
            font-size: 28px; user-select: none; touch-action: none;
            will-change: transform;
        }
        #lp-float:active { cursor: grabbing; }

        #lp-panel { 
            position: fixed; top: 40px; right: 40px; z-index: 10001;
            width: 440px; background: var(--lp-bg); backdrop-filter: blur(15px);
            border-radius: 24px; border: 1px solid var(--lp-border);
            box-shadow: 0 20px 60px rgba(0,0,0,0.2); display: none;
            font-family: 'Segoe UI', system-ui, sans-serif; overflow: hidden; color: var(--lp-text);
            will-change: transform;
        }

        .lp-header { 
            background: linear-gradient(135deg, rgba(225, 28, 42, 0.95) 0%, rgba(139, 17, 26, 0.95) 100%);
            color: white; padding: 20px 25px; cursor: move; display: flex; justify-content: space-between; align-items: center;
        }
        .lp-body { padding: 20px; }
        .lp-search-box {
            background: rgba(120,120,120,0.1); border-radius: 12px; padding: 10px 15px;
            display: flex; align-items: center; margin-bottom: 15px;
        }
        .lp-search-box input { background: none; border: none; outline: none; width: 100%; color: var(--lp-text); margin-left: 10px; }
        .lp-list { max-height: 300px; overflow-y: auto; padding-right: 5px; }
        .lp-card {
            background: var(--lp-card-bg); border-radius: 16px; padding: 12px; margin-bottom: 10px;
            display: flex; justify-content: space-between; align-items: center;
            border: 1px solid var(--lp-border); transition: 0.3s;
        }
        .lp-card.is-done { opacity: 0.6; border-left: 5px solid #2ecc71; background: rgba(46, 204, 113, 0.1); }
        .lp-btn-action { background: #007bff; color: white; border: none; border-radius: 8px; padding: 6px 12px; font-size: 11px; cursor: pointer; font-weight: 600; }
        .lp-main-btn { width:100%; padding:15px; margin-top:10px; background:linear-gradient(135deg, #e11c2a 0%, #b3141f 100%); color:white; border:none; border-radius:12px; font-weight:bold; cursor:pointer; }
        .lp-csv-btn { width:100%; padding:10px; margin-top:8px; background:#2ecc71; color:white; border:none; border-radius:12px; font-weight:bold; cursor:pointer; }
        .lp-footer { margin-top: 15px; padding-top: 15px; border-top: 1px solid var(--lp-border); display: flex; justify-content: space-between; font-size: 12px; }
        .lp-status-bar { background: #fff3cd; color: #856404; padding: 10px; border-radius: 8px; margin-bottom: 10px; font-size: 12px; display: none; text-align: center; }
    `;

    const styleSheet = document.createElement("style");
    styleSheet.id = 'lp-estilos-v24';
    styleSheet.innerText = estilos;
    document.head.appendChild(styleSheet);

    const audio = new Audio(CONFIG.somNotificacao);

    // LÓGICA DE ARRASTO VELOZ
    function makeDraggable(el, handle) {
        let active = false, currentX, currentY, initialX, initialY, xOffset = 0, yOffset = 0;
        handle.addEventListener("mousedown", (e) => {
            if (e.target.tagName === 'INPUT' || e.target.tagName === 'BUTTON') return;
            initialX = e.clientX - xOffset; initialY = e.clientY - yOffset;
            if (e.target === handle || handle.contains(e.target)) active = true;
        });
        document.addEventListener("mouseup", () => { active = false; initialX = currentX; initialY = currentY; });
        document.addEventListener("mousemove", (e) => {
            if (active) {
                e.preventDefault();
                currentX = e.clientX - initialX; currentY = e.clientY - initialY;
                xOffset = currentX; yOffset = currentY;
                el.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`;
            }
        });
    }

    const float = document.createElement('div');
    float.id = 'lp-float'; float.innerHTML = '🚀';
    document.body.appendChild(float);
    makeDraggable(float, float);

    const panel = document.createElement('div');
    panel.id = 'lp-panel';
    document.body.appendChild(panel);

    float.onclick = () => render();

    function render() {
        const feitos = JSON.parse(localStorage.getItem(CONFIG.storageKeyList) || "[]");
        const cards = Array.from(document.querySelectorAll('app-custom-panel-card, li.list-item')).map((el, i) => {
            const txt = el.innerText;
            const match = txt.match(/#(\d+)/);
            const proto = match ? match[1] : null;
            const linhas = txt.split('\n').filter(t => t.trim() !== "");
            const cliente = linhas[linhas.length - 1] || "N/A";
            const btnIniciar = Array.from(el.querySelectorAll('button')).find(b => b.innerText.includes("Iniciar") || b.classList.contains('btn-green'));
            return { id:i, proto, cliente, el, btnIniciar, concluido: feitos.includes(proto) };
        }).filter(c => c.proto);

        panel.innerHTML = `
            <div class="lp-header"><span>🚀 LAUNCHER ELITE V24</span><button id="lp-min" style="background:none; border:none; color:white; cursor:pointer; font-size:24px;">&times;</button></div>
            <div class="lp-body">
                <div class="lp-search-box">🔍 <input type="text" id="lp-search" placeholder="Buscar cliente ou protocolo..."></div>
                <div id="lp-status" class="lp-status-bar"></div>
                <div class="lp-list">
                    ${cards.map(c => `
                        <div class="lp-card ${c.concluido ? 'is-done' : ''}" id="card-${c.proto}">
                            <div>
                                <strong style="display:block; font-size:13px;">#${c.proto} ${c.concluido ? '✅' : ''}</strong>
                                <small style="color:#888; font-size:10px;">${c.cliente.substring(0,35)}</small>
                            </div>
                            <div style="display:flex; align-items:center; gap:8px;">
                                <input type="checkbox" class="lp-chk" data-proto="${c.proto}" data-cli="${c.cliente}" style="width:18px; height:18px;">
                                <button class="lp-btn-action" onclick="window.open('${CONFIG.urlBase}${c.proto}', '_blank')">ABRIR</button>
                            </div>
                        </div>`).join('')}
                </div>
                <button id="lp-run" class="lp-main-btn">⚡ INICIAR SEQUENCIAL</button>
                <button id="lp-csv-btn" class="lp-csv-btn">📊 EXPORTAR RELATÓRIO</button>
                <div class="lp-footer">
                    <span>Produtividade: <strong>${localStorage.getItem(CONFIG.storageKeyCount)}</strong></span>
                    <button id="lp-reset" style="background:none; border:none; color:#e11c2a; cursor:pointer; text-decoration:underline;">Zerar</button>
                </div>
            </div>`;

        float.style.display = 'none';
        panel.style.display = 'block';
        makeDraggable(panel, panel.querySelector('.lp-header'));

        document.getElementById('lp-search').oninput = (e) => {
            const t = e.target.value.toLowerCase();
            document.querySelectorAll('.lp-card').forEach(i => i.style.display = i.innerText.toLowerCase().includes(t) ? 'flex' : 'none');
        };

        document.getElementById('lp-csv-btn').onclick = () => {
            const sel = Array.from(document.querySelectorAll('.lp-chk:checked'));
            if (!sel.length) return alert("Selecione itens!");
            const d = [["Protocolo", "Cliente", "Link"]];
            sel.forEach(c => d.push([c.dataset.proto, c.dataset.cli, CONFIG.urlBase + c.dataset.proto]));
            const csv = "\uFEFF" + d.map(l => l.map(v => `"${v}"`).join(";")).join("\n");
            const link = document.createElement("a");
            link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
            link.download = `relatorio_brisa_${Date.now()}.csv`;
            link.click();
        };

        document.getElementById('lp-run').onclick = async () => {
            const selected = Array.from(document.querySelectorAll('.lp-chk:checked'));
            const status = document.getElementById('lp-status');
            status.style.display = 'block';
            for (let chk of selected) {
                const c = cards.find(i => i.proto === chk.dataset.proto);
                status.innerHTML = `🛠️ Atendendo: <b>#${c.proto}</b>`;
                audio.play();
                if (c.btnIniciar) c.btnIniciar.click();
                const win = window.open(CONFIG.urlBase + c.proto, '_blank');
                while(win && !win.closed) await new Promise(r => setTimeout(r, 1000));
                
                let feitos = JSON.parse(localStorage.getItem(CONFIG.storageKeyList));
                if (!feitos.includes(c.proto)) {
                    feitos.push(c.proto);
                    localStorage.setItem(CONFIG.storageKeyList, JSON.stringify(feitos));
                    localStorage.setItem(CONFIG.storageKeyCount, (parseInt(localStorage.getItem(CONFIG.storageKeyCount)) + 1).toString());
                }
            }
            status.style.display = 'none'; render();
        };

        document.getElementById('lp-min').onclick = () => { panel.style.display='none'; float.style.display='flex'; };
        document.getElementById('lp-reset').onclick = () => { if(confirm("Zerar?")) { localStorage.clear(); render(); } };
    }
})();
