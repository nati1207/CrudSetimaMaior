import React from "react";
import { View, Text, Image, StyleSheet } from "react-native";
import { caminhoFoto } from "../api/api";
import { formatarPreco } from "../utils/formatarPreco";
import { cores, fontes, raio } from "../theme";

export default function ProdutoCard({ produto }) {
  const foto = caminhoFoto(produto.FOTO);
  const esgotado = produto.ESTOQUE <= 0;

  return (
    <View style={estilos.card}>
      <View style={estilos.foto}>
        {foto ? (
          <Image source={{ uri: foto }} style={estilos.imagem} resizeMode="cover" />
        ) : (
          <Text style={estilos.fotoLegenda}>FOTO DO INSTRUMENTO</Text>
        )}
        {esgotado && (
          <View style={estilos.tagEsgotado}>
            <Text style={estilos.tagEsgotadoTexto}>Esgotado</Text>
          </View>
        )}
      </View>
      <View style={estilos.info}>
        <Text style={estilos.categoria}>{produto.CATEGORIA}</Text>
        <Text style={estilos.nome} numberOfLines={2}>{produto.NOME}</Text>
        <Text style={estilos.preco}>{formatarPreco(produto.VALOR)}</Text>
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: cores.panelDark,
    borderWidth: 1,
    borderColor: cores.border,
    borderRadius: raio,
    overflow: "hidden",
    margin: 6
  },
  foto: {
    aspectRatio: 4 / 3,
    backgroundColor: "#1a150e",
    alignItems: "center",
    justifyContent: "center",
    borderBottomWidth: 1,
    borderBottomColor: cores.border
  },
  imagem: { width: "100%", height: "100%" },
  fotoLegenda: {
    fontSize: 10,
    letterSpacing: 1,
    textTransform: "uppercase",
    color: cores.textoFaint,
    textAlign: "center",
    paddingHorizontal: 10
  },
  tagEsgotado: {
    position: "absolute",
    top: 10,
    left: 10,
    backgroundColor: cores.perigo,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 3
  },
  tagEsgotadoTexto: { color: cores.texto, fontSize: 10, textTransform: "uppercase", letterSpacing: 0.5 },
  info: { padding: 14, gap: 4 },
  categoria: { fontSize: 10, letterSpacing: 1, textTransform: "uppercase", color: cores.textoFaint },
  nome: { fontFamily: fontes.display, fontSize: 18, color: cores.texto, marginTop: 2 },
  preco: { fontSize: 15, color: cores.accent, marginTop: 4 }
});
