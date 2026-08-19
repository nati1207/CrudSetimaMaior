import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import * as ImagePicker from "expo-image-picker";
import { criarProduto, atualizarProduto, montarFormDataProduto, caminhoFoto } from "../api/api";
import { CATEGORIAS } from "../constants/categorias";
import { cores, fontes } from "../theme";

export default function AdminFormScreen({ route, navigation }) {
  const produtoExistente = route.params?.produto || null;
  const editando = Boolean(produtoExistente);

  const [nome, setNome] = useState(produtoExistente?.NOME || "");
  const [categoria, setCategoria] = useState(produtoExistente?.CATEGORIA || CATEGORIAS[0]);
  const [valor, setValor] = useState(produtoExistente ? String(produtoExistente.VALOR) : "");
  const [estoque, setEstoque] = useState(produtoExistente ? String(produtoExistente.ESTOQUE) : "");
  const [foto, setFoto] = useState(null); // nova foto escolhida (expo-image-picker)
  const [previewExistente] = useState(caminhoFoto(produtoExistente?.FOTO));

  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function escolherFoto() {
    const permissao = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissao.granted) {
      setErro("Permita o acesso às fotos para escolher uma imagem.");
      return;
    }
    const resultado = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8
    });
    if (!resultado.canceled) {
      setFoto(resultado.assets[0]);
    }
  }

  async function aoSalvar() {
    setErro("");

    if (!nome.trim() || !categoria || !valor || !estoque) {
      setErro("Preencha todos os campos obrigatórios.");
      return;
    }

    setEnviando(true);
    try {
      const dados = await montarFormDataProduto({ nome: nome.trim(), categoria, valor, estoque, foto });
      if (editando) {
        await atualizarProduto(produtoExistente.ID, dados);
      } else {
        await criarProduto(dados);
      }
      navigation.goBack();
    } catch (e) {
      setErro(e.message);
    } finally {
      setEnviando(false);
    }
  }

  const imagemPreview = foto?.uri || previewExistente;

  return (
    <SafeAreaView style={estilos.tela}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={estilos.conteudo}>
          <View>
            <Text style={estilos.titulo}>{editando ? "Editar instrumento" : "Novo instrumento"}</Text>
            <Text style={estilos.subtitulo}>Publica direto na vitrine.</Text>
          </View>

          <TouchableOpacity style={estilos.uploadArea} onPress={escolherFoto}>
            {imagemPreview ? (
              <Image source={{ uri: imagemPreview }} style={estilos.previewFoto} resizeMode="cover" />
            ) : (
              <>
                <Text style={estilos.uploadIcone}>↑</Text>
                <Text style={estilos.uploadTexto}>Toque para escolher a foto</Text>
                <Text style={estilos.uploadDica}>JPG ou PNG</Text>
              </>
            )}
          </TouchableOpacity>

          <View style={estilos.campo}>
            <Text style={estilos.rotulo}>NOME</Text>
            <TextInput
              style={estilos.input}
              value={nome}
              onChangeText={setNome}
              placeholder="Sax tenor Selmer Mark VI"
              placeholderTextColor={cores.textoFaint}
            />
          </View>

          <View style={estilos.campo}>
            <Text style={estilos.rotulo}>CATEGORIA</Text>
            <View style={estilos.seletor}>
              <Picker selectedValue={categoria} onValueChange={setCategoria} dropdownIconColor={cores.texto}>
                {CATEGORIAS.map((c) => (
                  <Picker.Item key={c} label={c} value={c} color={Platform.OS === "ios" ? cores.texto : undefined} />
                ))}
              </Picker>
            </View>
          </View>

          <View style={estilos.linhaDupla}>
            <View style={[estilos.campo, { flex: 1 }]}>
              <Text style={estilos.rotulo}>PREÇO</Text>
              <TextInput
                style={estilos.input}
                value={valor}
                onChangeText={setValor}
                keyboardType="decimal-pad"
                placeholder="0,00"
                placeholderTextColor={cores.textoFaint}
              />
            </View>
            <View style={[estilos.campo, { width: 110 }]}>
              <Text style={estilos.rotulo}>ESTOQUE</Text>
              <TextInput
                style={estilos.input}
                value={estoque}
                onChangeText={setEstoque}
                keyboardType="number-pad"
                placeholder="1"
                placeholderTextColor={cores.textoFaint}
              />
            </View>
          </View>

          {erro ? <Text style={estilos.erro}>{erro}</Text> : null}

          <View style={estilos.acoes}>
            <TouchableOpacity style={estilos.botaoPrimario} onPress={aoSalvar} disabled={enviando}>
              <Text style={estilos.botaoPrimarioTexto}>
                {enviando ? "Salvando…" : editando ? "Salvar" : "Cadastrar"}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity style={estilos.botaoFantasma} onPress={() => navigation.goBack()}>
              <Text style={estilos.btnFantasmaTexto}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const estilos = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.panel },
  conteudo: { padding: 22, gap: 18 },
  titulo: { fontFamily: fontes.display, fontSize: 22, color: cores.texto },
  subtitulo: { fontSize: 13, color: cores.textoMuted, marginTop: 2 },
  uploadArea: {
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: cores.borderLighter,
    backgroundColor: cores.bg,
    borderRadius: 4,
    padding: 22,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 140
  },
  uploadIcone: { fontSize: 20, color: cores.accent },
  uploadTexto: { color: cores.textoSecundario, fontSize: 13, marginTop: 6, textAlign: "center" },
  uploadDica: { color: cores.textoFaint, fontSize: 11, marginTop: 4 },
  previewFoto: { width: "100%", height: 140, borderRadius: 4 },
  campo: { gap: 7 },
  rotulo: { fontSize: 11, letterSpacing: 1.2, color: cores.textoMuted },
  input: {
    backgroundColor: cores.bg,
    borderWidth: 1,
    borderColor: cores.borderLight,
    borderRadius: 4,
    color: cores.texto,
    paddingHorizontal: 13,
    paddingVertical: 12,
    fontSize: 15
  },
  seletor: { backgroundColor: cores.bg, borderWidth: 1, borderColor: cores.borderLight, borderRadius: 4 },
  linhaDupla: { flexDirection: "row", gap: 14 },
  erro: { color: cores.perigoTexto, fontSize: 13 },
  acoes: { flexDirection: "row", gap: 10, marginTop: 4 },
  botaoPrimario: { flex: 1, backgroundColor: cores.accent, borderRadius: 4, paddingVertical: 13, alignItems: "center" },
  botaoPrimarioTexto: { color: cores.panelDark, fontWeight: "700", fontSize: 14 },
  botaoFantasma: {
    borderWidth: 1,
    borderColor: cores.borderLight,
    borderRadius: 4,
    paddingVertical: 13,
    paddingHorizontal: 18,
    alignItems: "center"
  },
  btnFantasmaTexto: { color: cores.textoSecundario, fontSize: 13 }
});
