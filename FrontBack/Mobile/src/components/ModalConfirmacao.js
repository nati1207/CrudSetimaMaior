import React from "react";
import { Modal, View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { cores, fontes } from "../theme";

// Alert.alert não funciona na web (react-native-web implementa como no-op),
// então a confirmação de exclusão usa um Modal de verdade — funciona igual
// na web e no app nativo.
export default function ModalConfirmacao({
  visivel,
  eyebrow,
  titulo,
  mensagem,
  textoConfirmar = "Confirmar",
  textoCancelar = "Cancelar",
  aoConfirmar,
  aoCancelar
}) {
  return (
    <Modal visible={visivel} transparent animationType="fade" onRequestClose={aoCancelar}>
      <View style={estilos.fundo}>
        <View style={estilos.caixa}>
          {eyebrow ? <Text style={estilos.eyebrow}>{eyebrow}</Text> : null}
          <Text style={estilos.titulo}>{titulo}</Text>
          {mensagem ? <Text style={estilos.mensagem}>{mensagem}</Text> : null}
          <View style={estilos.acoes}>
            <TouchableOpacity style={estilos.btnFantasma} onPress={aoCancelar}>
              <Text style={estilos.btnFantasmaTexto}>{textoCancelar}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={estilos.btnPerigo} onPress={aoConfirmar}>
              <Text style={estilos.btnPerigoTexto}>{textoConfirmar}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const estilos = StyleSheet.create({
  fundo: {
    flex: 1,
    backgroundColor: "rgba(8, 6, 4, 0.78)",
    alignItems: "center",
    justifyContent: "center",
    padding: 20
  },
  caixa: {
    width: "100%",
    maxWidth: 420,
    backgroundColor: cores.panelDark,
    borderWidth: 1,
    borderColor: cores.borderLight,
    borderRadius: 4,
    padding: 26
  },
  eyebrow: { fontSize: 11, letterSpacing: 2, color: cores.perigoTexto, marginBottom: 10 },
  titulo: { fontFamily: fontes.display, fontSize: 22, color: cores.texto, marginBottom: 10 },
  mensagem: { fontSize: 14, color: cores.textoSecundario, lineHeight: 20, marginBottom: 24 },
  acoes: { flexDirection: "row", gap: 10, justifyContent: "flex-end" },
  btnFantasma: {
    borderWidth: 1,
    borderColor: cores.borderLight,
    borderRadius: 4,
    paddingHorizontal: 16,
    paddingVertical: 11
  },
  btnFantasmaTexto: { color: cores.textoSecundario, fontSize: 13, fontWeight: "500" },
  btnPerigo: { backgroundColor: cores.perigo, borderRadius: 4, paddingHorizontal: 16, paddingVertical: 11 },
  btnPerigoTexto: { color: cores.texto, fontSize: 13, fontWeight: "700" }
});
