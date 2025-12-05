import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  Button,
  FlatList,
  StyleSheet,
  Image,
  TouchableOpacity,
} from "react-native";

import {
  addDoc,
  serverTimestamp,
  query,
  orderBy,
  onSnapshot,
  messagesCollection,
} from "../firebase";

import { getStorage, ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { launchImageLibrary } from "react-native-image-picker";
import AsyncStorage from "@react-native-async-storage/async-storage";

import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../App";
import { auth } from "../firebase";

// =====================
// TYPE PESAN
// =====================
type MessageType = {
  id: string;
  text: string;
  user: string;
  image?: string | null;
  createdAt: { seconds: number; nanoseconds: number } | null;
};

type Props = NativeStackScreenProps<RootStackParamList, "Chat">;

// =====================
// COMPONENT
// =====================
export default function ChatScreen({ navigation }: Props) {
  const name = auth.currentUser?.email ?? "User";

  const [message, setMessage] = useState<string>("");
  const [messages, setMessages] = useState<MessageType[]>([]);

  // =====================
  // Realtime Firestore
  // =====================
  useEffect(() => {
    const q = query(messagesCollection, orderBy("createdAt", "asc"));

    const unsub = onSnapshot(q, (snapshot) => {
      const list: MessageType[] = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...(doc.data() as Omit<MessageType, "id">),
      }));

      setMessages(list);
    });

    return () => unsub();
  }, []);

  // =====================
  // Save to AsyncStorage
  // =====================
  useEffect(() => {
    AsyncStorage.setItem("chat_history", JSON.stringify(messages));
  }, [messages]);

  // =====================
  // Load from AsyncStorage
  // =====================
  useEffect(() => {
    const loadHistory = async () => {
      const data = await AsyncStorage.getItem("chat_history");
      if (data) setMessages(JSON.parse(data));
    };
    loadHistory();
  }, []);

  // =====================
  // Send Text Message
  // =====================
  const sendMessage = async () => {
    if (!message.trim()) return;

    await addDoc(messagesCollection, {
      text: message,
      user: name,
      createdAt: serverTimestamp(),
    });

    setMessage("");
  };

  // =====================
  // Upload Image to Firebase Storage
  // =====================
  const uploadImage = async (uri: string): Promise<string> => {
    const storage = getStorage();
    const imageRef = ref(storage, `images/${Date.now()}.jpg`);

    const response = await fetch(uri);
    const bytes = await response.blob();

    await uploadBytes(imageRef, bytes);
    return await getDownloadURL(imageRef);
  };

  // =====================
  // Send Image
  // =====================
  const sendImage = () => {
    launchImageLibrary({ mediaType: "photo" }, async (res) => {
      if (res.didCancel) return;

      const uri = res.assets?.[0]?.uri;
      if (!uri) return;

      const imageUrl = await uploadImage(uri);

      await addDoc(messagesCollection, {
        text: "",
        user: name,
        image: imageUrl,
        createdAt: serverTimestamp(),
      });
    });
  };

  // =====================
  // Render Message Item
  // =====================
  const renderItem = ({ item }: { item: MessageType }) => (
    <View
      style={[
        styles.msgBox,
        item.user === name ? styles.myMsg : styles.otherMsg,
      ]}
    >
      <Text style={styles.sender}>{item.user}</Text>

      {item.image ? (
        <Image
          source={{ uri: item.image }}
          style={{ width: 180, height: 180, borderRadius: 10 }}
        />
      ) : (
        <Text>{item.text}</Text>
      )}
    </View>
  );

  // =====================
  // UI
  // =====================
  return (
    <View style={{ flex: 1 }}>
      <FlatList
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={{ padding: 10 }}
      />

      <View style={styles.inputRow}>
        {/* Tombol upload gambar */}
        <TouchableOpacity onPress={sendImage} style={styles.imageButton}>
          <Text style={{ fontSize: 24 }}>📷</Text>
        </TouchableOpacity>

        {/* Input text */}
        <TextInput
          style={styles.input}
          placeholder="Ketik pesan..."
          value={message}
          onChangeText={setMessage}
        />

        {/* Tombol kirim */}
        <Button title="Kirim" onPress={sendMessage} />
      </View>
    </View>
  );
}

// =====================
// STYLE
// =====================
const styles = StyleSheet.create({
  msgBox: {
    padding: 10,
    marginVertical: 6,
    borderRadius: 6,
    maxWidth: "80%",
  },
  myMsg: {
    backgroundColor: "#d1f0ff",
    alignSelf: "flex-end",
  },
  otherMsg: {
    backgroundColor: "#eee",
    alignSelf: "flex-start",
  },
  sender: {
    fontWeight: "bold",
    marginBottom: 2,
    fontSize: 12,
  },
  inputRow: {
    flexDirection: "row",
    padding: 10,
    borderTopWidth: 1,
    borderColor: "#ccc",
    alignItems: "center",
  },
  input: {
    flex: 1,
    borderWidth: 1,
    marginHorizontal: 10,
    padding: 8,
    borderRadius: 6,
  },
  imageButton: {
    padding: 6,
  },
});


