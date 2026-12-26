import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Alert
} from "react-native";

const BLUE = "#0756A8";

export default function App() {
  const [page, setPage] = useState("Home");
  const [search, setSearch] = useState("");
  const [liked, setLiked] = useState({});
  const [videos, setVideos] = useState([
    {
      id: "1",
      name: "TW SUPER SOCIAL",
      title: "Welcome to TW SUPER SOCIAL",
      description: "Create • Share • Connect"
    }
  ]);

  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState("");
  const [title, setTitle] = useState("");

  const addVideo = () => {
    if (!title.trim()) {
      Alert.alert("ማስጠንቀቂያ", "የቪዲዮ ርዕስ ያስገቡ");
      return;
    }

    setVideos([
      {
        id: Date.now().toString(),
        name: "My Account",
        title: title,
        description: "New post"
      },
      ...videos
    ]);

    setTitle("");
    setPage("Home");
  };

  const sendMessage = () => {
    if (!message.trim()) return;

    setMessages([...messages, message]);
    setMessage("");
  };

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor={BLUE} barStyle="light-content" />

      <View style={styles.header}>
        <View style={styles.logo}>
          <Text style={styles.logoText}>TW</Text>
        </View>
        <Text style={styles.headerText}>TW SUPER SOCIAL</Text>
      </View>

      {page === "Home" && (
        <>
          <TextInput
            placeholder="Search videos..."
            value={search}
            onChangeText={setSearch}
            style={styles.input}
          />

          <ScrollView>
            {videos
              .filter(v =>
                v.title.toLowerCase().includes(search.toLowerCase())
              )
              .map(v => (
                <View style={styles.card} key={v.id}>
                  <View style={styles.video}>
                    <Text style={styles.videoLogo}>TW</Text>
                    <Text style={styles.videoTitle}>{v.title}</Text>
                    <Text style={styles.white}>{v.description}</Text>
                  </View>

                  <Text style={styles.name}>{v.name}</Text>

                  <View style={styles.actions}>
                    <TouchableOpacity
                      onPress={() =>
                        setLiked({ ...liked, [v.id]: !liked[v.id] })
                      }
                    >
                      <Text style={styles.actionText}>
                        {liked[v.id] ? "❤️" : "🤍"} Like
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      onPress={() =>
                        Alert.alert("Comments", "Comments coming soon")
                      }
                    >
                      <Text style={styles.actionText}>💬 Comment</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      onPress={() =>
                        Alert.alert("Share", "Sharing coming soon")
                      }
                    >
                      <Text style={styles.actionText}>↗ Share</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))}
          </ScrollView>
        </>
      )}

      {page === "Create" && (
        <View style={styles.section}>
          <Text style={styles.heading}>Create Post</Text>

          <TextInput
            style={styles.input}
            placeholder="የቪዲዮ ርዕስ"
            value={title}
            onChangeText={setTitle}
          />

          <TouchableOpacity
            style={styles.button}
            onPress={addVideo}
          >
            <Text style={styles.buttonText}>Publish</Text>
          </TouchableOpacity>
        </View>
      )}

      {page === "Chat" && (
        <View style={styles.section}>
          <Text style={styles.heading}>Group Chat</Text>

          <ScrollView style={{ flex: 1 }}>
            {messages.map((m, i) => (
              <Text key={i} style={styles.message}>{m}</Text>
            ))}
          </ScrollView>

          <TextInput
            style={styles.input}
            placeholder="መልዕክት ይጻፉ..."
            value={message}
            onChangeText={setMessage}
          />

          <TouchableOpacity
            style={styles.button}
            onPress={sendMessage}
          >
            <Text style={styles.buttonText}>Send</Text>
          </TouchableOpacity>
        </View>
      )}

      {page === "Profile" && (
        <View style={styles.section}>
          <View style={styles.profileLogo}>
            <Text style={styles.videoLogo}>TW</Text>
          </View>

          <Text style={styles.heading}>TW SUPER SOCIAL</Text>
          <Text style={styles.name}>Create • Share • Connect</Text>

          <TouchableOpacity
            style={styles.button}
            onPress={() => Alert.alert("Profile", "Coming soon")}
          >
            <Text style={styles.buttonText}>Edit Profile</Text>
          </TouchableOpacity>
        </View>
      )}

      <View style={styles.navigation}>
        {[
          ["Home", "⌂"],
          ["Create", "＋"],
          ["Chat", "💬"],
          ["Profile", "👤"]
        ].map(([name, icon]) => (
          <TouchableOpacity
            key={name}
            style={styles.navItem}
            onPress={() => setPage(name)}
          >
            <Text style={styles.navIcon}>{icon}</Text>
            <Text style={{
              color: page === name ? BLUE : "#777",
              fontWeight: "bold"
            }}>
              {name}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F8FC"
  },
  header: {
    backgroundColor: BLUE,
    padding: 14,
    flexDirection: "row",
    alignItems: "center"
  },
  logo: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "white",
    justifyContent: "center",
    alignItems: "center"
  },
  logoText: {
    color: BLUE,
    fontSize: 21,
    fontWeight: "bold"
  },
  headerText: {
    color: "white",
    fontSize: 22,
    fontWeight: "bold",
    marginLeft: 12
  },
  input: {
    backgroundColor: "white",
    borderRadius: 12,
    padding: 12,
    margin: 10,
    borderWidth: 1,
    borderColor: "#D8E4F2"
  },
  card: {
    backgroundColor: "white",
    margin: 10,
    borderRadius: 15,
    overflow: "hidden"
  },
  video: {
    height: 360,
    backgroundColor: BLUE,
    alignItems: "center",
    justifyContent: "center"
  },
  videoLogo: {
    color: "white",
    fontSize: 75,
    fontWeight: "bold"
  },
  videoTitle: {
    color: "white",
    fontSize: 24,
    fontWeight: "bold"
  },
  white: {
    color: "white",
    fontSize: 17
  },
  name: {
    fontSize: 17,
    fontWeight: "bold",
    padding: 12,
    color: BLUE
  },
  actions: {
    flexDirection: "row",
    justifyContent: "space-around",
    padding: 15
  },
  actionText: {
    color: BLUE,
    fontWeight: "bold"
  },
  section: {
    flex: 1,
    padding: 15
  },
  heading: {
    fontSize: 25,
    fontWeight: "bold",
    color: BLUE,
    textAlign: "center",
    margin: 15
  },
  button: {
    backgroundColor: BLUE,
    padding: 15,
    borderRadius: 12,
    alignItems: "center",
    margin: 10
  },
  buttonText: {
    color: "white",
    fontWeight: "bold",
    fontSize: 17
  },
  message: {
    backgroundColor: "#DDEEFF",
    padding: 12,
    borderRadius: 12,
    margin: 5,
    color: "#123"
  },
  profileLogo: {
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: BLUE,
    justifyContent: "center",
    alignItems: "center",
    alignSelf: "center",
    marginTop: 40
  },
  navigation: {
    flexDirection: "row",
    backgroundColor: "white",
    borderTopWidth: 1,
    borderColor: "#DDE5EE"
  },
  navItem: {
    flex: 1,
    alignItems: "center",
    padding: 10
  },
  navIcon: {
    fontSize: 24
  }
});
