const API_URL = "https://delivery-p2-psi.onrender.com/produtos";

let produtos = [];

const gridProdutos = document.getElementById("grid-produtos");
const buscaInput = document.getElementById("busca");
const filtroCategoria = document.getElementById("filtro-categoria");
const listaAdmin = document.getElementById("lista-admin");

document.getElementById("btn-vitrine").onclick = () => alternarAba("vitrine");
document.getElementById("btn-admin").onclick = () => alternarAba("admin");

function alternarAba(aba) {
  document.getElementById("secao-vitrine").classList.toggle("oculto", aba !== "vitrine");
  document.getElementById("secao-admin").classList.toggle("oculto", aba !== "admin");
  document.getElementById("btn-vitrine").classList.toggle("ativo", aba === "vitrine");
  document.getElementById("btn-admin").classList.toggle("ativo", aba === "admin");
}

async function carregarProdutos() {
  try {
    const res = await fetch(API_URL);
    produtos = await res.json();
    renderizarVitrine();
    if (typeof renderizarAdmin === "function") renderizarAdmin();
  } catch (err) {
    gridProdutos.innerHTML = "<p>Aguardando API no Render acordar... recarregue em alguns segundos.</p>";
  }
}

function statusEstoque(qtd) {
  if (qtd <= 0) return { texto: "Esgotado", classe: "esgotado" };
  if (qtd <= 5) return { texto: `Últimas ${qtd} un.`, classe: "baixo" };
  return { texto: `Em estoque (${qtd})`, classe: "disponivel" };
}

function renderizarVitrine() {
  const termo = buscaInput.value.toLowerCase();
  const cat = filtroCategoria.value;

  const filtrados = produtos.filter(p => {
    const bateTexto = p.nome.toLowerCase().includes(termo) || p.descricao.toLowerCase().includes(termo);
    const bateCat = cat === "Todas" || p.categoria === cat;
    return bateTexto && bateCat;
  });

  gridProdutos.innerHTML = filtrados.map(p => {
    const st = statusEstoque(Number(p.estoque));
    return `
      <div class="card" onclick="abrirModal('${p.id}')">
        <div>
          <img src="${p.imagem}" alt="${p.nome}" />
          <small>${p.categoria} • ${p.volume}</small>
          <h3>${p.nome}</h3>
        </div>
        <div>
          <p class="preco">R$ ${Number(p.preco).toFixed(2)}</p>
          <span class="badge ${st.classe}">${st.texto}</span>
        </div>
      </div>
    `;
  }).join("");
}

buscaInput.addEventListener("input", renderizarVitrine);
filtroCategoria.addEventListener("change", renderizarVitrine);

function abrirModal(id) {
  const p = produtos.find(item => String(item.id) === String(id));
  if (!p) return;
  document.getElementById("modal-img").src = p.imagem;
  document.getElementById("modal-titulo").textContent = p.nome;
  document.getElementById("modal-categoria").textContent = `Categoria: ${p.categoria}`;
  document.getElementById("modal-volume").textContent = `Apresentação/Volume: ${p.volume}`;
  document.getElementById("modal-descricao").textContent = p.descricao;
  document.getElementById("modal-preco").textContent = `R$ ${Number(p.preco).toFixed(2)}`;
  document.getElementById("modal-estoque").textContent = `Quantidade disponível: ${p.estoque} unidades`;
  document.getElementById("modal-detalhes").classList.remove("oculto");
}

document.getElementById("fechar-modal").onclick = () => {
  document.getElementById("modal-detalhes").classList.add("oculto");
};

carregarProdutos();

function renderizarAdmin() {
  listaAdmin.innerHTML = produtos.map(p => `
    <tr>
      <td>${p.nome}</td>
      <td>${p.categoria}</td>
      <td>R$ ${Number(p.preco).toFixed(2)}</td>
      <td>
        <button onclick="alterarEstoque('${p.id}', -1)">-</button>
        <strong> ${p.estoque} </strong>
        <button onclick="alterarEstoque('${p.id}', 1)">+</button>
      </td>
      <td>
        <button onclick="editarProduto('${p.id}')">Editar</button>
        <button class="perigo" onclick="excluirProduto('${p.id}')">Excluir</button>
      </td>
    </tr>
  `).join("");
}

document.getElementById("form-produto").addEventListener("submit", async (e) => {
  e.preventDefault();
  const id = document.getElementById("prod-id").value;
  const dados = {
    nome: document.getElementById("prod-nome").value,
    categoria: document.getElementById("prod-categoria").value,
    preco: parseFloat(document.getElementById("prod-preco").value),
    estoque: parseInt(document.getElementById("prod-estoque").value, 10),
    volume: document.getElementById("prod-volume").value,
    imagem: document.getElementById("prod-imagem").value,
    descricao: document.getElementById("prod-descricao").value
  };

  if (id) {
    await fetch(`${API_URL}/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(dados)
    });
  } else {
    await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(dados)
    });
  }

  limparForm();
  carregarProdutos();
});

function editarProduto(id) {
  const p = produtos.find(item => String(item.id) === String(id));
  if (!p) return;
  document.getElementById("prod-id").value = p.id;
  document.getElementById("prod-nome").value = p.nome;
  document.getElementById("prod-categoria").value = p.categoria;
  document.getElementById("prod-preco").value = p.preco;
  document.getElementById("prod-estoque").value = p.estoque;
  document.getElementById("prod-volume").value = p.volume;
  document.getElementById("prod-imagem").value = p.imagem;
  document.getElementById("prod-descricao").value = p.descricao;
}

async function alterarEstoque(id, delta) {
  const p = produtos.find(item => String(item.id) === String(id));
  if (!p) return;
  const novoEstoque = Math.max(0, Number(p.estoque) + delta);
  await fetch(`${API_URL}/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ estoque: novoEstoque })
  });
  carregarProdutos();
}

async function excluirProduto(id) {
  await fetch(`${API_URL}/${id}`, { method: "DELETE" });
  carregarProdutos();
}

function limparForm() {
  document.getElementById("form-produto").reset();
  document.getElementById("prod-id").value = "";
}

document.getElementById("btn-cancelar").onclick = limparForm;