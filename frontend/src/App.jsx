import { useCallback, useEffect, useState } from "react";
import FormUsuario from "./FormUsuario.jsx";
import ListaUsuarios from "./ListaUsuarios.jsx";
import ModalEdicao from "./ModalEdicao.jsx";

const API_URL = "http://localhost:3000";

async function requisicao(caminho, opcoes) {
  const resposta = await fetch(`${API_URL}${caminho}`, opcoes);
  const dados = await resposta.json().catch(() => ({}));
  if (!resposta.ok) {
    throw new Error(dados.erro || `A API respondeu com status ${resposta.status}.`);
  }
  return dados;
}

function dataMinimaLocal() {
  const agora = new Date();
  const ajustar = (valor) => String(valor).padStart(2, "0");
  return `${agora.getFullYear()}-${ajustar(agora.getMonth() + 1)}-${ajustar(agora.getDate())}T${ajustar(agora.getHours())}:${ajustar(agora.getMinutes())}`;
}

function formatarData(dataHora) {
  const data = new Date(dataHora);
  if (Number.isNaN(data.getTime())) return dataHora;
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "long",
    timeStyle: "short",
  }).format(data);
}

export default function App() {
  const [usuarios, setUsuarios] = useState([]);
  const [agendamentos, setAgendamentos] = useState([]);
  const [pesquisa, setPesquisa] = useState("");
  const [dataFiltro, setDataFiltro] = useState("");
  const [usuarioEdicao, setUsuarioEdicao] = useState(null);
  const [carregandoUsuarios, setCarregandoUsuarios] = useState(true);
  const [carregandoAgendamentos, setCarregandoAgendamentos] = useState(true);
  const [salvandoUsuario, setSalvandoUsuario] = useState(false);
  const [salvandoAgendamento, setSalvandoAgendamento] = useState(false);
  const [mensagemErro, setMensagemErro] = useState("");
  const [mensagemSucesso, setMensagemSucesso] = useState("");
  const [jogadorSelecionado, setJogadorSelecionado] = useState("");
  const [dataHora, setDataHora] = useState("");

  const carregarUsuarios = useCallback(async (busca = pesquisa) => {
    setCarregandoUsuarios(true);
    try {
      const resultado = await requisicao(`/usuarios?busca=${encodeURIComponent(busca)}`);
      setUsuarios(resultado);
    } catch (error) {
      setMensagemErro(`Nao foi possivel carregar os jogadores: ${error.message}`);
    } finally {
      setCarregandoUsuarios(false);
    }
  }, [pesquisa]);

  const carregarAgendamentos = useCallback(async (data = dataFiltro) => {
    setCarregandoAgendamentos(true);
    try {
      const filtro = data ? `?data=${encodeURIComponent(data)}` : "";
      setAgendamentos(await requisicao(`/agendamentos${filtro}`));
    } catch (error) {
      setMensagemErro(`Nao foi possivel carregar as sessoes: ${error.message}`);
    } finally {
      setCarregandoAgendamentos(false);
    }
  }, [dataFiltro]);

  useEffect(() => {
    carregarUsuarios();
  }, [carregarUsuarios]);

  useEffect(() => {
    carregarAgendamentos();
  }, [carregarAgendamentos]);

  async function cadastrarUsuario(dados) {
    setMensagemErro("");
    setMensagemSucesso("");
    setSalvandoUsuario(true);
    try {
      await requisicao("/usuarios", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dados),
      });
      setMensagemSucesso("Jogador cadastrado com sucesso.");
      await carregarUsuarios();
      return true;
    } catch (error) {
      setMensagemErro(`Nao foi possivel cadastrar o jogador: ${error.message}`);
      return false;
    } finally {
      setSalvandoUsuario(false);
    }
  }

  async function salvarEdicao(id, dados) {
    setMensagemErro("");
    setMensagemSucesso("");
    setSalvandoUsuario(true);
    try {
      await requisicao(`/usuarios/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dados),
      });
      setUsuarioEdicao(null);
      setMensagemSucesso("Jogador atualizado com sucesso.");
      await carregarUsuarios();
    } catch (error) {
      setMensagemErro(`Nao foi possivel atualizar o jogador: ${error.message}`);
    } finally {
      setSalvandoUsuario(false);
    }
  }

  async function excluirUsuario(usuario) {
    setMensagemErro("");
    setMensagemSucesso("");
    try {
      await requisicao(`/usuarios/${usuario.id}`, { method: "DELETE" });
      setMensagemSucesso("Jogador excluido com sucesso.");
      await carregarUsuarios();
      await carregarAgendamentos();
    } catch (error) {
      setMensagemErro(`Nao foi possivel excluir o jogador: ${error.message}`);
    }
  }

  async function agendarSessao(event) {
    event.preventDefault();
    setMensagemErro("");
    setMensagemSucesso("");
    setSalvandoAgendamento(true);
    try {
      await requisicao("/agendamentos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          data_hora: dataHora,
          usuario_id: Number(jogadorSelecionado),
        }),
      });
      setMensagemSucesso("Sessao VIP agendada com sucesso.");
      setDataHora("");
      await carregarAgendamentos();
    } catch (error) {
      setMensagemErro(`Nao foi possivel agendar a sessao: ${error.message}`);
    } finally {
      setSalvandoAgendamento(false);
    }
  }

  return (
    <main className="page-shell">
      <header className="hero">
        <div className="hero-inner">
          <div className="brand-mark" aria-hidden="true">R</div>
          <div className="hero-copy">
            <p className="eyebrow">SEU PONTO DE ENCONTRO</p>
            <h1>Roblox <span>Hub</span></h1>
            <p className="hero-description">
              Encontre sua galera e marque a proxima aventura VIP.
            </p>
          </div>
          <div className="hero-badge"><span /> HUB ONLINE</div>
        </div>
      </header>

      <div className="content">
        {(mensagemErro || mensagemSucesso) && (
          <div className={`notice ${mensagemErro ? "notice-error" : "notice-success"}`} role="status">
            <span>{mensagemErro || mensagemSucesso}</span>
            <button
              aria-label="Fechar mensagem"
              className="notice-close"
              onClick={() => {
                setMensagemErro("");
                setMensagemSucesso("");
              }}
              type="button"
            >
              ×
            </button>
          </div>
        )}

        <section aria-labelledby="players-title" className="section">
          <div className="section-heading">
            <div>
              <p className="eyebrow">COMUNIDADE</p>
              <h2 id="players-title">Jogadores</h2>
            </div>
            <span className="count-pill">{usuarios.length} {usuarios.length === 1 ? "jogador" : "jogadores"}</span>
          </div>

          <div className="panel">
            <h3 className="panel-title">Adicionar jogador</h3>
            <FormUsuario carregando={salvandoUsuario} onCadastrar={cadastrarUsuario} />
          </div>

          <div className="list-heading">
            <h3>Lista de jogadores</h3>
            <label className="search-field">
              <span className="sr-only">Pesquisar jogador por nickname</span>
              <span aria-hidden="true" className="search-icon">⌕</span>
              <input
                onChange={(event) => setPesquisa(event.target.value)}
                placeholder="Buscar nickname..."
                type="search"
                value={pesquisa}
              />
            </label>
          </div>
          <ListaUsuarios
            busca={pesquisa}
            carregando={carregandoUsuarios}
            onEditar={setUsuarioEdicao}
            onExcluir={excluirUsuario}
            usuarios={usuarios}
          />
        </section>

        <section aria-labelledby="sessions-title" className="section sessions-section">
          <div className="section-heading">
            <div>
              <p className="eyebrow">JOGUE JUNTO</p>
              <h2 id="sessions-title">Sessoes VIP</h2>
            </div>
          </div>
          <div className="session-layout">
            <form className="panel session-form" onSubmit={agendarSessao}>
              <h3 className="panel-title">Agendar uma sessao</h3>
              <label>
                Jogador
                <select
                  onChange={(event) => setJogadorSelecionado(event.target.value)}
                  required
                  value={jogadorSelecionado}
                >
                  <option value="">Selecione um jogador</option>
                  {usuarios.map((usuario) => (
                    <option key={usuario.id} value={usuario.id}>{usuario.nome}</option>
                  ))}
                </select>
              </label>
              <label>
                Data e hora
                <input
                  min={dataMinimaLocal()}
                  onChange={(event) => setDataHora(event.target.value)}
                  required
                  type="datetime-local"
                  value={dataHora}
                />
              </label>
              <button
                className="button button-primary"
                disabled={salvandoAgendamento || usuarios.length === 0}
                type="submit"
              >
                {salvandoAgendamento ? "Agendando..." : "Agendar sessao VIP"}
              </button>
            </form>

            <div className="sessions-panel">
              <div className="list-heading session-list-heading">
                <h3>Proximas sessoes</h3>
                <label className="date-filter">
                  <span className="sr-only">Filtrar sessoes por data</span>
                  <input
                    onChange={(event) => setDataFiltro(event.target.value)}
                    type="date"
                    value={dataFiltro}
                  />
                </label>
              </div>
              {carregandoAgendamentos ? (
                <p className="empty-state" role="status">Carregando sessoes...</p>
              ) : agendamentos.length === 0 ? (
                <p className="empty-state">
                  {dataFiltro ? "Nenhuma sessao encontrada nessa data." : "Nenhuma sessao agendada ainda."}
                </p>
              ) : (
                <div className="session-list">
                  {agendamentos.map((sessao) => (
                    <article className="session-card" key={sessao.id}>
                      <div aria-hidden="true" className="session-icon">✦</div>
                      <div>
                        <h4>{sessao.jogador_nome}</h4>
                        <p>{formatarData(sessao.data_hora)}</p>
                      </div>
                      <span className="vip-tag">VIP</span>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
        <footer className="footer">Roblox Hub <span>·</span> Feito para jogar junto.</footer>
      </div>

      {usuarioEdicao && (
        <ModalEdicao
          carregando={salvandoUsuario}
          onFechar={() => setUsuarioEdicao(null)}
          onSalvar={salvarEdicao}
          usuario={usuarioEdicao}
        />
      )}
    </main>
  );
}
