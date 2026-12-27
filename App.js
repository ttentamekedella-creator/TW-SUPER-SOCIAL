import React, { useState } from "react";
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Share,
  Alert,
  StyleSheet,
} from "react-native";

const FEATURES = [
  ["💾", "Save", "የተቀመጡ ልጥፎች"],
  ["💬", "Comments", "አስተያየቶች"],
  ["📤", "Share", "ማጋራት"],
  ["👥", "Follow", "ተከታዮች"],
  ["🔎", "Explore", "ይዘት ፈልግ"],
  ["🛍️", "Digital Shop", "ዲጂታል ገበያ"],
  ["📄", "CV Builder", "የሥራ ማመልከቻ"],
  ["⏳", "Time Bank", "ጊዜና ክህሎት መለዋወጥ"],
  ["🌍", "Community", "ማህበረሰብ"],
  ["🛡️", "Safety", "ደህንነት"],
  ["📊", "Creator Dashboard", "የፈጣሪ ስታቲስቲክስ"],
  ["🤖", "AI Assistant", "የAI ረዳት"],
  ["📍", "TW Nearby", "የአካባቢ አገልግሎት"],
  ["💼", "Job Finder", "የሥራ ዕድሎች"],
  ["🔴", "TW Live", "ቀጥታ ስርጭት"],
  ["🎙️", "Voice Posts", "የድምፅ ልጥፎች"],
  ["📊", "Polls", "ድምፅ መስጫ"],
  ["💳", "Digital Wallet", "የገቢና ወጪ ታሪክ"],
  ["🏪", "Business Page", "የንግድ ገጽ"],
  ["🌐", "Smart Translation", "የቋንቋ ትርጉም"],
  ["📚", "Learning Center", "ትምህርት"],
  ["⭐", "Talent Discovery", "ተሰጥኦ"],
  ["🚨", "Emergency Help", "አስቸኳይ እርዳታ"],
  ["📴", "Offline Reading", "ያለ ኢንተርኔት ንባብ"],
  ["📶", "Data Saver", "ዳታ መቆጠቢያ"],
  ["🎓", "TW Opportunities", "የትምህርትና የሥራ ዕድሎች"],
  ["🤝", "Creator Collaboration", "የጋራ ሥራ"],
  ["🇪🇹", "Local Language Hub", "የአካባቢ ቋንቋዎች"],
  ["✔️", "Verified Profiles", "የተረጋገጡ መገለጫዎች"],
  ["❤️", "Community Fundraising", "የማህበረሰብ ድጋፍ"],
];

const EFFECTS = [
  "Original",
  "Cinema",
  "Vintage",
  "Cool",
  "Warm",
  "Black & White",
  "Slow",
  "Fast",
  "Zoom",
];

const MENU = [
  ["Home", "🏠"],
  ["Explore", "🔎"],
  ["Create", "＋"],
  ["Chat", "💬"],
  ["Profile", "👤"],
];

const BLUE = "#0756A8";
const LIGHT = "#EAF3FF";

