import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  SafeAreaView,
  ActivityIndicator,
  Animated,
} from "react-native";
import { useEffect, useState, useRef } from "react";
import { db, auth } from "../services/firebaseConfig";
import { collection, onSnapshot, deleteDoc, doc } from "firebase/firestore";
import { router } from "expo-router";
import NoteItem from "../components/NoteItem.js";

import { MaterialIcons } from "@expo/vector-icons";
import { signOut } from "firebase/auth";

export default function Home() {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    const checkUser = setTimeout(() => {
      if (!auth.currentUser) {
        router.replace("/login");
      } else {
        fetchNotes();
      }
      setLoading(false);
    }, 100);

    return () => clearTimeout(checkUser);
  }, []);

  useEffect(() => {
    if (!loading) {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 500,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [loading]);

  const fetchNotes = () => {
    const q = collection(db, "users", auth.currentUser.uid, "notes");
    return onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setNotes(data);
    });
  };

  const handleLogout = async () => {
  try {
    await signOut(auth);
    router.replace("/login");
  } catch (error) {
    console.log(error);
  }
};

  const deleteNote = async (id: string) => {
    await deleteDoc(doc(db, "users", auth.currentUser.uid, "notes", id));
  };

  const userName = auth.currentUser?.displayName?.split(" ")[0] || "there";
  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#E8B86D" />
        <Text style={styles.loadingText}>Loading your notes…</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor="#0F0E0C" />

      <Animated.View
        style={[
          styles.container,
          { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
        ]}
      >
        {/* Header */}
       {/* Header */}
<View style={styles.header}>
  <View>
    <Text style={styles.greeting}>{greeting}</Text>
  </View>

  <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
    <MaterialIcons name="logout" size={22} color="#F2EDE6" />
  </TouchableOpacity>
</View>
        {/* Stats bar */}
        {/* <View style={styles.statsBar}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{notes.length}</Text>
            <Text style={styles.statLabel}>Total Notes</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>
              {
                notes.filter((n: any) => {
                  const d = n.createdAt?.toDate?.();
                  return (
                    d &&
                    new Date().toDateString() === new Date(d).toDateString()
                  );
                }).length
              }
            </Text>
            <Text style={styles.statLabel}>Today</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>
              {
                new Set(
                  notes.map((n: any) => (n.tag || "general").toLowerCase())
                ).size
              }
            </Text>
            <Text style={styles.statLabel}>Topics</Text>
          </View>
        </View> */}

        {/* Section Header */}
<View style={styles.sectionRow}>
  <Text style={styles.sectionTitle}>My Notes</Text>
  <View style={styles.countBadge}>
    <Text style={styles.sectionCount}>{notes.length}</Text>
  </View>
</View>

{/* Notes List */}
{notes.length === 0 ? (
  <View style={styles.emptyState}>
    <Text style={styles.emptyIcon}>🗒️</Text>
    <Text style={styles.emptyTitle}>No notes yet</Text>
    <Text style={styles.emptySubtitle}>
      Tap + to create your first note
    </Text>
  </View>
) : (
  <FlatList
    data={notes}
    keyExtractor={(item) => item.id}
    showsVerticalScrollIndicator={false}
    contentContainerStyle={styles.listContent}
    renderItem={({ item }) => (
      <NoteItem
        note={item}
        onDelete={() => deleteNote(item.id)}
        onEdit={() =>
          router.push({ pathname: "/add-note", params: item })
        }
      />
    )}
  />
)}

        {/* FAB */}
        <TouchableOpacity
          style={styles.fab}
          onPress={() => router.push("/add-note")}
          activeOpacity={0.85}
        >
          <Text style={styles.fabIcon}>+</Text>
          <Text style={styles.fabLabel}>New Note</Text>
        </TouchableOpacity>
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#0F0E0C",
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: "#0F0E0C",
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
  },
  loadingText: {
    color: "#e6e4e3",
    fontFamily: "Georgia",
    fontSize: 15,
    letterSpacing: 0.3,
  },
  container: {
    flex: 1,
    paddingHorizontal: 22,
    paddingTop: 8,
  },

  /* Header */
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
    paddingTop: 40,
  },
  greeting: {
    color: "#7A7570",
    fontSize: 13,
    fontFamily: "Georgia",
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },
  userName: {
    color: "#F2EDE6",
    fontSize: 26,
    fontFamily: "Georgia",
    fontWeight: "700",
    marginTop: 2,
    letterSpacing: -0.3,
  },
  avatarButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#E8B86D",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#E8B86D",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 6,
  },
  avatarText: {
    color: "#0F0E0C",
    fontSize: 17,
    fontWeight: "800",
    fontFamily: "Georgia",
  },

  logoutBtn: {
  backgroundColor: "#1C1B18",
  padding: 10,
  borderRadius: 12,
  justifyContent: "center",
  alignItems: "center",

  shadowColor: "#000",
  shadowOffset: { width: 0, height: 3 },
  shadowOpacity: 0.3,
  shadowRadius: 6,
  elevation: 5,
},

  /* Stats */
  statsBar: {
    flexDirection: "row",
    backgroundColor: "#1C1A17",
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 20,
    marginBottom: 28,
    borderWidth: 1,
    borderColor: "#2E2B26",
  },
  statItem: {
    flex: 1,
    alignItems: "center",
    gap: 3,
  },
  statNumber: {
    color: "#E8B86D",
    fontSize: 22,
    fontWeight: "700",
    fontFamily: "Georgia",
  },
  statLabel: {
    color: "#5C5750",
    fontSize: 11,
    letterSpacing: 0.6,
    textTransform: "uppercase",
    fontFamily: "Georgia",
  },
  statDivider: {
    width: 1,
    backgroundColor: "#2E2B26",
    marginVertical: 2,
  },

  /* Section */
 sectionRow: {
  flexDirection: "row",
  justifyContent: "space-between",
  alignItems: "center",
  marginBottom: 16,
},

sectionTitle: {
  color: "#E2E8F0", // light text for dark mode
  fontSize: 20,
  fontWeight: "700",
},

countBadge: {
  backgroundColor: "#1E293B",
  paddingHorizontal: 10,
  paddingVertical: 4,
  borderRadius: 12,
},

sectionCount: {
  color: "#04d7ee",
  fontSize: 12,
  fontWeight: "600",
},

  /* List */
  listContent: {
    paddingBottom: 110,
    gap: 12,
  },

  /* Empty */
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 10,
    paddingBottom: 100,
  },
  emptyIcon: {
    fontSize: 52,
    marginBottom: 6,
  },
  emptyTitle: {
    color: "#F2EDE6",
    fontSize: 20,
    fontFamily: "Georgia",
    fontWeight: "700",
  },
  emptySubtitle: {
    color: "#5C5750",
    fontSize: 14,
    fontFamily: "Georgia",
    textAlign: "center",
    lineHeight: 21,
    maxWidth: 240,
  },

  /* FAB */
  fab: {
    position: "absolute",
    bottom: 30,
    left: 22,
    right: 22,
    backgroundColor: "#E8B86D",
    borderRadius: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    gap: 8,
    shadowColor: "#E8B86D",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 10,
  },
  fabIcon: {
    fontSize: 22,
    color: "#0F0E0C",
    fontWeight: "800",
    lineHeight: 24,
  },
  fabLabel: {
    fontSize: 16,
    color: "#0F0E0C",
    fontWeight: "700",
    fontFamily: "Georgia",
    letterSpacing: 0.3,
  },
});