import React, { useEffect, useMemo, useState, useCallback } from "react";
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
import { buscarProdutos } from "../api/api";
import { useSessao } from "../context/SessaoContext";
import ProdutoCard from "../components/ProdutoCard";
import FiltroCategorias from "../components/FiltroCategorias";
import { cores, fontes } from "../theme";

export default function VitrineScreen({ navigation }) {
  const { usuario, sair } = useSessao();

  const [produtos, setProdutos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  const [filtrosAbertos, setFiltrosAbertos] = useState(false);
  const [busca, setBusca] = useState("");
  const [categorias, setCategorias] = useState([]);

  const carregarProdutos = useCallback(async () => {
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
      carregarProdutos();
    }, [carregarProdutos])
  );

  function alternarCategoria(categoria) {
    setCategorias((atual) =>
      atual.includes(categoria) ? atual.filter((c) => c !== categoria) : [...atual, categoria]
    );
  }

  const filtrados = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    return produtos.filter((produto) => {
      const bateCategoria = categorias.length === 0 || categorias.includes(produto.CATEGORIA);
      const bateBusca = !termo || produto.NOME.toLowerCase().includes(termo);
      return bateCategoria && bateBusca;
    });
  }, [produtos, categorias, busca]);

  return (
    <SafeAreaView style={estilos.tela}>
      <View style={estilos.cabecalho}>
        <View>
          <View style={estilos.marcaLinha}>
            <Text style={estilos.marcaNome}>Sétima Maior</Text>
            <Image source={require("../../assets/setima-maior-logo.png")} style={estilos.marcaLogo} />
          </View>
          <Text style={estilos.marcaSub}>Instrumentos de jazz</Text>
        </View>

        {usuario ? (
          <View style={estilos.areaSessao}>
            {usuario.tipo === "admin" ? (
              <TouchableOpacity
                style={estilos.btnContorno}
                onPress={() => navigation.navigate("AdminList")}
              >
                <Text style={estilos.btnContornoTexto}>Painel admin</Text>
              </TouchableOpacity>
            ) : (
              <Text style={estilos.usuarioNome}>Olá, {usuario.nome}</Text>
            )}
            <TouchableOpacity onPress={sair}>
              <Text style={estilos.btnFantasmaTexto}>Sair</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity style={estilos.btnContorno} onPress={() => navigation.navigate("Login")}>
            <Text style={estilos.btnContornoTexto}>Entrar</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={estilos.hero}>
        <Text style={estilos.eyebrow}>SELEÇÃO DA CASA</Text>
        <Text style={estilos.heroTitulo}>Instrumentos escolhidos um a um, no ouvido.</Text>
      </View>

      <View style={estilos.filtrosCabecalho}>
        <Text style={estilos.filtroTitulo}>FILTROS</Text>
        <TouchableOpacity onPress={() => setFiltrosAbertos((v) => !v)}>
          <Text style={estilos.btnFantasmaTexto}>{filtrosAbertos ? "Ocultar filtros" : "Mostrar filtros"}</Text>
        </TouchableOpacity>
      </View>

      {filtrosAbertos && (
        <View style={estilos.painelFiltros}>
          <TextInput
            style={estilos.campoBusca}
            placeholder="Nome do instrumento"
            placeholderTextColor={cores.textoFaint}
            value={busca}
            onChangeText={setBusca}
          />
          <FiltroCategorias selecionadas={categorias} aoAlternar={alternarCategoria} />
        </View>
      )}

      <View style={estilos.resultadosLinha}>
        <Text style={estilos.resultadosTexto}>
          {carregando ? "Carregando…" : `${filtrados.length} instrumento${filtrados.length === 1 ? "" : "s"}`}
        </Text>
      </View>

      {carregando ? (
        <ActivityIndicator color={cores.accent} style={{ marginTop: 40 }} />
      ) : erro ? (
        <Text style={estilos.vazio}>{erro}</Text>
      ) : (
        <FlatList
          data={filtrados}
          keyExtractor={(item) => String(item.ID)}
          numColumns={2}
          contentContainerStyle={{ padding: 10, paddingBottom: 40 }}
          renderItem={({ item }) => <ProdutoCard produto={item} />}
          ListEmptyComponent={<Text style={estilos.vazio}>Nenhum instrumento encontrado com esses filtros.</Text>}
          onRefresh={carregarProdutos}
          refreshing={false}
        />
      )}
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
  marcaNome: { fontFamily: fontes.display, fontSize: 20, color: cores.texto },
  marcaLogo: { width: 24, height: 24 },
  marcaSub: { fontSize: 9, letterSpacing: 1.5, textTransform: "uppercase", color: cores.textoMuted, marginTop: 2 },
  areaSessao: { flexDirection: "row", alignItems: "center", gap: 14 },
  usuarioNome: { color: cores.textoMuted, fontSize: 13 },
  btnContorno: { borderWidth: 1, borderColor: cores.accent, borderRadius: 4, paddingHorizontal: 14, paddingVertical: 8 },
  btnContornoTexto: { color: cores.accent, fontWeight: "700", fontSize: 13 },
  btnFantasmaTexto: { color: cores.textoSecundario, fontSize: 13 },
  hero: { paddingHorizontal: 18, paddingTop: 22, paddingBottom: 16, backgroundColor: cores.panelDark, borderBottomWidth: 1, borderBottomColor: cores.border },
  eyebrow: { fontSize: 11, letterSpacing: 2, color: cores.textoMuted, marginBottom: 8 },
  heroTitulo: { fontFamily: fontes.display, fontSize: 28, color: cores.texto, lineHeight: 32 },
  filtrosCabecalho: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 18, paddingTop: 16 },
  filtroTitulo: { fontSize: 11, letterSpacing: 1.5, color: cores.textoMuted },
  painelFiltros: { paddingHorizontal: 18, paddingTop: 14, gap: 14 },
  campoBusca: {
    backgroundColor: cores.panelDark,
    borderWidth: 1,
    borderColor: cores.borderLight,
    borderRadius: 4,
    color: cores.texto,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14
  },
  resultadosLinha: { paddingHorizontal: 18, paddingTop: 16, paddingBottom: 4 },
  resultadosTexto: { color: cores.textoMuted, fontSize: 13 },
  vazio: { color: cores.textoMuted, textAlign: "center", padding: 40 }
});