export default function App() {
  const [tab, setTab] = useState("Home");
  const [posts, setPosts] = useState([
    {
      id: "welcome",
      author: "TW Official",
      content: "እንኳን ወደ TW SUPER SOCIAL በደህና መጡ! 🇪🇹",
      type: "Social",
      effect: "Original",
      likes: 0,
      liked: false,
      comments: [],
      votes: {},
    },
  ]);

  const [saved, setSaved] = useState([]);
  const [following, setFollowing] = useState([]);
  const [records, setRecords] = useState({});
  const [messages, setMessages] = useState([]);
  const [feature, setFeature] = useState(null);

  const [content, setContent] = useState("");
  const [postType, setPostType] = useState("Social");
  const [effect, setEffect] = useState("Original");
  const [search, setSearch] = useState("");
  const [commentText, setCommentText] = useState({});
  const [form, setForm] = useState("");
  const [message, setMessage] = useState("");
  const [profileName, setProfileName] = useState("TW User");
  const [dataSaver, setDataSaver] = useState(false);

  function updatePost(id, changes) {
    setPosts((old) =>
      old.map((p) =>
        p.id === id ? { ...p, ...changes } : p
      )
    );
  }

  function createPost() {
    if (!content.trim()) {
      Alert.alert("TW", "መጀመሪያ ይዘት ጻፍ።");
      return;
    }

    const post = {
      id: Date.now().toString(),
      author: profileName,
      content: content.trim(),
      type: postType,
      effect,
      likes: 0,
      liked: false,
      comments: [],
      votes: {},
    };

    setPosts([post, ...posts]);
    setContent("");
    setEffect("Original");
    setTab("Home");
  }

  function toggleLike(post) {
    updatePost(post.id, {
      liked: !post.liked,
      likes: post.likes + (post.liked ? -1 : 1),
    });
  }

  function toggleSave(id) {
    setSaved((old) =>
      old.includes(id)
        ? old.filter((item) => item !== id)
        : [...old, id]
    );
  }

  function toggleFollow(author) {
    setFollowing((old) =>
      old.includes(author)
        ? old.filter((item) => item !== author)
        : [...old, author]
    );
  }

  function addComment(post) {
    const value = commentText[post.id];

    if (!value?.trim()) return;

    updatePost(post.id, {
      comments: [
        ...post.comments,
        { author: profileName, text: value.trim() },
      ],
    });

    setCommentText({
      ...commentText,
      [post.id]: "",
    });
  }

  function vote(post, answer) {
    if (post.votes[profileName]) {
      Alert.alert("TW", "ቀድመህ ድምፅ ሰጥተሃል።");
      return;
    }

    updatePost(post.id, {
      votes: {
        ...post.votes,
        [profileName]: answer,
      },
    });
  }

  async function sharePost(post) {
    try {
      await Share.share({
        message: `${post.content}\n\nTW SUPER SOCIAL`,
      });
    } catch (error) {
      Alert.alert("TW", "ማጋራት አልተሳካም።");
    }
  }

  function addRecord() {
    if (!form.trim()) return;

    setRecords((old) => ({
      ...old,
      [feature]: [
        ...(old[feature] || []),
        {
          id: Date.now().toString(),
          text: form.trim(),
        },
      ],
    }));

    setForm("");
  }

  function removeRecord(id) {
    setRecords((old) => ({
      ...old,
      [feature]: (old[feature] || []).filter(
        (item) => item.id !== id
      ),
    }));
  }

  function openFeature(name) {
    if (name === "Explore") {
      setTab("Explore");
      return;
    }

    if (name === "Save") {
      setTab("Profile");
      setFeature("Save");
      return;
    }

    setForm("");
    setFeature(name);
  }

  function sendMessage() {
    if (!message.trim()) return;

    setMessages([
      ...messages,
      {
        id: Date.now().toString(),
        text: message.trim(),
      },
    ]);

    setMessage("");
  }

  function Button({ title, onPress, secondary }) {
    return (
      <TouchableOpacity
        onPress={onPress}
        style={[
          styles.button,
          secondary && styles.secondaryButton,
        ]}
      >
        <Text
          style={[
            styles.buttonText,
            secondary && { color: BLUE },
          ]}
        >
          {title}
        </Text>
      </TouchableOpacity>
    );
  }

  function Input(props) {
    return (
      <TextInput
        {...props}
        placeholderTextColor="#8996A5"
        style={[
          styles.input,
          props.multiline && styles.multiline,
        ]}
      />
    );
  }

  function PostCard({ post }) {
    const yes = Object.values(post.votes).filter(
      (v) => v === "Yes"
    ).length;

    const no = Object.values(post.votes).filter(
      (v) => v === "No"
    ).length;

    return (
      <View style={styles.card}>
        <View style={styles.row}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>TW</Text>
          </View>

          <View style={{ flex: 1 }}>
            <Text style={styles.author}>
              {post.author}
            </Text>
            <Text style={styles.muted}>
              {post.type} • {post.effect}
            </Text>
          </View>

          {post.author !== profileName && (
            <Button
              secondary
              title={
                following.includes(post.author)
                  ? "Following"
                  : "Follow"
              }
              onPress={() =>
                toggleFollow(post.author)
              }
            />
          )}
        </View>

        <Text style={styles.postText}>
          {post.content}
        </Text>

        {post.type === "Polls" && (
          <View style={styles.poll}>
            <Button
              title={`👍 አዎ (${yes})`}
              onPress={() => vote(post, "Yes")}
            />
            <Button
              secondary
              title={`👎 አይ (${no})`}
              onPress={() => vote(post, "No")}
            />
          </View>
        )}

        <View style={styles.actionRow}>
          <Button
            secondary
            title={`${post.liked ? "❤️" : "♡"} ${post.likes}`}
            onPress={() => toggleLike(post)}
          />

          <Button
            secondary
            title={`💬 ${post.comments.length}`}
            onPress={() => {}}
          />

          <Button
            secondary
            title="📤"
            onPress={() => sharePost(post)}
          />

          <Button
            secondary
            title={
              saved.includes(post.id)
                ? "🔖"
                : "☆"
            }
            onPress={() => toggleSave(post.id)}
          />
        </View>

        {post.comments.map((item, index) => (
          <Text key={index} style={styles.comment}>
            {item.author}: {item.text}
          </Text>
        ))}

        <View style={styles.row}>
          <View style={{ flex: 1 }}>
            <Input
              placeholder="አስተያየት ጻፍ..."
              value={commentText[post.id] || ""}
              onChangeText={(v) =>
                setCommentText({
                  ...commentText,
                  [post.id]: v,
                })
              }
            />
          </View>

          <Button
            title="ላክ"
            onPress={() => addComment(post)}
          />
        </View>
      </View>
    );
  }

  const visiblePosts = posts.filter((post) =>
    `${post.author} ${post.content} ${post.type}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <View style={styles.logo}>
          <Text style={styles.logoText}>TW</Text>
        </View>

        <View style={{ flex: 1 }}>
          <Text style={styles.brand}>
            TW SUPER SOCIAL
          </Text>
          <Text style={styles.muted}>
            Connect • Create • Grow
          </Text>
        </View>

        <TouchableOpacity
          onPress={() => setDataSaver(!dataSaver)}
        >
          <Text style={styles.dataText}>
            {dataSaver ? "📶 ON" : "📶 OFF"}
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.body}
      >
        {tab === "Home" && (
          <>
            <Text style={styles.heading}>
              የማህበራዊ ሚዲያ ገጽ
            </Text>

            {posts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
              />
            ))}
          </>
        )}

        {tab === "Explore" && (
          <>
            <Text style={styles.heading}>
              30 የTW አገልግሎቶች
            </Text>

            <Input
              placeholder="አገልግሎት ወይም ልጥፍ ፈልግ..."
              value={search}
              onChangeText={setSearch}
            />

            <View style={styles.grid}>
              {FEATURES.filter((item) =>
                item.join(" ")
                  .toLowerCase()
                  .includes(search.toLowerCase())
              ).map(([icon, name, desc]) => (
                <TouchableOpacity
                  key={name}
                  style={styles.featureCard}
                  onPress={() => openFeature(name)}
                >
                  <Text style={styles.featureIcon}>
                    {icon}
                  </Text>

                  <Text style={styles.featureTitle}>
                    {name}
                  </Text>

                  <Text style={styles.muted}>
                    {desc}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {search.length > 0 && (
              <>
                <Text style={styles.heading}>
                  የልጥፍ ውጤቶች
                </Text>

                {visiblePosts.map((post) => (
                  <PostCard
                    key={post.id}
                    post={post}
                  />
                ))}
              </>
            )}
          </>
        )}

        {tab === "Create" && (
          <>
            <Text style={styles.heading}>
              አዲስ ይዘት ፍጠር
            </Text>

            <Text style={styles.label}>
              የይዘት አይነት
            </Text>

            <View style={styles.wrap}>
              {[
                "Social",
                "Business",
                "Job",
                "Learning",
                "Talent",
                "Polls",
                "Voice",
                "Opportunity",
              ].map((item) => (
                <Button
                  key={item}
                  title={item}
                  secondary={postType !== item}
                  onPress={() => setPostType(item)}
                />
              ))}
            </View>

            <Input
              multiline
              placeholder={
                postType === "Polls"
                  ? "የድምፅ መስጫ ጥያቄ ጻፍ..."
                  : "ምን ማጋራት ትፈልጋለህ?"
              }
              value={content}
              onChangeText={setContent}
            />

            <Text style={styles.label}>
              የቪዲዮ Effect ምርጫ
            </Text>

            <View style={styles.wrap}>
              {EFFECTS.map((item) => (
                <Button
                  key={item}
                  title={item}
                  secondary={effect !== item}
                  onPress={() => setEffect(item)}
                />
              ))}
            </View>

            <Text style={styles.muted}>
              Effect ምርጫው ይቀመጣል፤
              የቪዲዮ ማስተካከያ ገና አልተገናኘም።
            </Text>

            <Button
              title="🚀 Publish"
              onPress={createPost}
            />
          </>
        )}

        {tab === "Chat" && (
          <>
            <Text style={styles.heading}>
              TW Group Chat
            </Text>

            <Text style={styles.muted}>
              የዚህ ስሪት የአካባቢ ሙከራ ቻት
            </Text>

            <View style={styles.chatBox}>
              {messages.map((item) => (
                <View
                  key={item.id}
                  style={styles.bubble}
                >
                  <Text>{item.text}</Text>
                </View>
              ))}
            </View>

            <Input
              placeholder="መልዕክት..."
              value={message}
              onChangeText={setMessage}
            />

            <Button
              title="ላክ"
              onPress={sendMessage}
            />
          </>
        )}

        {tab === "Profile" && (
          <>
            <View style={styles.profile}>
              <View style={styles.bigAvatar}>
                <Text style={styles.bigAvatarText}>
                  TW
                </Text>
              </View>

              <Text style={styles.heading}>
                {profileName}
              </Text>

              <Text style={styles.muted}>
                TW SUPER SOCIAL MEMBER
              </Text>
            </View>

            <Input
              value={profileName}
              placeholder="የተጠቃሚ ስም"
              onChangeText={setProfileName}
            />

            <View style={styles.stats}>
              <View>
                <Text style={styles.statNumber}>
                  {posts.filter(
                    (p) => p.author === profileName
                  ).length}
                </Text>
                <Text>Posts</Text>
              </View>

              <View>
                <Text style={styles.statNumber}>
                  {following.length}
                </Text>
                <Text>Following</Text>
              </View>

              <View>
                <Text style={styles.statNumber}>
                  {saved.length}
                </Text>
                <Text>Saved</Text>
              </View>
            </View>

            <Text style={styles.heading}>
              🔖 የተቀመጡ ልጥፎች
            </Text>

            {posts
              .filter((p) => saved.includes(p.id))
              .map((post) => (
                <PostCard
                  key={post.id}
                  post={post}
                />
              ))}
          </>
        )}
      </ScrollView>

      <View style={styles.bottom}>
        {MENU.map(([name, icon]) => (
          <TouchableOpacity
            key={name}
            style={styles.navItem}
            onPress={() => {
              setFeature(null);
              setTab(name);
              setSearch("");
            }}
          >
            <Text
              style={[
                styles.navIcon,
                tab === name && { color: BLUE },
              ]}
            >
              {icon}
            </Text>

            <Text
              style={[
                styles.navText,
                tab === name && {
                  color: BLUE,
                  fontWeight: "bold",
                },
              ]}
            >
              {name}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {feature &&
        !["Save"].includes(feature) && (
          <View style={styles.overlay}>
            <SafeAreaView style={styles.modal}>
              <View style={styles.row}>
                <Text style={styles.heading}>
                  {feature}
                </Text>

                <Button
                  secondary
                  title="✕"
                  onPress={() => setFeature(null)}
                />
              </View>

              <ScrollView>
                <Text style={styles.description}>
                  {FEATURES.find(
                    (item) => item[1] === feature
                  )?.[2]}
                </Text>

                {feature === "Data Saver" && (
                  <Button
                    title={
                      dataSaver
                        ? "Data Saver: ON"
                        : "Data Saver: OFF"
                    }
                    onPress={() =>
                      setDataSaver(!dataSaver)
                    }
                  />
                )}

                {feature ===
                  "Creator Dashboard" && (
                  <View style={styles.stats}>
                    <Text>
                      Posts: {posts.length}
                    </Text>
                    <Text>
                      Likes:{" "}
                      {posts.reduce(
                        (sum, p) =>
                          sum + p.likes,
                        0
                      )}
                    </Text>
                    <Text>
                      Following:{" "}
                      {following.length}
                    </Text>
                  </View>
                )}

                {feature === "Follow" && (
                  <Text>
                    Following:{" "}
                    {following.join(", ") || "0"}
                  </Text>
                )}

                {feature === "Safety" && (
                  <Text style={styles.warning}>
                    የይለፍ ቃል፣ የባንክ ቁጥር
                    ወይም ሌላ ሚስጥራዊ መረጃ
                    በሕዝብ ገጽ አታጋራ።
                  </Text>
                )}

                {feature ===
                  "Emergency Help" && (
                  <Text style={styles.warning}>
                    በአስቸኳይ ሁኔታ የአካባቢህን
                    የድንገተኛ አገልግሎት በቀጥታ
                    አነጋግር። ይህ ገጽ እርዳታ
                    አይልክም።
                  </Text>
                )}

                <Input
                  multiline
                  value={form}
                  onChangeText={setForm}
                  placeholder={
                    feature === "CV Builder"
                      ? "ትምህርት፣ ክህሎትና ልምድ ጻፍ..."
                      : "መረጃህን እዚህ ጻፍ..."
                  }
                />

                <Button
                  title="➕ ጨምር"
                  onPress={addRecord}
                />

                {(records[feature] || []).map(
                  (item) => (
                    <View
                      key={item.id}
                      style={styles.record}
                    >
                      <Text
                        style={{ flex: 1 }}
                      >
                        {item.text}
                      </Text>

                      <Button
                        secondary
                        title="ሰርዝ"
                        onPress={() =>
                          removeRecord(item.id)
                        }
                      />
                    </View>
                  )
                )}
              </ScrollView>
            </SafeAreaView>
          </View>
        )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#F4F8FD",
  },
  header: {
    backgroundColor: "#FFFFFF",
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderBottomWidth: 1,
    borderColor: "#E1EAF4",
  },
  logo: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: BLUE,
    alignItems: "center",
    justifyContent: "center",
  },
  logoText: {
    color: "#FFFFFF",
    fontWeight: "900",
    fontSize: 19,
  },
  brand: {
    fontSize: 18,
    fontWeight: "900",
    color: BLUE,
  },
  muted: {
    color: "#6D7D8F",
    fontSize: 12,
  },
  dataText: {
    color: BLUE,
    fontWeight: "bold",
  },
  body: {
    padding: 12,
    paddingBottom: 30,
  },
  heading: {
    fontSize: 21,
    fontWeight: "bold",
    color: "#173A63",
    marginVertical: 12,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 15,
    padding: 13,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#E3ECF7",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: BLUE,
    justifyContent: "center",
    alignItems: "center",
  },
  avatarText: {
    color: "white",
    fontWeight: "bold",
  },
  author: {
    color: "#173A63",
    fontWeight: "bold",
    fontSize: 15,
  },
  postText: {
    fontSize: 18,
    color: "#20354C",
    marginVertical: 15,
    lineHeight: 28,
  },
  button: {
    backgroundColor: BLUE,
    borderRadius: 9,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginVertical: 4,
    marginRight: 5,
    alignItems: "center",
  },
  secondaryButton: {
    backgroundColor: LIGHT,
  },
  buttonText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 13,
  },
  actionRow: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  input: {
    backgroundColor: "#FFFFFF",
    borderColor: "#CBDCED",
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    marginVertical: 5,
    color: "#173A63",
  },
  multiline: {
    minHeight: 100,
    textAlignVertical: "top",
  },
  comment: {
    backgroundColor: LIGHT,
    padding: 8,
    borderRadius: 8,
    marginVertical: 3,
    color: "#173A63",
  },
  poll: {
    marginBottom: 10,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  featureCard: {
    width: "48%",
    minHeight: 120,
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#DFEAF7",
  },
  featureIcon: {
    fontSize: 28,
    marginBottom: 6,
  },
  featureTitle: {
    color: BLUE,
    fontSize: 15,
    fontWeight: "bold",
    marginBottom: 4,
  },
  wrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginVertical: 8,
  },
  label: {
    fontWeight: "bold",
    color: "#173A63",
    marginTop: 12,
  },
  bottom: {
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderColor: "#DDE8F4",
    paddingVertical: 8,
  },
  navItem: {
    flex: 1,
    alignItems: "center",
  },
  navIcon: {
    fontSize: 23,
    color: "#8A99A9",
  },
  navText: {
    fontSize: 11,
    color: "#75879A",
  },
  profile: {
    alignItems: "center",
    padding: 20,
  },
  bigAvatar: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: BLUE,
    alignItems: "center",
    justifyContent: "center",
  },
  bigAvatarText: {
    color: "white",
    fontSize: 34,
    fontWeight: "900",
  },
  stats: {
    backgroundColor: LIGHT,
    padding: 15,
    borderRadius: 12,
    flexDirection: "row",
    justifyContent: "space-around",
    marginVertical: 12,
  },
  statNumber: {
    fontSize: 23,
    fontWeight: "bold",
    color: BLUE,
  },
  chatBox: {
    minHeight: 300,
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 10,
  },
  bubble: {
    alignSelf: "flex-end",
    backgroundColor: LIGHT,
    padding: 10,
    borderRadius: 12,
    margin: 4,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "flex-end",
  },
  modal: {
    height: "85%",
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    padding: 18,
  },
  description: {
    color: "#6D7D8F",
    fontSize: 16,
    marginBottom: 12,
  },
  warning: {
    backgroundColor: "#FFF3D6",
    padding: 12,
    borderRadius: 10,
    marginVertical: 10,
    color: "#755000",
  },
  record: {
    backgroundColor: LIGHT,
    borderRadius: 10,
    padding: 10,
    marginVertical: 5,
    flexDirection: "row",
    alignItems: "center",
  },
});
