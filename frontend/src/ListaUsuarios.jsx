import CardUsuario from "./CardUsuario.jsx";

export default function ListaUsuarios({
  usuarios,
  carregando,
  busca,
  onEditar,
  onExcluir,
}) {
  if (carregando) {
    return <p className="empty-state" role="status">Carregando jogadores...</p>;
  }
  if (usuarios.length === 0) {
    return (
      <p className="empty-state">
        {busca ? "Nenhum jogador encontrado para essa busca." : "Ainda nao ha jogadores cadastrados."}
      </p>
    );
  }
  return (
    <div className="player-list">
      {usuarios.map((usuario) => (
        <CardUsuario
          key={usuario.id}
          onEditar={onEditar}
          onExcluir={onExcluir}
          usuario={usuario}
        />
      ))}
    </div>
  );
}
