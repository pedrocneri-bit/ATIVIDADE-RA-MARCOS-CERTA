export default function CardUsuario({ usuario, onEditar, onExcluir }) {
  function confirmarExclusao() {
    if (window.confirm(`Deseja excluir o jogador ${usuario.nome}?`)) {
      onExcluir(usuario);
    }
  }

  return (
    <article className="player-card">
      <div className="player-avatar" aria-hidden="true">
        {usuario.nome.trim().charAt(0).toUpperCase()}
      </div>
      <div className="player-details">
        <h3>{usuario.nome}</h3>
        <p>{usuario.email}</p>
      </div>
      <div className="card-actions">
        <button className="button button-quiet" onClick={() => onEditar(usuario)} type="button">
          Editar
        </button>
        <button className="button button-danger" onClick={confirmarExclusao} type="button">
          Excluir
        </button>
      </div>
    </article>
  );
}
