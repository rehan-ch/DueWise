import AsyncStorage from "@react-native-async-storage/async-storage";
import DateTimePicker, { DateTimePickerEvent } from "@react-native-community/datetimepicker";
import * as ImagePicker from "expo-image-picker";
import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  FlatList,
  Image,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import "react-native-get-random-values";
import { v4 as uuidv4 } from "uuid";

type DueItem = {
  id: string;
  title: string;
  note?: string;
  expiryDate?: string; // ISO string or ""
  imageUri?: string;
  createdAt: string; // ISO
};

const STORAGE_KEY = "DUEWISE_ITEMS_V1";

export default function TabHomeScreen() {
  const [items, setItems] = useState<DueItem[]>([]);
  const [addOpen, setAddOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // form
  const [title, setTitle] = useState("");
  const [note, setNote] = useState("");
  const [expiryDate, setExpiryDate] = useState<string>("");
  const [imageUri, setImageUri] = useState("");
  const [showDatePicker, setShowDatePicker] = useState(false);

  const sortedItems = useMemo(() => {
    return [...items].sort((a, b) => {
      const ad = a.expiryDate ? new Date(a.expiryDate).getTime() : Infinity;
      const bd = b.expiryDate ? new Date(b.expiryDate).getTime() : Infinity;
      if (ad !== bd) return ad - bd;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [items]);

  useEffect(() => {
    loadItems();
  }, []);

  async function loadItems() {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      const parsed = raw ? (JSON.parse(raw) as DueItem[]) : [];
      setItems(Array.isArray(parsed) ? parsed : []);
    } catch (e) {
      console.warn(e);
      setItems([]);
    }
  }

  async function persistItems(next: DueItem[]) {
    setItems(next);
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch (e) {
      console.warn(e);
      Alert.alert("Storage error", "Could not save your entry.");
    }
  }

  function resetForm() {
    setTitle("");
    setNote("");
    setExpiryDate("");
    setImageUri("");
  }

  function onChangeDate(_event: DateTimePickerEvent, selected?: Date) {
    setShowDatePicker(false);
    if (!selected) return; // user cancelled
    // store as ISO
    setExpiryDate(selected.toISOString());
  }
  
  async function pickFromGallery() {
    const media = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!media.granted) {
      Alert.alert("Permission needed", "Please allow gallery access.");
      return;
    }
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.85,
    });
    if (!res.canceled) setImageUri(res.assets?.[0]?.uri || "");
  }

  async function captureWithCamera() {
    const cam = await ImagePicker.requestCameraPermissionsAsync();
    if (!cam.granted) {
      Alert.alert("Permission needed", "Please allow camera access.");
      return;
    }
    const res = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      quality: 0.85,
    });
    if (!res.canceled) setImageUri(res.assets?.[0]?.uri || "");
  }

  function formatDate(iso?: string) {
    if (!iso) return "";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "";
    return d.toLocaleDateString();
  }
  function startOfDay(d: Date) {
    return new Date(d.getFullYear(), d.getMonth(), d.getDate());
  }
  
  function getStatus(iso?: string) {
    if (!iso) return { label: "NO DATE", kind: "nodate" as const, daysLeft: null as number | null };
  
    const today = startOfDay(new Date()).getTime();
    const exp = startOfDay(new Date(iso)).getTime();
  
    const diffDays = Math.ceil((exp - today) / (1000 * 60 * 60 * 24));
  
    if (diffDays < 0) return { label: "EXPIRED", kind: "expired" as const, daysLeft: diffDays };
    if (diffDays <= 7) return { label: "DUE SOON", kind: "soon" as const, daysLeft: diffDays };
    return { label: "OK", kind: "ok" as const, daysLeft: diffDays };
  }
  
  function chipStyle(kind: "expired" | "soon" | "ok" | "nodate") {
    // simple, readable styles (no fancy colors)
    switch (kind) {
      case "expired":
        return { backgroundColor: "#ffe8e8", borderColor: "#ffb3b3", color: "#b00020" };
      case "soon":
        return { backgroundColor: "#fff4e5", borderColor: "#ffd19a", color: "#7a4a00" };
      case "ok":
        return { backgroundColor: "#eaffea", borderColor: "#baf0ba", color: "#0b5d1e" };
      case "nodate":
      default:
        return { backgroundColor: "#f2f2f2", borderColor: "#e2e2e2", color: "#444" };
    }
  }
  

  function quickSetExpiry(daysFromNow: number) {
    const d = new Date();
    d.setDate(d.getDate() + daysFromNow);
    setExpiryDate(d.toISOString());
  }

  async function deleteItem(id: string) {
    Alert.alert("Delete entry?", "This can’t be undone.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          await persistItems(items.filter((x) => x.id !== id));
        },
      },
    ]);
  }

  function renderItem({ item }: { item: DueItem }) {
    const status = getStatus(item.expiryDate);
    const cs = chipStyle(status.kind);
  
    return (
      <Pressable
        onPress={() => openEdit(item)}
        onLongPress={() => deleteItem(item.id)}
        style={styles.card}
      >
        <View style={{ flex: 1 }}>
          <View style={styles.titleRow}>
            <Text style={styles.cardTitle}>{item.title}</Text>
  
            <View style={[styles.chip, { backgroundColor: cs.backgroundColor, borderColor: cs.borderColor }]}>
              <Text style={[styles.chipText, { color: cs.color }]}>{status.label}</Text>
            </View>
          </View>
  
          {!!item.note && <Text style={styles.cardNote}>{item.note}</Text>}
  
          {!!item.expiryDate && (
            <Text style={styles.cardMeta}>
              Expiry: {formatDate(item.expiryDate)}
              {typeof status.daysLeft === "number" && status.daysLeft >= 0 ? ` • ${status.daysLeft} day(s) left` : ""}
            </Text>
          )}
        </View>
  
        {!!item.imageUri && <Image source={{ uri: item.imageUri }} style={styles.thumb} />}
      </Pressable>
    );
  }
  


  async function saveItem() {
    const t = title.trim();
    if (!t) {
      Alert.alert("Title required", "Please enter a title.");
      return;
    }
  
    if (editingId) {
      const next = items.map((x) =>
        x.id === editingId
          ? {
              ...x,
              title: t,
              note: note.trim() || "",
              expiryDate: expiryDate || "",
              imageUri: imageUri || "",
            }
          : x
      );
  
      await persistItems(next);
      setAddOpen(false);
      setEditingId(null);
      resetForm();
      return;
    }
  
    const newItem: DueItem = {
      id: uuidv4(),
      title: t,
      note: note.trim() || "",
      expiryDate: expiryDate || "",
      imageUri: imageUri || "",
      createdAt: new Date().toISOString(),
    };
  
    await persistItems([newItem, ...items]);
    setAddOpen(false);
    resetForm();
  }

  function openEdit(item: DueItem) {
    setEditingId(item.id);
    setTitle(item.title || "");
    setNote(item.note || "");
    setExpiryDate(item.expiryDate || "");
    setImageUri(item.imageUri || "");
    setAddOpen(true);
  }

  function openAdd() {
    setEditingId(null);
    resetForm();
    setAddOpen(true);
  }
  
  

  return (
    <View style={styles.container}>
      <Text style={styles.header}>DueWise</Text>

      <FlatList
        data={sortedItems}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={[
          styles.listContent,
          sortedItems.length === 0 && { flex: 1, justifyContent: "center" },
        ]}
        ListEmptyComponent={<Text style={styles.emptyText}>No entries yet. Tap + to add one.</Text>}
      />

      {/* Add button bottom-left */}
      <TouchableOpacity style={styles.fab} onPress={openAdd}>
        <Text style={styles.fabText}>＋</Text>
      </TouchableOpacity>

      {/* Add modal */}
      <Modal visible={addOpen} animationType="slide" transparent>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>{editingId ? "Edit Entry" : "Add Entry"}</Text>

            <Text style={styles.label}>Title *</Text>
            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder="e.g., Car Insurance"
              style={styles.input}
            />

            <Text style={styles.label}>Note</Text>
            <TextInput
              value={note}
              onChangeText={setNote}
              placeholder="Optional note"
              style={[styles.input, styles.textarea]}
              multiline
            />

            <Text style={styles.label}>Expiry date (optional)</Text>

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => setShowDatePicker(true)}
              style={styles.dateRow}
            >
              <Text style={styles.dateRowLabel}>Select date</Text>
              <Text style={styles.dateRowValue}>{expiryDate ? formatDate(expiryDate) : "No date"}</Text>
            </TouchableOpacity>

            <View style={[styles.row, { marginTop: 10 }]}>
              <TouchableOpacity style={styles.smallBtn} onPress={() => quickSetExpiry(7)}>
                <Text style={styles.smallBtnText}>+7d</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.smallBtn} onPress={() => quickSetExpiry(30)}>
                <Text style={styles.smallBtnText}>+30d</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.smallBtn} onPress={() => setExpiryDate("")}>
                <Text style={styles.smallBtnText}>Clear</Text>
              </TouchableOpacity>
            </View>


            {showDatePicker && (
              <DateTimePicker
                value={expiryDate ? new Date(expiryDate) : new Date()}
                mode="date"
                display="default"
                onChange={onChangeDate}
              />
            )}


            <Text style={styles.label}>Image (optional)</Text>
            <View style={styles.row}>
              <TouchableOpacity style={styles.smallBtn} onPress={pickFromGallery}>
                <Text style={styles.smallBtnText}>Gallery</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.smallBtn} onPress={captureWithCamera}>
                <Text style={styles.smallBtnText}>Camera</Text>
              </TouchableOpacity>
              {!!imageUri && (
                <TouchableOpacity style={styles.smallBtn} onPress={() => setImageUri("")}>
                  <Text style={styles.smallBtnText}>Remove</Text>
                </TouchableOpacity>
              )}
            </View>

            {!!imageUri && <Image source={{ uri: imageUri }} style={styles.preview} />}

            <View style={[styles.row, { marginTop: 14 }]}>
              <TouchableOpacity
                style={[styles.actionBtn, styles.cancelBtn]}
                onPress={() => {
                  setAddOpen(false);
                  setEditingId(null);
                  resetForm();
                }}
              >
                <Text style={[styles.actionText, { color: "#111" }]}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity style={[styles.actionBtn, styles.saveBtn]} onPress={saveItem}>
                <Text style={styles.actionText}>{editingId ? "Update" : "Save"}</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.hint}>Tip: long-press an entry to delete it.</Text>
          </View>
        </View>
      </Modal>
      {showDatePicker && (
        <DateTimePicker
          value={expiryDate ? new Date(expiryDate) : new Date()}
          mode="date"
          display="default"
          onChange={onChangeDate}
        />
      )}

    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 60, paddingHorizontal: 16, backgroundColor: "#fff" },
  header: { fontSize: 26, fontWeight: "700", marginBottom: 12 },

  listContent: { paddingBottom: 90 },
  emptyText: { textAlign: "center", opacity: 0.6, fontSize: 16 },

  card: {
    borderWidth: 1,
    borderColor: "#eee",
    borderRadius: 16,
    padding: 14,
    marginBottom: 10,
    flexDirection: "row",
    gap: 12,
    alignItems: "center",
  },
  cardTitle: { fontSize: 17, fontWeight: "700" },
  cardNote: { marginTop: 4, opacity: 0.75 },
  cardMeta: { marginTop: 6, opacity: 0.6, fontSize: 12 },
  thumb: { width: 54, height: 54, borderRadius: 12, backgroundColor: "#f2f2f2" },

  fab: {
    position: "absolute",
    left: 18,
    bottom: 22,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#111",
    alignItems: "center",
    justifyContent: "center",
    elevation: 3,
  },
  fabText: { color: "#fff", fontSize: 26, lineHeight: 26 },

  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.35)",
    justifyContent: "flex-end",
  },
  modalCard: {
    backgroundColor: "#fff",
    padding: 16,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  modalTitle: { fontSize: 18, fontWeight: "800", marginBottom: 10 },
  label: { fontSize: 12, opacity: 0.7, marginTop: 10, marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderColor: "#eee",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  textarea: { height: 90, textAlignVertical: "top" },

  row: { flexDirection: "row", alignItems: "center", gap: 10, flexWrap: "wrap" },
  smallBtn: {
    borderWidth: 1,
    borderColor: "#eee",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  smallBtnText: { fontWeight: "600" },
  dateText: { opacity: 0.7 },

  preview: { marginTop: 10, width: "100%", height: 180, borderRadius: 16 },

  actionBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 14,
    alignItems: "center",
  },
  cancelBtn: { backgroundColor: "#eee" },
  saveBtn: { backgroundColor: "#111" },
  actionText: { color: "#fff", fontWeight: "800" },

  hint: { marginTop: 10, fontSize: 12, opacity: 0.55, textAlign: "center" },
  dateRow: {
    borderWidth: 1,
    borderColor: "#eee",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  dateRowLabel: { fontWeight: "600" },
  dateRowValue: { opacity: 0.7 },  
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  chip: {
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  chipText: {
    fontSize: 11,
    fontWeight: "800",
  },
  
});
