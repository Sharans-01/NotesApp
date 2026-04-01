import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  ActivityIndicator,
} from "react-native";
import { useState } from "react";
import { useLocalSearchParams, router } from "expo-router";
import { db, auth } from "../services/firebaseConfig";
import { addDoc, updateDoc, doc, collection, serverTimestamp } from "firebase/firestore";
import { MaterialIcons } from "@expo/vector-icons";

const TAGS = ["general", "work", "personal", "idea", "urgent"];
const TAG_COLORS: Record<string, string> = {
  general: "#E8B86D",
  work: "#60A5FA",
  personal: "#7EC8A4",
  idea: "#A78BFA",
  urgent: "#F472B6",
};

function getNow() {
  const now = new Date();
  return now.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  }) + " · " + now.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function AddNote() {
  const params = useLocalSearchParams();
  const [title, setTitle] = useState<string>((params.title as string) || "");
  const [content, setContent] = useState<string>((params.content as string) || "");
  const [tag, setTag] = useState<string>((params.tag as string) || "general");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const timestamp = getNow();
  const isEdit = !!params.id;
  const accent = TAG_COLORS[tag] ?? "#E8B86D";

  const saveNote = async () => {
    if (!title.trim() || !content.trim()) {
      setError("Both title and content are required.");
      return;
    }
    setError("");
    setSaving(true);
    try {
      if (isEdit) {
        await updateDoc(
          doc(db, "users", auth.currentUser.uid, "notes", params.id as string),
          { title: title.trim(), content: content.trim(), tag, updatedAt: serverTimestamp() }
        );
      } else {
        await addDoc(
          collection(db, "users", auth.currentUser.uid, "notes"),
          {
            title: title.trim(),
            content: content.trim(),
            tag,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          }
        );
      }
      router.back();
    } catch (e: any) {
      setError(e.message);
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor="#0F0E0C" />
      <KeyboardAvoidingView
        style={styles.kav}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        {/* Top bar */}
        <View style={styles.topBar}>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()} activeOpacity={0.7}>
            <MaterialIcons name="arrow-back" size={20} color="#7A7570" />
          </TouchableOpacity>
          <Text style={styles.screenTitle}>{isEdit ? "Edit Note" : "New Note"}</Text>
          <View style={{ width: 36 }} />
        </View>

        <View style={styles.container}>
          {/* Timestamp banner */}
          <View style={styles.timestampRow}>
            <MaterialIcons name="schedule" size={12} color="#4A4640" />
            <Text style={styles.timestampText}>
              {isEdit ? "Editing · " : "Creating · "}{timestamp}
            </Text>
          </View>

          {/* Title input */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Title</Text>
            <TextInput
              placeholder="Give your note a name…"
              placeholderTextColor="#3A3630"
              value={title}
              onChangeText={(t) => { setTitle(t); setError(""); }}
              style={[styles.input, !title && error ? styles.inputError : null]}
              maxLength={80}
            />
            <Text style={styles.charCount}>{title.length}/80</Text>
          </View>

          {/* Tag selector */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Tag</Text>
            <View style={styles.tagRow}>
              {TAGS.map((t) => {
                const color = TAG_COLORS[t];
                const active = tag === t;
                return (
                  <TouchableOpacity
                    key={t}
                    onPress={() => setTag(t)}
                    activeOpacity={0.75}
                    style={[
                      styles.tagChip,
                      { borderColor: color + (active ? "FF" : "33") },
                      active && { backgroundColor: color + "1A" },
                    ]}
                  >
                    <View style={[styles.tagDot, { backgroundColor: color, opacity: active ? 1 : 0.4 }]} />
                    <Text style={[styles.tagChipText, { color: active ? color : "#4A4640" }]}>{t}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Content input */}
          <View style={[styles.inputGroup, { flex: 1 }]}>
            <Text style={styles.label}>Content</Text>
            <TextInput
              placeholder="Start writing your thoughts…"
              placeholderTextColor="#3A3630"
              value={content}
              onChangeText={(t) => { setContent(t); setError(""); }}
              style={[styles.textArea, !content && error ? styles.inputError : null]}
              multiline
              textAlignVertical="top"
            />
          </View>

          {/* Error */}
          {!!error && (
            <View style={styles.errorRow}>
              <MaterialIcons name="error-outline" size={14} color="#F472B6" />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          {/* Save button */}
          <TouchableOpacity
            style={[styles.saveBtn, { backgroundColor: accent, shadowColor: accent }]}
            onPress={saveNote}
            activeOpacity={0.85}
            disabled={saving}
          >
            {saving ? (
              <ActivityIndicator color="#0F0E0C" size="small" />
            ) : (
              <>
                <MaterialIcons name={isEdit ? "check" : "add"} size={20} color="#0F0E0C" />
                <Text style={styles.saveBtnText}>{isEdit ? "Update Note" : "Save Note"}</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#0F0E0C",
  },
  kav: {
    flex: 1,
  },

  /* Top bar */
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 38,
    paddingBottom: 8,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: "#1C1A17",
    borderWidth: 1,
    borderColor: "#2E2B26",
    justifyContent: "center",
    alignItems: "center",
  },
  screenTitle: {
    color: "#F2EDE6",
    fontSize: 16,
    fontFamily: "Georgia",
    fontWeight: "700",
    letterSpacing: 0.2,
  },

  container: {
    flex: 1,
    paddingHorizontal: 22,
    paddingTop: 6,
    paddingBottom: 20,
    gap: 18,
  },

  /* Timestamp */
  timestampRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "#1C1A17",
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 99,
    borderWidth: 1,
    borderColor: "#2E2B26",
  },
  timestampText: {
    color: "#4A4640",
    fontSize: 11,
    fontFamily: "Georgia",
    letterSpacing: 0.3,
  },

  /* Input groups */
  inputGroup: {
    gap: 7,
  },
  label: {
    color: "#5C5750",
    fontSize: 11,
    fontFamily: "Georgia",
    letterSpacing: 0.8,
    textTransform: "uppercase",
  },
  input: {
    backgroundColor: "#1C1A17",
    color: "#F2EDE6",
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#2E2B26",
    fontFamily: "Georgia",
    fontSize: 15,
  },
  inputError: {
    borderColor: "#F472B688",
  },
  charCount: {
    color: "#3A3630",
    fontSize: 10,
    fontFamily: "Georgia",
    textAlign: "right",
    marginTop: -2,
  },
  textArea: {
    backgroundColor: "#1C1A17",
    color: "#F2EDE6",
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#2E2B26",
    fontFamily: "Georgia",
    fontSize: 14,
    lineHeight: 22,
    flex: 1,
    minHeight: 140,
  },

  /* Tags */
  tagRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  tagChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 99,
    borderWidth: 1,
    backgroundColor: "transparent",
  },
  tagDot: {
    width: 5,
    height: 5,
    borderRadius: 99,
  },
  tagChipText: {
    fontSize: 11,
    fontFamily: "Georgia",
    fontWeight: "600",
    letterSpacing: 0.4,
  },

  /* Error */
  errorRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  errorText: {
    color: "#F472B6",
    fontSize: 12,
    fontFamily: "Georgia",
  },

  /* Save */
  saveBtn: {
    borderRadius: 16,
    paddingVertical: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 14,
    elevation: 8,
  },
  saveBtnText: {
    color: "#0F0E0C",
    fontSize: 16,
    fontWeight: "700",
    fontFamily: "Georgia",
    letterSpacing: 0.3,
  },
});