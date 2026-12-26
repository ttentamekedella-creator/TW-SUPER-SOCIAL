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

const EFFECTS = [
  { name: "Original", icon: "🎬", color: BLUE, speed: "1x" },
  { name: "Cool Blue", icon: "🧊", color: "#174B86", speed: "1x" },
  { name: "Warm", icon: "🌅", color: "#A95627", speed: "1x" },
  { name: "Mono", icon: "⚫", color: "#454545", speed: "1x" },
  { name: "Dream", icon: "✨", color: "#70549B", speed: "1x" },
  { name: "Slow Motion", icon: "🐢", color: "#176D72", speed: "0.5x" },
  { name: "Fast Motion", icon: "⚡", color: "#8B5A13", speed: "2x" },
  { name: "Sunset", icon: "🌇", color: "#B34E36", speed: "1x" },
  { name: "Purple", icon: "💜", color: "#68449A", speed: "1x" }
];

export default function App() {
  const [page, setPage] = useState("Home");
  const [search, setSearch] = useState("");
  const [liked, setLiked] = useState({});
  const [videos, setVideos] = useState([
    {
      id: "1",
      name: "TW SUPER SOCIAL",
      title: "Welcome to TW SUPER SOCIAL",
      description: "Create • Share • Connect",
      effect: "Original"
    }
  ]);

  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState("");
  const [title, setTitle] = useState("");
  const [selectedEffect, setSelectedEffect] = useState("Original");

  const currentEffect =
    EFFECTS.find(e => e.name === selectedEffect) || EFFECTS[0];

  const addVideo = () => {
    if (!title.trim()) {
      Alert.alert("ማስጠንቀቂያ", "የቪዲዮ ርዕስ ያስገቡ");
      return;
    }

    setVideos([
      {
        id: Date.now().toString(),
        name: "My Account",
        title: title.trim(),
        description: "New post",
        effect: selectedEffect
      },
      ...videos
    ]);

    setTitle("");
    setSelectedEffect("Original");
    setPage("Home");
  };

  const sendMessage = () => {
    if (!message.trim()) return;

    setMessages([...messages, message.trim()]);
    setMessage("");
  };

  const sharePost = (postTitle) => {
    Alert.alert(
      "Share",
      postTitle + "\n\nSharing feature will be connected in the next update."
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor={BLUE} barStyle="light-content" />

      {/* HEADER */}

      <View style={styles.header}>
        <View style={styles.logo}>
          <Text style={styles.logoText}>TW</Text>
        </View>

        <Text style={styles.headerText}>
          TW SUPER SOCIAL
        </Text>
      </View>

      {/* HOME */}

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
              .map(v => {
                const effect =
                  EFFECTS.find(e => e.name === v.effect) || EFFECTS[0];

                return (
                  <View style={styles.card} key={v.id}>
                    <View
                      style={[
                        styles.video,
                        { backgroundColor: effect.color }
                      ]}
                    >
                      <Text style={styles.videoLogo}>TW</Text>

                      <Text style={styles.videoTitle}>
                        {v.title}
                      </Text>

                      <Text style={styles.white}>
                        {v.description}
                      </Text>

                      {v.effect !== "Original" && (
                        <View style={styles.effectTag}>
                          <Text style={styles.effectTagText}>
                            {effect.icon} {v.effect}
                          </Text>
                        </View>
                      )}
                    </View>

                    <Text style={styles.name}>
                      {v.name}
                    </Text>

                    <View style={styles.actions}>
                      <TouchableOpacity
                        onPress={() =>
                          setLiked({
                            ...liked,
                            [v.id]: !liked[v.id]
                          })
                        }
                      >
                        <Text style={styles.actionText}>
                          {liked[v.id] ? "❤️" : "🤍"} Like
                        </Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        onPress={() =>
                          Alert.alert(
                            "Comments",
                            "Comment feature coming soon."
                          )
                        }
                      >
                        <Text style={styles.actionText}>
                          💬 Comment
                        </Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        onPress={() => sharePost(v.title)}
                      >
                        <Text style={styles.actionText}>
                          ↗ Share
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                );
              })}
          </ScrollView>
        </>
      )}

      {/* CREATE */}

      {page === "Create" && (
        <ScrollView
          style={styles.section}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.heading}>
            Create Post
          </Text>

          <TextInput
            style={styles.input}
            placeholder="የቪዲዮ ርዕስ"
            value={title}
            onChangeText={setTitle}
          />

          <Text style={styles.subHeading}>
            🎨 VIDEO EFFECTS
          </Text>

          <Text style={styles.helper}>
            Choose your favorite effect
          </Text>

          <View style={styles.effectGrid}>
            {EFFECTS.map(effect => (
              <TouchableOpacity
                key={effect.name}
                style={[
                  styles.effectOption,
                  selectedEffect === effect.name &&
                    styles.effectSelected
                ]}
                onPress={() =>
                  setSelectedEffect(effect.name)
                }
              >
                <Text style={styles.effectIcon}>
                  {effect.icon}
                </Text>

                <Text style={styles.effectName}>
                  {effect.name}
                </Text>

                {selectedEffect === effect.name && (
                  <Text style={styles.selectedMark}>
                    ✓ Selected
                  </Text>
                )}
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.subHeading}>
            PREVIEW
          </Text>

          <View
            style={[
              styles.effectPreview,
              { backgroundColor: currentEffect.color }
            ]}
          >
            <Text style={styles.previewLogo}>
              TW
            </Text>

            <Text style={styles.previewTitle}>
              {title.trim() || "Your video title"}
            </Text>

            <Text style={styles.white}>
              {currentEffect.icon} {currentEffect.name}
              {" • "}
              {currentEffect.speed}
            </Text>
          </View>

          <TouchableOpacity
            style={styles.button}
            onPress={addVideo}
          >
            <Text style={styles.buttonText}>
              Publish
            </Text>
          </TouchableOpacity>

          <Text style={styles.helper}>
            Note: Effects selection and visual preview are
            available. Actual video filtering, video upload,
            and speed processing require a video editing
            module and media storage integration.
          </Text>
        </ScrollView>
      )}

      {/* CHAT */}

      {page === "Chat" && (
        <View style={styles.section}>
          <Text style={styles.heading}>
            Group Chat
          </Text>

          <ScrollView style={{ flex: 1 }}>
            {messages.map((m, i) => (
              <Text key={i} style={styles.message}>
                {m}
              </Text>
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
            <Text style={styles.buttonText}>
              Send
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {/* PROFILE */}

      {page === "Profile" && (
        <View style={styles.section}>
          <View style={styles.profileLogo}>
            <Text style={styles.videoLogo}>
              TW
            </Text>
          </View>

          <Text style={styles.heading}>
            TW SUPER SOCIAL
          </Text>

          <Text style={styles.name}>
            Create • Share • Connect
          </Text>

          <TouchableOpacity
            style={styles.button}
            onPress={() =>
              Alert.alert(
                "Profile",
                "Edit Profile coming soon."
              )
            }
          >
            <Text style={styles.buttonText}>
              Edit Profile
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {/* BOTTOM NAVIGATION */}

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
            <Text style={styles.navIcon}>
              {icon}
            </Text>

            <Text
              style={{
                color: page === name ? BLUE : "#777",
                fontWeight: "bold"
              }}
            >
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
    alignItems: "center",
    justifyContent: "center",
    padding: 12
  },

  videoLogo: {
    color: "white",
    fontSize: 75,
    fontWeight: "bold"
  },

  videoTitle: {
    color: "white",
    fontSize: 24,
    fontWeight: "bold",
    textAlign: "center"
  },

  white: {
    color: "white",
    fontSize: 17,
    textAlign: "center"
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

  subHeading: {
    color: BLUE,
    fontSize: 19,
    fontWeight: "bold",
    marginTop: 14,
    marginHorizontal: 10
  },

  helper: {
    color: "#64748B",
    fontSize: 13,
    marginHorizontal: 10,
    marginTop: 5,
    marginBottom: 8
  },

  effectGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginHorizontal: 5
  },

  effectOption: {
    width: "31%",
    minHeight: 90,
    backgroundColor: "white",
    borderWidth: 1.5,
    borderColor: "#D8E4F2",
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginVertical: 5,
    padding: 5
  },

  effectSelected: {
    backgroundColor: "#EAF3FF",
    borderColor: BLUE,
    borderWidth: 2
  },

  effectIcon: {
    fontSize: 25
  },

  effectName: {
    color: "#344054",
    fontWeight: "bold",
    fontSize: 12,
    textAlign: "center",
    marginTop: 4
  },

  selectedMark: {
    color: BLUE,
    fontSize: 10,
    fontWeight: "bold",
    marginTop: 3
  },

  effectPreview: {
    height: 150,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    margin: 10,
    padding: 10
  },

  previewLogo: {
    color: "white",
    fontSize: 42,
    fontWeight: "bold"
  },

  previewTitle: {
    color: "white",
    fontSize: 17,
    fontWeight: "bold",
    textAlign: "center"
  },

  effectTag: {
    position: "absolute",
    bottom: 12,
    right: 12,
    backgroundColor: "rgba(0,0,0,0.35)",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14
  },

  effectTagText: {
    color: "white",
    fontSize: 12,
    fontWeight: "bold"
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
