import { useEffect, useState } from "react";

export default function ModalEdicao({ usuario, onFechar, onSalvar, carregando }) {
  const [nome, setNome] = useState(usuario.nome);
  const [email, setEmail] = useState(usuario.email);

  useEffect(() => {
    setNome(usuario.nome);
    setEmail(usuario.email);
  }, [usuario]);

  async function enviarFormulario(event) {
    event.preventDefault();
    await onSalvar(usuario.id, { nome: nome.trim(), email: email.trim() });
  }

  return (
    <div className="modal-backdrop" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onFechar();
    }}>
      <section
        aria-labelledby="modal-title"
        aria-modal="true"
        className="modal"
        role="dialog"
      >
        <div className="modal-heading">
          <div>
            <p className="eyebrow">PERFIL DO JOGADOR</p>
            <h2 id="modal-title">Editar jogador</h2>
          </div>
          <button aria-label="Fechar edicao" className="icon-button" onClick={onFechar} type="button">
            ×
          </button>
        </div>
        <form className="form-grid" onSubmit={enviarFormulario}>
          <label>
            Nickname
            <input
              maxLength="120"
              onChange={(event) => setNome(event.target.value)}
              required
              value={nome}
            />
          </label>
          <label>
            Email
            <input
              maxLength="255"
              onChange={(event) => setEmail(event.target.value)}
              required
              type="email"
              value={email}
            />
          </label>
          <div className="modal-actions">
            <button className="button button-quiet" onClick={onFechar} type="button">
              Cancelar
            </button>
            <button className="button button-primary" disabled={carregando} type="submit">
              {carregando ? "Salvando..." : "Salvar alteracoes"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
