// ===== Equivalente ao Front/js/api.js, falando com o mesmo backend (Server/index.js) =====
import { Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { API_URL } from "../config";

const CHAVE_SESSAO = "setimaMaiorSessao";

// monta a URL da foto salva pelo servidor (ou null se o produto nao tem foto)
export function caminhoFoto(foto) {
  return foto ? `${API_URL}/uploads/${foto}` : null;
}

// ---- produtos ----

export async function buscarProdutos() {
  const resposta = await fetch(`${API_URL}/produtos`);
  if (!resposta.ok) throw new Error("Não foi possível carregar os produtos");
  return resposta.json();
}

export async function criarProduto(formData) {
  const resposta = await fetch(`${API_URL}/produtos`, { method: "POST", body: formData });
  const dados = await resposta.json();
  if (!resposta.ok) throw new Error(dados.erro || "Erro ao cadastrar produto");
  return dados;
}

export async function atualizarProduto(id, formData) {
  const resposta = await fetch(`${API_URL}/produtos/${id}`, { method: "PUT", body: formData });
  const dados = await resposta.json();
  if (!resposta.ok) throw new Error(dados.erro || "Erro ao atualizar produto");
  return dados;
}

export async function excluirProduto(id) {
  const resposta = await fetch(`${API_URL}/produtos/${id}`, { method: "DELETE" });
  const dados = await resposta.json();
  if (!resposta.ok) throw new Error(dados.erro || "Erro ao excluir produto");
  return dados;
}

// ---- cadastro / login ----

export async function criarConta(nome, login, senha) {
  const resposta = await fetch(`${API_URL}/usuarios`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ nome, login, senha })
  });
  const dados = await resposta.json();
  if (!resposta.ok) throw new Error(dados.erro || "Não foi possível criar a conta");
  return dados;
}

export async function fazerLogin(login, senha) {
  const resposta = await fetch(`${API_URL}/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ login, senha })
  });
  const dados = await resposta.json();
  if (!resposta.ok) throw new Error(dados.erro || "Não foi possível entrar");
  return dados;
}

// ---- sessão simples (guardada no dispositivo via AsyncStorage) ----
// equivalente ao localStorage usado no site, sobrevive a fechar/abrir o app

export async function usuarioLogado() {
  const dados = await AsyncStorage.getItem(CHAVE_SESSAO);
  return dados ? JSON.parse(dados) : null;
}

export async function definirUsuarioLogado(usuario) {
  await AsyncStorage.setItem(CHAVE_SESSAO, JSON.stringify(usuario));
}

export async function sairDaSessao() {
  await AsyncStorage.removeItem(CHAVE_SESSAO);
}

// monta o FormData de um produto (nome/categoria/valor/estoque/foto) pra
// POST /produtos ou PUT /produtos/:id — a foto vem do expo-image-picker
export async function montarFormDataProduto({ nome, categoria, valor, estoque, foto }) {
  const dados = new FormData();
  dados.append("nome", nome);
  dados.append("categoria", categoria);
  dados.append("valor", valor);
  dados.append("estoque", estoque);

  if (foto) {
    const nomeArquivo = foto.fileName || `foto-${Date.now()}.jpg`;
    const extensao = (nomeArquivo.split(".").pop() || "jpg").toLowerCase();
    const tipo = extensao === "png" ? "image/png" : "image/jpeg";

    if (Platform.OS === "web") {
      // no navegador o expo-image-picker devolve uma data URI (base64), não
      // um arquivo de verdade — precisa virar um Blob antes de ir no FormData
      const resposta = await fetch(foto.uri);
      const blob = await resposta.blob();
      dados.append("foto", blob, nomeArquivo);
    } else {
      // no app nativo (Android/iOS) o fetch entende esse formato { uri, name, type }
      dados.append("foto", { uri: foto.uri, name: nomeArquivo, type: foto.mimeType || tipo });
    }
  }

  return dados;
}
