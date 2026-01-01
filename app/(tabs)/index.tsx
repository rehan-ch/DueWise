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
  PanResponder,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import "react-native-get-random-values";
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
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

// Modal component with swipe and tap-outside-to-close
function ModalContent({
  onClose,
  editingId,
  title,
  setTitle,
  note,
  setNote,
  expiryDate,
  setExpiryDate,
  imageUri,
  setImageUri,
  showDatePicker,
  setShowDatePicker,
  quickSetExpiry,
  pickFromGallery,
  captureWithCamera,
  saveItem,
  formatDate,
}: {
  onClose: () => void;
  editingId: string | null;
  title: string;
  setTitle: (text: string) => void;
  note: string;
  setNote: (text: string) => void;
  expiryDate: string;
  setExpiryDate: (date: string) => void;
  imageUri: string;
  setImageUri: (uri: string) => void;
  showDatePicker: boolean;
  setShowDatePicker: (show: boolean) => void;
  quickSetExpiry: (days: number) => void;
  pickFromGallery: () => Promise<void>;
  captureWithCamera: () => Promise<void>;
  saveItem: () => Promise<void>;
  formatDate: (iso?: string) => string;
}) {
  const [showImageOptions, setShowImageOptions] = React.useState(false);
  const translateY = useSharedValue(0);
  const opacity = useSharedValue(1);

  const panResponder = React.useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, gestureState) => {
        // Only respond to downward swipes
        return gestureState.dy > 10;
      },
      onPanResponderGrant: () => {
        translateY.value = 0;
        opacity.value = 1;
      },
      onPanResponderMove: (_, gestureState) => {
        // Only allow downward swipes
        if (gestureState.dy > 0) {
          translateY.value = gestureState.dy;
          opacity.value = Math.max(0.3, 1 - gestureState.dy / 300);
        }
      },
      onPanResponderRelease: (_, gestureState) => {
        // If swiped down more than 100px, close modal
        if (gestureState.dy > 100 || gestureState.vy > 0.5) {
          // Fast linear animation for closing
          translateY.value = withTiming(500, { duration: 150 }, () => {
            runOnJS(onClose)();
          });
          opacity.value = withTiming(0, { duration: 150 });
        } else {
          // Quick snap back to original position
          translateY.value = withTiming(0, { duration: 200 });
          opacity.value = withTiming(1, { duration: 200 });
        }
      },
    })
  ).current;

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateY: translateY.value }],
      opacity: opacity.value,
    };
  });

  return (
    <View style={styles.modalBackdrop}>
      <Pressable style={{ flex: 1 }} onPress={onClose} />
      <Animated.View 
        style={animatedStyle}
        {...panResponder.panHandlers}
      >
          <View style={styles.modalCard}>
              {/* Drag handle area - swipe from here */}
              <View style={styles.modalDragHandle}>
                <View style={styles.modalDragIndicator} />
              </View>
              <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 12, marginBottom: 2 }}>
                <LinearGradient
                  colors={gradients.primary}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 18,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Ionicons 
                    name={editingId ? "create-outline" : "add"} 
                    size={20} 
                    color="#fff" 
                  />
                </LinearGradient>
                <Text style={styles.modalTitle}>{editingId ? "Edit Entry" : "Add Entry"}</Text>
              </View>

              <ScrollView 
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingBottom: 8 }}
                nestedScrollEnabled={true}
              >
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

                <View style={[styles.row, { marginTop: 6, gap: 8, flexWrap: "wrap" }]}>
                  <TouchableOpacity style={styles.smallBtn} onPress={() => quickSetExpiry(1)}>
                    <Text style={styles.smallBtnText}>+1</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.smallBtn} onPress={() => quickSetExpiry(3)}>
                    <Text style={styles.smallBtnText}>+3</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.smallBtn} onPress={() => quickSetExpiry(5)}>
                    <Text style={styles.smallBtnText}>+5</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.smallBtn} onPress={() => quickSetExpiry(7)}>
                    <Text style={styles.smallBtnText}>+7</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.smallBtn} onPress={() => setExpiryDate("")}>
                    <Text style={styles.smallBtnText}>Clear</Text>
                  </TouchableOpacity>
                </View>

              <Text style={styles.label}>Image (optional)</Text>
              <View style={styles.row}>
                <TouchableOpacity 
                  style={styles.imageBtn} 
                  onPress={() => setShowImageOptions(!showImageOptions)}
                >
                  <Ionicons name="camera-outline" size={20} color={colors.primary} />
                </TouchableOpacity>
                {!!imageUri && (
                  <TouchableOpacity 
                    style={styles.imageRemoveBtn} 
                    onPress={() => setImageUri("")}
                  >
                    <Ionicons name="close-circle" size={20} color={colors.danger} />
                  </TouchableOpacity>
                )}
              </View>
              
              {showImageOptions && (
                <View style={styles.imageOptionsContainer}>
                  <TouchableOpacity 
                    style={styles.imageOptionBtn}
                    onPress={() => {
                      setShowImageOptions(false);
                      captureWithCamera();
                    }}
                  >
                    <Ionicons name="camera" size={18} color={colors.primary} />
                    <Text style={styles.imageOptionText}>Camera</Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={styles.imageOptionBtn}
                    onPress={() => {
                      setShowImageOptions(false);
                      pickFromGallery();
                    }}
                  >
                    <Ionicons name="images-outline" size={18} color={colors.primary} />
                    <Text style={styles.imageOptionText}>Gallery</Text>
                  </TouchableOpacity>
                </View>
              )}

              {!!imageUri && <Image source={{ uri: imageUri }} style={styles.preview} />}
              </ScrollView>

              <View style={[styles.row, { marginTop: 10 }]}>
                <TouchableOpacity
                  style={[styles.actionBtn, styles.cancelBtn]}
                  onPress={onClose}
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

              <Text style={styles.hint}>Tip: swipe down or tap outside to close</Text>
            </View>
        </Animated.View>
    </View>
  );
}

