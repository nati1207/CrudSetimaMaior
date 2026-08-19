import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform } from "react-native";
import { fazerLogin } from "../api/api";
import { useSessao } from "../context/SessaoContext";
import { cores, fontes } from "../theme";

export default function LoginScreen({ navigation }) {
  const { entrar } = useSessao();
  const [login, setLogin] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function aoEnviar() {
    setErro("");
    setEnviando(true);
    try {
      const resultado = await fazerLogin(login, senha);
      await entrar({ nome: resultado.nome, tipo: resultado.tipo });
      if (resultado.tipo === "admin") {
        navigation.replace("AdminList");
      } else {
        navigation.goBack();
      }
    } catch (e) {
      setErro(e.message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <KeyboardAvoidingView style={estilos.tela} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <View style={estilos.cabecalho}>
        <Text style={estilos.titulo}>Entrar na casa</Text>
        <Text style={estilos.subtitulo}>Acesse sua conta ou a administração.</Text>
      </View>

      {erro ? <Text style={estilos.erro}>{erro}</Text> : null}

      <View style={estilos.campo}>
        <Text style={estilos.rotulo}>LOGIN</Text>
        <TextInput
          style={estilos.input}
          value={login}
          onChangeText={setLogin}
          autoCapitalize="none"
          autoCorrect={false}
        />
      </View>

      <View style={estilos.campo}>
        <Text style={estilos.rotulo}>SENHA</Text>
        <TextInput style={estilos.input} value={senha} onChangeText={setSenha} secureTextEntry />
      </View>

      <TouchableOpacity style={estilos.botao} onPress={aoEnviar} disabled={enviando}>
        <Text style={estilos.botaoTexto}>{enviando ? "Entrando…" : "Entrar"}</Text>
      </TouchableOpacity>

      <TouchableOpacity style={estilos.rodape} onPress={() => navigation.replace("Cadastro")}>
        <Text style={estilos.rodapeTexto}>
          Primeira vez aqui? <Text style={{ color: cores.accent }}>Criar conta</Text>
        </Text>
      </TouchableOpacity>
    </KeyboardAvoidingView>
  );
}

const estilos = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.panelDark, padding: 26, justifyContent: "center", gap: 18 },
  cabecalho: { alignItems: "center", gap: 6, marginBottom: 10 },
  titulo: { fontFamily: fontes.display, fontSize: 28, color: cores.texto },
  subtitulo: { fontSize: 13, color: cores.textoMuted },
  erro: { color: cores.perigoTexto, fontSize: 13 },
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
  botao: { backgroundColor: cores.accent, borderRadius: 4, paddingVertical: 13, alignItems: "center", marginTop: 6 },
  botaoTexto: { color: cores.panelDark, fontWeight: "700", fontSize: 14 },
  rodape: { alignItems: "center", marginTop: 8 },
  rodapeTexto: { color: cores.textoMuted, fontSize: 13 }
});
