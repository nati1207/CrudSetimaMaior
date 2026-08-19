import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { CATEGORIAS } from "../constants/categorias";
import { cores } from "../theme";

export default function FiltroCategorias({ selecionadas, aoAlternar }) {
  return (
    <View style={estilos.lista}>
      {CATEGORIAS.map((categoria) => {
        const marcado = selecionadas.includes(categoria);
        return (
          <TouchableOpacity
            key={categoria}
            style={estilos.opcao}
            onPress={() => aoAlternar(categoria)}
            activeOpacity={0.7}
          >
            <View style={[estilos.caixa, marcado && estilos.caixaMarcada]}>
              {marcado && <Text style={estilos.marca}>✓</Text>}
            </View>
            <Text style={estilos.texto}>{categoria}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const estilos = StyleSheet.create({
  lista: { gap: 4 },
  opcao: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 6 },
  caixa: {
    width: 18,
    height: 18,
    borderRadius: 3,
    borderWidth: 1,
    borderColor: cores.borderLighter,
    alignItems: "center",
    justifyContent: "center"
  },
  caixaMarcada: { backgroundColor: cores.accent, borderColor: cores.accent },
  marca: { color: cores.panelDark, fontSize: 12, fontWeight: "700" },
  texto: { color: cores.textoSecundario, fontSize: 14 }
});
