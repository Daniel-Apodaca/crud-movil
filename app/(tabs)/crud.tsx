import React, { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    FlatList,
    KeyboardAvoidingView,
    Modal,
    Platform,
    SafeAreaView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

interface Fact {
  id: number;
  text: string;
  source: string;
}

const API_URL = "https://uselessfacts.jsph.pl/api/v2/facts/random?language=en";
const INITIAL_COUNT = 10;

export default function CrudScreen() {
  const [facts, setFacts] = useState<Fact[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingFact, setEditingFact] = useState<Fact | null>(null);
  const [formFact, setFormFact] = useState("");
  const [formSource, setFormSource] = useState("");

  // ── READ ──────────────────────────────────────────────
  useEffect(() => {
    const fetchFacts = async () => {
      try {
        const promises = Array.from({ length: INITIAL_COUNT }, () =>
          fetch(API_URL).then((res) => res.json())
        );
        const results = await Promise.all(promises);
        const withIds: Fact[] = results.map((item, index) => ({
          id: Date.now() + index,
          text: item.text,
          source: item.source,
        }));
        setFacts(withIds);
      } catch {
        Alert.alert("Error", "No se pudieron cargar los facts.");
      } finally {
        setLoading(false);
      }
    };
    fetchFacts();
  }, []);

  // ── CREATE: abrir modal vacío ─────────────────────────
  const openCreate = () => {
    setEditingFact(null);
    setFormFact("");
    setFormSource("");
    setModalVisible(true);
  };

  // ── UPDATE: abrir modal con datos ─────────────────────
  const openEdit = (fact: Fact) => {
    setEditingFact(fact);
    setFormFact(fact.text);
    setFormSource(fact.source);
    setModalVisible(true);
  };

  // ── Guardar CREATE o UPDATE ───────────────────────────
  const handleSave = () => {
    if (!formFact.trim()) {
      Alert.alert("Campo vacío", "El fact no puede estar vacío.");
      return;
    }
    if (editingFact) {
      // UPDATE con .map()
      setFacts((prev) =>
        prev.map((f) =>
          f.id === editingFact.id
            ? { ...f, text: formFact, source: formSource || "manual" }
            : f
        )
      );
    } else {
      // CREATE con Date.now() como ID único
      const newFact: Fact = {
        id: Date.now(),
        text: formFact,
        source: formSource || "manual",
      };
      setFacts((prev) => [newFact, ...prev]);
    }
    setModalVisible(false);
  };

  // ── DELETE con .filter() ──────────────────────────────
  const handleDelete = (id: number) => {
    Alert.alert("Eliminar fact", "¿Quieres eliminar este dato curioso?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Eliminar",
        style: "destructive",
        onPress: () => setFacts((prev) => prev.filter((f) => f.id !== id)),
      },
    ]);
  };

  const renderItem = ({ item }: { item: Fact }) => (
    <View style={styles.card}>
      <Text style={styles.cardFact}>💡 {item.text}</Text>
      <Text style={styles.cardSource}>Fuente: {item.source}</Text>
      <View style={styles.cardActions}>
        <TouchableOpacity
          style={[styles.btn, styles.btnEdit]}
          onPress={() => openEdit(item)}
        >
          <Text style={styles.btnText}>✏️ Editar</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.btn, styles.btnDelete]}
          onPress={() => handleDelete(item.id)}
        >
          <Text style={styles.btnText}>🗑️ Eliminar</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.header}>🧠 Useless Facts</Text>
      <Text style={styles.subHeader}>uselessfacts.jsph.pl</Text>

      <TouchableOpacity style={styles.addBtn} onPress={openCreate}>
        <Text style={styles.addBtnText}>＋ Agregar Fact</Text>
      </TouchableOpacity>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#F4A261" />
          <Text style={styles.loadingText}>Cargando datos curiosos...</Text>
        </View>
      ) : (
        <FlatList
          data={facts}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          contentContainerStyle={{ paddingBottom: 40 }}
        />
      )}

      <Modal visible={modalVisible} animationType="slide" transparent>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.modalOverlay}
        >
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>
              {editingFact ? "✏️ Editar Fact" : "➕ Nuevo Fact"}
            </Text>

            <Text style={styles.label}>Dato curioso</Text>
            <TextInput
              style={[styles.input, styles.inputMulti]}
              value={formFact}
              onChangeText={setFormFact}
              placeholder="Escribe un dato curioso..."
              multiline
              numberOfLines={4}
            />

            <Text style={styles.label}>Fuente</Text>
            <TextInput
              style={styles.input}
              value={formSource}
              onChangeText={setFormSource}
              placeholder="Fuente (opcional)"
            />

            <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
              <Text style={styles.saveBtnText}>💾 Guardar</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.cancelBtn}
              onPress={() => setModalVisible(false)}
            >
              <Text style={styles.cancelBtnText}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FFF8F0", paddingHorizontal: 16 },
  header: { fontSize: 26, fontWeight: "bold", color: "#2D2D2D", marginTop: 16 },
  subHeader: { fontSize: 12, color: "#999", marginBottom: 12 },
  addBtn: {
    backgroundColor: "#F4A261",
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
    marginBottom: 16,
  },
  addBtnText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
  loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
  loadingText: { marginTop: 12, color: "#999", fontSize: 14 },
  card: {
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: "#F4A261",
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 3,
  },
  cardFact: { fontSize: 14, color: "#2D2D2D", lineHeight: 20, marginBottom: 8 },
  cardSource: { fontSize: 11, color: "#aaa", marginBottom: 10 },
  cardActions: { flexDirection: "row", gap: 8 },
  btn: { flex: 1, padding: 8, borderRadius: 8, alignItems: "center" },
  btnEdit: { backgroundColor: "#FFF3E0" },
  btnDelete: { backgroundColor: "#FDEEEE" },
  btnText: { fontWeight: "600", fontSize: 13 },
  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    backgroundColor: "rgba(0,0,0,0.45)",
    padding: 20,
  },
  modalBox: { backgroundColor: "#fff", borderRadius: 16, padding: 24 },
  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 16,
    color: "#2D2D2D",
  },
  label: { fontSize: 13, fontWeight: "600", color: "#555", marginBottom: 4 },
  input: {
    borderWidth: 1,
    borderColor: "#DDD",
    borderRadius: 10,
    padding: 10,
    fontSize: 14,
    marginBottom: 14,
    backgroundColor: "#FAFAFA",
  },
  inputMulti: { height: 100, textAlignVertical: "top" },
  saveBtn: {
    backgroundColor: "#F4A261",
    padding: 13,
    borderRadius: 10,
    alignItems: "center",
    marginBottom: 10,
  },
  saveBtnText: { color: "#fff", fontWeight: "bold", fontSize: 15 },
  cancelBtn: { alignItems: "center", padding: 8 },
  cancelBtnText: { color: "#999", fontSize: 14 },
});