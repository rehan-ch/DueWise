import { chipStyle, colors, gradients, styles } from "@/styles/index.styles";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import DateTimePicker, { DateTimePickerEvent } from "@react-native-community/datetimepicker";
import * as ImagePicker from "expo-image-picker";
import { LinearGradient } from "expo-linear-gradient";
import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  FlatList,
  Image,
  Modal,
  Pressable,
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
    const accentColor = status.kind === "expired" 
      ? colors.danger 
      : status.kind === "soon" 
      ? colors.warning 
      : status.kind === "ok" 
      ? colors.success 
      : colors.textLight;
  
    return (
      <Pressable
        onPress={() => openEdit(item)}
        onLongPress={() => deleteItem(item.id)}
        style={styles.card}
      >
        {/* Left accent bar */}
        <View style={[styles.cardAccent, { backgroundColor: accentColor }]} />
        
        {/* Main content */}
        <View style={styles.cardContent}>
          {/* Header with title and status chip */}
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle} numberOfLines={2}>{item.title}</Text>
            <View style={[styles.chip, { backgroundColor: cs.backgroundColor, borderColor: cs.borderColor }]}>
              <Text style={[styles.chipText, { color: cs.color }]}>{status.label}</Text>
            </View>
          </View>
  
          {/* Body with note */}
          {!!item.note && (
            <View style={styles.cardBody}>
              <Text style={styles.cardNote} numberOfLines={2}>{item.note}</Text>
            </View>
          )}
  
          {/* Footer with expiry info */}
          {!!item.expiryDate && (
            <View style={styles.cardFooter}>
              <View style={styles.cardMeta}>
                <Ionicons name="calendar-outline" size={14} color={colors.textLight} />
                <Text style={styles.cardMeta}>
                  {formatDate(item.expiryDate)}
                </Text>
              </View>
              {typeof status.daysLeft === "number" && status.daysLeft >= 0 && (
                <View style={styles.cardMeta}>
                  <Ionicons 
                    name={status.daysLeft <= 7 ? "time-outline" : "checkmark-circle-outline"} 
                    size={14} 
                    color={status.daysLeft <= 7 ? colors.warning : colors.success} 
                  />
                  <Text style={[styles.cardMeta, { color: status.daysLeft <= 7 ? colors.warning : colors.success }]}>
                    {status.daysLeft} day{status.daysLeft !== 1 ? "s" : ""} left
                  </Text>
                </View>
              )}
            </View>
          )}
          
          {!item.expiryDate && (
            <View style={styles.cardFooter}>
              <View style={styles.cardMeta}>
                <Ionicons name="information-circle-outline" size={14} color={colors.textLight} />
                <Text style={styles.cardMeta}>No expiry date set</Text>
              </View>
            </View>
          )}
        </View>
  
        {/* Image thumbnail */}
        {!!item.imageUri && (
          <View style={styles.cardImageContainer}>
            <Image source={{ uri: item.imageUri }} style={styles.thumb} />
          </View>
        )}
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
      <View style={styles.headerContainer}>
        <View style={styles.headerRow}>
          <LinearGradient
            colors={gradients.primary}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.headerIconContainer}
          >
            <Ionicons name="time" size={30} color="#fff" />
          </LinearGradient>
          <View style={styles.headerTextContainer}>
            <Text style={styles.header}>DueWise</Text>
            <Text style={styles.headerSubtitle}>Stay on top of your deadlines</Text>
          </View>
        </View>
        <LinearGradient
          colors={gradients.primary}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[styles.headerGradientLine, { width: 100 }]}
        />
      </View>

      <FlatList
        data={sortedItems}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={[
          styles.listContent,
          sortedItems.length === 0 && styles.emptyContainer,
        ]}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="document-text-outline" size={64} color={colors.textLight} style={styles.emptyIcon} />
            <Text style={styles.emptyText}>No entries yet</Text>
            <Text style={styles.emptySubtext}>Tap the + button to add your first item</Text>
          </View>
        }
      />

      {/* Add button centered with gradient */}
      <View style={styles.fabContainer}>
        <TouchableOpacity onPress={openAdd} activeOpacity={0.8}>
          <LinearGradient
            colors={gradients.fab}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.fab}
          >
            <Text style={styles.fabText}>＋</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>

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

            <View style={[styles.row, { marginTop: 20 }]}>
              <TouchableOpacity
                style={[styles.actionBtn, styles.cancelBtn]}
                onPress={() => {
                  setAddOpen(false);
                  setEditingId(null);
                  resetForm();
                }}
                activeOpacity={0.7}
              >
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity onPress={saveItem} activeOpacity={0.8} style={{ flex: 1, marginLeft: 12 }}>
                <LinearGradient
                  colors={gradients.primary}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={[styles.actionBtn, styles.saveBtn]}
                >
                  <Text style={styles.actionText}>{editingId ? "Update" : "Save"}</Text>
                </LinearGradient>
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
