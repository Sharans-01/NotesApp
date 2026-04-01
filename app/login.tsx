import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  Animated,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
  TouchableWithoutFeedback,
} from "react-native";
import { useState, useRef, useEffect } from "react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../services/firebaseConfig";
import { router } from "expo-router";
import { MaterialIcons } from "@expo/vector-icons";

/* ─── Toast ───────────────────────── */
const Toast = ({ message, type, visible }) => {
  const translateY = useRef(new Animated.Value(-80)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.spring(translateY, {
          toValue: 0,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(translateY, {
          toValue: -80,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible]);

  const config = {
    success: { icon: "check-circle", color: "#7EC8A4", bg: "#7EC8A41A" },
    error: { icon: "error-outline", color: "#F472B6", bg: "#F472B61A" },
    info: { icon: "info-outline", color: "#E8B86D", bg: "#E8B86D1A" },
  }[type];

  return (
    <Animated.View
      style={[
        styles.toast,
        {
          backgroundColor: config.bg,
          transform: [{ translateY }],
          opacity,
        },
      ]}
    >
      <MaterialIcons name={config.icon} size={18} color={config.color} />
      <Text style={[styles.toastText, { color: config.color }]}>
        {message}
      </Text>
    </Animated.View>
  );
};

/* ─── Login Screen ─────────────────── */
export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [focused, setFocused] = useState(null);

  const [errors, setErrors] = useState({});
  const [toast, setToast] = useState({
    message: "",
    type: "info",
    visible: false,
  });

  const timeoutRef = useRef(null);

  const showToast = (message, type = "info") => {
    setToast({ message, type, visible: true });

    if (timeoutRef.current) clearTimeout(timeoutRef.current);

    timeoutRef.current = setTimeout(() => {
      setToast((t) => ({ ...t, visible: false }));
    }, 3000);
  };

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const validate = () => {
    const e = {};
    const emailRegex = /\S+@\S+\.\S+/;

    if (!email.trim()) e.email = "Email required";
    else if (!emailRegex.test(email)) e.email = "Invalid email";

    if (!password) e.password = "Password required";
    else if (password.length < 6) e.password = "Min 6 characters";

    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleLogin = async () => {
    if (!validate()) return;

    try {
      setLoading(true);
      showToast("Signing in...", "info");

      await signInWithEmailAndPassword(auth, email.trim(), password);

      showToast("Welcome back!", "success");

      setTimeout(() => router.replace("/"), 800);
    } catch (e) {
      const msg =
        e.code === "auth/user-not-found"
          ? "No account found"
          : e.code === "auth/wrong-password"
          ? "Wrong password"
          : e.code === "auth/invalid-credential"
          ? "Invalid credentials"
          : e.code === "auth/network-request-failed"
          ? "Check internet"
          : "Login failed";

      showToast(msg, "error");
    } finally {
      setLoading(false);
    }
  };

  const isDisabled = !email || !password || loading;

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" />

      <Toast {...toast} />

      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          <View style={styles.container}>
            <Text style={styles.title}>Welcome Back 👋</Text>

            {/* Email */}
            <View
              style={[
                styles.inputWrap,
                focused === "email" && styles.focused,
              ]}
            >
              <MaterialIcons name="email" size={18} color="#777" />
              <TextInput
                placeholder="Email"
                placeholderTextColor="#555"
                style={styles.input}
                value={email}
                onFocus={() => setFocused("email")}
                onBlur={() => setFocused(null)}
                onChangeText={setEmail}
              />
            </View>

            {/* Password */}
            <View
              style={[
                styles.inputWrap,
                focused === "password" && styles.focused,
              ]}
            >
              <MaterialIcons name="lock" size={18} color="#777" />
              <TextInput
                placeholder="Password"
                placeholderTextColor="#555"
                style={styles.input}
                secureTextEntry={!showPass}
                value={password}
                onFocus={() => setFocused("password")}
                onBlur={() => setFocused(null)}
                onChangeText={setPassword}
              />
              <TouchableOpacity onPress={() => setShowPass(!showPass)}>
                <MaterialIcons
                  name={showPass ? "visibility" : "visibility-off"}
                  size={18}
                  color="#777"
                />
              </TouchableOpacity>
            </View>

            {/* Button */}
            <TouchableOpacity
              style={[
                styles.button,
                isDisabled && { opacity: 0.5 },
              ]}
              onPress={handleLogin}
              disabled={isDisabled}
            >
              {loading ? (
                <ActivityIndicator color="#000" />
              ) : (
                <Text style={styles.buttonText}>Login</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity onPress={() => router.push("/signup")}>
              <Text style={styles.link}>Create Account</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </TouchableWithoutFeedback>
    </SafeAreaView>
  );
}

/* ─── Styles ───────────────────────── */
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#0F0E0C" },

  container: {
    flex: 1,
    justifyContent: "center",
    padding: 20,
    gap: 15,
  },

  title: {
    color: "#fff",
    fontSize: 24,
    fontWeight: "700",
    marginBottom: 10,
  },

  inputWrap: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#1C1A17",
    padding: 12,
    borderRadius: 10,
    gap: 10,
  },

  focused: {
    borderWidth: 1,
    borderColor: "#E8B86D",
  },

  input: {
    flex: 1,
    color: "#fff",
  },

  button: {
    backgroundColor: "#E8B86D",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
  },

  buttonText: {
    color: "#000",
    fontWeight: "700",
  },

  link: {
    color: "#aaa",
    textAlign: "center",
    marginTop: 10,
  },

  toast: {
    position: "absolute",
    top: 60,
    left: 20,
    right: 20,
    padding: 12,
    borderRadius: 10,
    flexDirection: "row",
    gap: 10,
  },

  toastText: {
    fontSize: 14,
  },
});