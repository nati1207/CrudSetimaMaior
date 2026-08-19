import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { usuarioLogado, definirUsuarioLogado, sairDaSessao } from "../api/api";

const SessaoContext = createContext(null);

export function SessaoProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    usuarioLogado().then((salvo) => {
      setUsuario(salvo);
      setCarregando(false);
    });
  }, []);

  const entrar = useCallback(async (dadosUsuario) => {
    await definirUsuarioLogado(dadosUsuario);
    setUsuario(dadosUsuario);
  }, []);

  const sair = useCallback(async () => {
    await sairDaSessao();
    setUsuario(null);
  }, []);

  return (
    <SessaoContext.Provider value={{ usuario, carregando, entrar, sair }}>
      {children}
    </SessaoContext.Provider>
  );
}

export function useSessao() {
  const contexto = useContext(SessaoContext);
  if (!contexto) throw new Error("useSessao precisa estar dentro de um SessaoProvider");
  return contexto;
}
