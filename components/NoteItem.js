import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";

// Deterministic color per note based on title
const TAG_COLORS = ["#E8B86D", "#7EC8A4", "#A78BFA", "#F472B6", "#60A5FA"];
function getAccent(title = "") {
  const idx = title.charCodeAt(0) % TAG_COLORS.length;
  return TAG_COLORS[idx] ?? "#E8B86D";
}

function formatDate(ts: any): string {
  if (!ts) return "";
  const d = ts.toDate ? ts.toDate() : new Date(ts);
  const now = new Date();
  const diff = Math.floor((now.getTime() - d.getTime()) / 1000);
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export default function NoteItem({ note, onDelete, onEdit }: any) {
  const accent = getAccent(note.title);
  const wordCount = note.content?.trim().split(/\s+/).filter(Boolean).length ?? 0;

  return (
    <View style={styles.card}>
      {/* Left accent bar */}
      <View style={[styles.accentBar, { backgroundColor: accent }]} />

      <View style={styles.inner}>
        {/* Top row */}
        <View style={styles.topRow}>
          <Text style={styles.title} numberOfLines={1}>
            {note.title || "Untitled"}
          </Text>
          <View style={styles.actions}>
            <TouchableOpacity onPress={onEdit} style={styles.iconBtn} activeOpacity={0.7}>
              <MaterialIcons name="edit" size={18} color="#7A7570" />
            </TouchableOpacity>
            <TouchableOpacity onPress={onDelete} style={styles.iconBtn} activeOpacity={0.7}>
              <MaterialIcons name="delete-outline" size={18} color="#7A7570" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Content preview */}
        <Text style={styles.content} numberOfLines={2}>
          {note.content || "No content yet…"}
        </Text>

        {/* Footer */}
        <View style={styles.footer}>
          <View style={[styles.tagPill, { borderColor: accent + "44" }]}>
            <View style={[styles.tagDot, { backgroundColor: accent }]} />
            <Text style={[styles.tagText, { color: accent }]}>
              {note.tag || "general"}
            </Text>
          </View>

          <View style={styles.meta}>
            <MaterialIcons name="schedule" size={11} color="#4A4640" />
            <Text style={styles.metaText}>{formatDate(note.createdAt)}</Text>
            <Text style={styles.metaDot}>·</Text>
            <Text style={styles.metaText}>{wordCount}w</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#1C1A17",
    borderRadius: 16,
    flexDirection: "row",
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#2E2B26",
    shadowColor: "#000",
    shadowOpacity: 0.25,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  accentBar: {
    width: 3,
    borderRadius: 99,
    marginVertical: 12,
    marginLeft: 10,
  },
  inner: {
    flex: 1,
    paddingVertical: 14,
    paddingRight: 14,
    paddingLeft: 12,
    gap: 6,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  title: {
    color: "#F2EDE6",
    fontSize: 15,
    fontWeight: "700",
    fontFamily: "Georgia",
    flex: 1,
    marginRight: 8,
    letterSpacing: -0.1,
  },
  actions: {
    flexDirection: "row",
    gap: 2,
  },
  iconBtn: {
    padding: 6,
    borderRadius: 8,
    backgroundColor: "#26231F",
  },
  content: {
    color: "#5C5750",
    fontSize: 13,
    lineHeight: 19,
    fontFamily: "Georgia",
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 4,
  },
  tagPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    borderWidth: 1,
    borderRadius: 99,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  tagDot: {
    width: 5,
    height: 5,
    borderRadius: 99,
  },
  tagText: {
    fontSize: 10,
    fontWeight: "600",
    letterSpacing: 0.5,
    textTransform: "lowercase",
    fontFamily: "Georgia",
  },
  meta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  metaText: {
    color: "#4A4640",
    fontSize: 11,
    fontFamily: "Georgia",
  },
  metaDot: {
    color: "#3A3630",
    fontSize: 11,
  },
});