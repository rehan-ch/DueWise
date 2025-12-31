import { StyleSheet } from "react-native";

// Modern color palette
export const colors = {
  primary: "#6366f1", // Indigo
  primaryDark: "#4f46e5",
  primaryLight: "#818cf8",
  secondary: "#8b5cf6", // Purple
  accent: "#ec4899", // Pink
  success: "#10b981", // Green
  warning: "#f59e0b", // Amber
  danger: "#ef4444", // Red
  background: "#f8fafc",
  backgroundDark: "#0f172a",
  card: "#ffffff",
  text: "#1e293b",
  textLight: "#64748b",
  border: "#e2e8f0",
  shadow: "rgba(0, 0, 0, 0.1)",
};

export const gradients = {
  primary: ["#6366f1", "#8b5cf6"] as const, // Indigo to Purple
  secondary: ["#8b5cf6", "#ec4899"] as const, // Purple to Pink
  success: ["#10b981", "#059669"] as const,
  warning: ["#f59e0b", "#d97706"] as const,
  danger: ["#ef4444", "#dc2626"] as const,
  fab: ["#6366f1", "#8b5cf6", "#ec4899"] as const, // Multi-color gradient
  card: ["#ffffff", "#f8fafc"] as const,
};

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 60,
    paddingHorizontal: 16,
    backgroundColor: colors.background,
  },
  headerContainer: {
    marginBottom: 28,
    paddingBottom: 24,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    marginBottom: 14,
  },
  headerIconContainer: {
    width: 60,
    height: 60,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 10,
  },
  headerTextContainer: {
    flex: 1,
  },
  headerGradientText: {
    fontSize: 38,
    fontWeight: "900",
    letterSpacing: -1.2,
    marginBottom: 2,
  },
  header: {
    fontSize: 38,
    fontWeight: "900",
    letterSpacing: -1.2,
    color: colors.primary,
  },
  headerSubtitle: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.textLight,
    marginTop: 2,
    letterSpacing: 0.2,
    textTransform: "uppercase",
  },
  headerGradientLine: {
    height: 6,
    borderRadius: 3,
    marginTop: 4,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },

  listContent: { paddingBottom: 100 },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 60,
  },
  emptyIcon: {
    marginBottom: 20,
    opacity: 0.4,
  },
  emptyText: {
    textAlign: "center",
    opacity: 0.7,
    fontSize: 17,
    color: colors.textLight,
    fontWeight: "600",
    marginTop: 12,
  },
  emptySubtext: {
    textAlign: "center",
    opacity: 0.5,
    fontSize: 14,
    color: colors.textLight,
    marginTop: 8,
  },

  card: {
    borderWidth: 0,
    borderRadius: 20,
    padding: 0,
    marginBottom: 16,
    flexDirection: "row",
    backgroundColor: colors.card,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
    overflow: "hidden",
  },
  cardContent: {
    flex: 1,
    padding: 18,
    paddingLeft: 22,
  },
  cardAccent: {
    width: 5,
    backgroundColor: colors.primary,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    marginBottom: 10,
    gap: 12,
  },
  cardTitle: {
    fontSize: 19,
    fontWeight: "700",
    color: colors.text,
    letterSpacing: -0.3,
    flex: 1,
    lineHeight: 24,
  },
  cardBody: {
    marginTop: 4,
  },
  cardNote: {
    marginTop: 8,
    opacity: 0.85,
    color: colors.textLight,
    fontSize: 14,
    lineHeight: 20,
  },
  cardFooter: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 12,
    gap: 12,
    flexWrap: "wrap",
  },
  cardMeta: {
    opacity: 0.75,
    fontSize: 12,
    color: colors.textLight,
    fontWeight: "600",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  cardMetaIcon: {
    fontSize: 12,
  },
  cardImageContainer: {
    padding: 18,
    paddingLeft: 0,
    justifyContent: "center",
  },
  thumb: {
    width: 72,
    height: 72,
    borderRadius: 16,
    backgroundColor: colors.border,
    borderWidth: 2,
    borderColor: colors.border,
  },

  fabContainer: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 22,
    alignItems: "center",
    zIndex: 10,
  },
  fab: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 12,
  },
  fabText: {
    color: "#fff",
    fontSize: 28,
    lineHeight: 28,
    fontWeight: "300",
  },

  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.6)",
    justifyContent: "flex-end",
  },
  modalCard: {
    backgroundColor: colors.card,
    padding: 24,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 16,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: "800",
    marginBottom: 20,
    color: colors.text,
    letterSpacing: -0.5,
  },
  label: {
    fontSize: 13,
    opacity: 0.8,
    marginTop: 16,
    marginBottom: 8,
    color: colors.text,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  input: {
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: colors.background,
    fontSize: 16,
    color: colors.text,
  },
  textarea: {
    height: 100,
    textAlignVertical: "top",
  },

  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flexWrap: "wrap",
  },
  smallBtn: {
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: colors.background,
    minWidth: 80,
    alignItems: "center",
  },
  smallBtnText: {
    fontWeight: "700",
    color: colors.text,
    fontSize: 13,
  },
  dateText: { opacity: 0.7 },

  preview: {
    marginTop: 12,
    width: "100%",
    height: 200,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: colors.border,
  },

  actionBtn: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: "center",
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  cancelBtn: {
    backgroundColor: colors.background,
    borderWidth: 2,
    borderColor: colors.border,
  },
  saveBtn: {
    // Gradient will be applied via LinearGradient component
    marginLeft: 12,
  },
  actionText: {
    color: "#fff",
    fontWeight: "800",
    fontSize: 16,
    letterSpacing: 0.5,
  },
  cancelBtnText: {
    color: colors.text,
    fontWeight: "800",
    fontSize: 16,
    letterSpacing: 0.5,
  },

  hint: {
    marginTop: 16,
    fontSize: 12,
    opacity: 0.6,
    textAlign: "center",
    color: colors.textLight,
    fontStyle: "italic",
  },
  dateRow: {
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: colors.background,
  },
  dateRowLabel: {
    fontWeight: "700",
    color: colors.text,
    fontSize: 14,
  },
  dateRowValue: {
    opacity: 0.8,
    color: colors.textLight,
    fontSize: 14,
    fontWeight: "600",
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  chip: {
    borderWidth: 2,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  chipText: {
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 0.3,
  },
});

export function chipStyle(kind: "expired" | "soon" | "ok" | "nodate") {
  switch (kind) {
    case "expired":
      return {
        backgroundColor: "#fee2e2",
        borderColor: "#fca5a5",
        color: "#dc2626",
      };
    case "soon":
      return {
        backgroundColor: "#fef3c7",
        borderColor: "#fcd34d",
        color: "#d97706",
      };
    case "ok":
      return {
        backgroundColor: "#d1fae5",
        borderColor: "#6ee7b7",
        color: "#059669",
      };
    case "nodate":
    default:
      return {
        backgroundColor: "#f1f5f9",
        borderColor: "#cbd5e1",
        color: "#475569",
      };
  }
}

