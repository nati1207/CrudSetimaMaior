import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  Image,
  ActivityIndicator,
  StyleSheet,
  SafeAreaView
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { buscarProdutos, excluirProduto, caminhoFoto } from "../api/api";
import { useSessao } from "../context/SessaoContext";
import { formatarPreco } from "../utils/formatarPreco";
import { cores, fontes } from "../theme";
import ModalConfirmacao from "../components/ModalConfirmacao";

export default function AdminListScreen({ navigation }) {
  const { usuario, sair } = useSessao();

  // protege a tela: sem sessao de admin, volta pra vitrine
  // (um cliente logado nao pode entrar aqui, so quem tem TIPO "admin")
  useEffect(() => {
    if (!usuario || usuario.tipo !== "admin") {
      navigation.replace("Vitrine");
    }
  }, [usuario, navigation]);

  const [produtos, setProdutos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [busca, setBusca] = useState("");

  const carregarLista = useCallback(async () => {
    setCarregando(true);
    setErro("");
    try {
      const dados = await buscarProdutos();
      setProdutos(dados);
    } catch (e) {
      setErro(e.message);
    } finally {
      setCarregando(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      carregarLista();
    }, [carregarLista])
  );

  const filtrados = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    return termo ? produtos.filter((p) => p.NOME.toLowerCase().includes(termo)) : produtos;
  }, [produtos, busca]);

  const [produtoParaExcluir, setProdutoParaExcluir] = useState(null);
  const [excluindo, setExcluindo] = useState(false);
  const [erroExclusao, setErroExclusao] = useState("");

  function abrirConfirmacaoExclusao(produto) {
    setErroExclusao("");
    setProdutoParaExcluir(produto);
  }

  function fecharConfirmacaoExclusao() {
    if (excluindo) return; // não fecha no meio de uma exclusão em andamento
    setProdutoParaExcluir(null);
  }

  async function confirmarExclusao() {
    if (!produtoParaExcluir) return;
    setExcluindo(true);
    setErroExclusao("");
    try {
      // remove o registro no banco (o backend já apaga o arquivo em Server/uploads junto)
      await excluirProduto(produtoParaExcluir.ID);
      setProdutoParaExcluir(null);
      await carregarLista();
    } catch (e) {
      setErroExclusao(e.message);
    } finally {
      setExcluindo(false);
    }
  }

  async function aoSair() {
    await sair();
    navigation.replace("Vitrine");
  }

  if (!usuario || usuario.tipo !== "admin") return null;

  return (
    <SafeAreaView style={estilos.tela}>
      <View style={estilos.cabecalho}>
        <View>
          <View style={estilos.marcaLinha}>
            <Text style={estilos.marcaNome}>Sétima Maior</Text>
            <Image source={require("../../assets/setima-maior-logo.png")} style={estilos.marcaLogo} />
          </View>
          <Text style={estilos.marcaTag}>ADMINISTRAÇÃO</Text>
        </View>
        <View style={estilos.acoesCabecalho}>
          <TouchableOpacity style={estilos.btnContorno} onPress={() => navigation.navigate("Vitrine")}>
            <Text style={estilos.btnContornoTexto}>Ver vitrine</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={aoSair}>
            <Text style={estilos.btnFantasmaTexto}>Sair</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={estilos.listaCabecalho}>
        <View>
          <Text style={estilos.tituloLista}>Instrumentos</Text>
          <Text style={estilos.totalTexto}>
            {carregando ? "…" : `${filtrados.length} ${filtrados.length === 1 ? "item" : "itens"}`}
          </Text>
        </View>
        <TouchableOpacity
          style={estilos.btnNovo}
          onPress={() => navigation.navigate("AdminForm", {})}
        >
          <Text style={estilos.btnNovoTexto}>+ Novo</Text>
        </TouchableOpacity>
      </View>

      <TextInput
        style={estilos.campoBusca}
        placeholder="Buscar por nome"
        placeholderTextColor={cores.textoFaint}
        value={busca}
        onChangeText={setBusca}
      />

      {carregando ? (
        <ActivityIndicator color={cores.accent} style={{ marginTop: 40 }} />
      ) : erro ? (
        <Text style={estilos.vazio}>{erro}</Text>
      ) : (
        <FlatList
          data={filtrados}
          keyExtractor={(item) => String(item.ID)}
          contentContainerStyle={{ padding: 18, paddingTop: 10, gap: 12 }}
          renderItem={({ item }) => (
            <View style={estilos.linha}>
              {caminhoFoto(item.FOTO) ? (
                <Image source={{ uri: caminhoFoto(item.FOTO) }} style={estilos.foto} />
              ) : (
                <View style={estilos.fotoVazia} />
              )}
              <View style={estilos.infoLinha}>
                <Text style={estilos.nomeLinha} numberOfLines={1}>{item.NOME}</Text>
                <Text style={estilos.categoriaLinha}>{item.CATEGORIA}</Text>
                <Text style={estilos.detalheLinha}>
                  {formatarPreco(item.VALOR)} · Estoque: {item.ESTOQUE}
                </Text>
              </View>
              <View style={estilos.acoesLinha}>
                <TouchableOpacity onPress={() => navigation.navigate("AdminForm", { produto: item })}>
                  <Text style={estilos.linkAcao}>Editar</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => abrirConfirmacaoExclusao(item)}>
                  <Text style={[estilos.linkAcao, { color: cores.perigoTexto }]}>Excluir</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
          ListEmptyComponent={<Text style={estilos.vazio}>Nenhum instrumento cadastrado ainda.</Text>}
          onRefresh={carregarLista}
          refreshing={false}
        />
      )}

      <ModalConfirmacao
        visivel={Boolean(produtoParaExcluir)}
        eyebrow="Excluir instrumento"
        titulo={`Excluir "${produtoParaExcluir?.NOME ?? ""}"?`}
        mensagem={
          erroExclusao ||
          "A ação remove o item da vitrine, apaga o registro do banco de dados e a foto salva em Server/uploads, e não pode ser desfeita."
        }
        textoConfirmar={excluindo ? "Excluindo…" : "Excluir"}
        aoConfirmar={confirmarExclusao}
        aoCancelar={fecharConfirmacaoExclusao}
      />
    </SafeAreaView>
  );
}

const estilos = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.bg },
  cabecalho: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: cores.border,
    backgroundColor: cores.panelDark
  },
  marcaLinha: { flexDirection: "row", alignItems: "center", gap: 8 },
  marcaNome: { fontFamily: fontes.display, fontSize: 18, color: cores.texto },
  marcaLogo: { width: 22, height: 22 },
  marcaTag: { fontSize: 9, letterSpacing: 1.5, color: cores.textoFaint, marginTop: 2 },
  acoesCabecalho: { flexDirection: "row", alignItems: "center", gap: 14 },
  btnContorno: { borderWidth: 1, borderColor: cores.accent, borderRadius: 4, paddingHorizontal: 12, paddingVertical: 7 },
  btnContornoTexto: { color: cores.accent, fontWeight: "700", fontSize: 12 },
  btnFantasmaTexto: { color: cores.textoSecundario, fontSize: 13 },
  listaCabecalho: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    paddingHorizontal: 18,
    paddingTop: 18
  },
  tituloLista: { fontFamily: fontes.display, fontSize: 22, color: cores.texto },
  totalTexto: { color: cores.textoMuted, fontSize: 12, marginTop: 2 },
  btnNovo: { backgroundColor: cores.accent, borderRadius: 4, paddingHorizontal: 14, paddingVertical: 9 },
  btnNovoTexto: { color: cores.panelDark, fontWeight: "700", fontSize: 13 },
  campoBusca: {
    marginHorizontal: 18,
    marginTop: 14,
    backgroundColor: cores.panelDark,
    borderWidth: 1,
    borderColor: cores.borderLight,
    borderRadius: 4,
    color: cores.texto,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14
  },
  linha: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#221c13"
  },
  foto: { width: 48, height: 48, borderRadius: 4, backgroundColor: "#1a150e" },
  fotoVazia: { width: 48, height: 48, borderRadius: 4, backgroundColor: "#1a150e", borderWidth: 1, borderColor: cores.border },
  infoLinha: { flex: 1, gap: 2 },
  nomeLinha: { color: cores.texto, fontSize: 14, fontWeight: "500" },
  categoriaLinha: { color: cores.textoMuted, fontSize: 12 },
  detalheLinha: { color: cores.textoSecundario, fontSize: 12 },
  acoesLinha: { gap: 8, alignItems: "flex-end" },
  linkAcao: { color: cores.accent, fontSize: 13 },
  vazio: { color: cores.textoMuted, textAlign: "center", padding: 40 }
});
