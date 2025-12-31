import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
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

export function chipStyle(kind: "expired" | "soon" | "ok" | "nodate") {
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