export default function TabHomeScreen() {
  const [items, setItems] = useState<DueItem[]>([]);
  const [addOpen, setAddOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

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
      allowsEditing: false,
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
      allowsEditing: false,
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
    setDeleteConfirmId(id);
  }

  async function confirmDelete() {
    if (deleteConfirmId) {
      await persistItems(items.filter((x) => x.id !== deleteConfirmId));
      setDeleteConfirmId(null);
    }
  }

  function cancelDelete() {
    setDeleteConfirmId(null);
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
      closeModal();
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
    closeModal();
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

  function closeModal() {
    setAddOpen(false);
    setEditingId(null);
    resetForm();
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
      <Modal visible={addOpen} animationType="none" transparent>
        <ModalContent
          onClose={closeModal}
          editingId={editingId}
          title={title}
          setTitle={setTitle}
          note={note}
          setNote={setNote}
          expiryDate={expiryDate}
          setExpiryDate={setExpiryDate}
          imageUri={imageUri}
          setImageUri={setImageUri}
          showDatePicker={showDatePicker}
          setShowDatePicker={setShowDatePicker}
          quickSetExpiry={quickSetExpiry}
          pickFromGallery={pickFromGallery}
          captureWithCamera={captureWithCamera}
          saveItem={saveItem}
          formatDate={formatDate}
        />
      </Modal>

      {/* Delete confirmation modal */}
      <Modal visible={!!deleteConfirmId} animationType="fade" transparent>
        <View style={styles.deleteModalBackdrop}>
          <Pressable style={{ flex: 1 }} onPress={cancelDelete} />
          <View style={styles.deleteModalCard}>
            <View style={styles.deleteModalIconContainer}>
              <LinearGradient
                colors={gradients.danger}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.deleteModalIcon}
              >
                <Ionicons name="trash-outline" size={32} color="#fff" />
              </LinearGradient>
            </View>
            <Text style={styles.deleteModalTitle}>Delete Entry?</Text>
            <Text style={styles.deleteModalMessage}>
              This action cannot be undone. The entry will be permanently deleted.
            </Text>
            <View style={styles.deleteModalActions}>
              <TouchableOpacity
                style={styles.deleteCancelBtn}
                onPress={cancelDelete}
                activeOpacity={0.7}
              >
                <Text style={styles.deleteCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.deleteConfirmBtn}
                onPress={confirmDelete}
                activeOpacity={0.8}
              >
                <LinearGradient
                  colors={gradients.danger}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.deleteConfirmGradient}
                >
                  <Text style={styles.deleteConfirmText}>Delete</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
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
