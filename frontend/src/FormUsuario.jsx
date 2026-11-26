import { useState } from "react";

export default function FormUsuario({ onCadastrar, carregando }) {
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");

  async function enviarFormulario(event) {
    event.preventDefault();
    const cadastrado = await onCadastrar({ nome: nome.trim(), email: email.trim() });
    if (cadastrado) {
      setNome("");
      setEmail("");
    }
  }

  return (
    <form className="form-grid" onSubmit={enviarFormulario}>
      <label>
        Nickname
        <input
          autoComplete="nickname"
          maxLength="120"
          name="nome"
          onChange={(event) => setNome(event.target.value)}
          placeholder="Ex.: Luna Pixel"
          required
          value={nome}
        />
      </label>
      <label>
        Email
        <input
          autoComplete="email"
          maxLength="255"
          name="email"
          onChange={(event) => setEmail(event.target.value)}
          placeholder="jogador@email.com"
          required
          type="email"
          value={email}
        />
      </label>
      <button className="button button-primary form-submit" disabled={carregando} type="submit">
        {carregando ? "Cadastrando..." : "Cadastrar jogador"}
      </button>
    </form>
  );
}
