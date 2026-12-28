import React, {
  useState,
  useEffect
} from "react";

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Image,
  Alert,
  Share,
  StyleSheet,
  ActivityIndicator
} from "react-native";

import * as ImagePicker from "expo-image-picker";

import {
  VideoView,
  useVideoPlayer
} from "expo-video";

import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signOut
} from "firebase/auth";

import {
  ref,
  push,
  set,
  update,
  remove,
  onValue
} from "firebase/database";

import {
  auth,
  database
} from "./firebase";

const ROOT = "social";

const BLUE = "#0756A8";

const MAX_PHOTO = 200000;

const LOGO = require("./icon.png");

const FEATURES = [
  "Post",
  "Photo",
  "Video",
  "Live",
  "Story",
  "Reels",
  "Chat",
  "Group",
  "Follow",
  "Like",
  "Comment",
  "Share",
  "Save",
  "Search",
  "Explore",
  "Profile",
  "Music",
  "Voice",
  "Poll",
  "Notification",
  "Creator",
  "Business",
  "Market",
  "Education",
  "News",
  "Sport",
  "Health",
  "Entertainment",
  "Jobs",
  "Settings"
];

function Avatar({
  uri,
  name,
  size = 45
}) {

  if (uri) {

    return (

      <Image

        source={{ uri }}

        style={{

          width: size,

          height: size,

          borderRadius: size / 2

        }}

      />

    );

  }

  return (

    <View

      style={{

        width: size,

        height: size,

        borderRadius: size / 2,

        backgroundColor: BLUE,

        justifyContent: "center",

        alignItems: "center"

      }}

    >

      <Text

        style={{

          color: "white",

          fontSize: size / 2

        }}

      >

        {(name || "U")
          .charAt(0)
          .toUpperCase()}

      </Text>

    </View>

  );

}

function VideoPlayer({ url }) {

  const player = useVideoPlayer(
    url,
    player => {

      player.loop = false;

    }
  );

  return (

    <VideoView

      player={player}

      style={styles.video}

      nativeControls

    />

  );

}

export default function App() {

  const [loading, setLoading] =
    useState(true);

  const [user, setUser] =
    useState(null);

  const [email, setEmail] =
    useState("");

  const [password, setPassword] =
    useState("");

  const [register, setRegister] =
    useState(false);

  const [tab, setTab] =
    useState("Home");

  const [posts, setPosts] =
    useState({});

  const [users, setUsers] =
    useState({});

  const [messages, setMessages] =
    useState({});

  const [comments, setComments] =
    useState({});

  const [profile, setProfile] =
    useState({});

  const [
    selectedProfile,
    setSelectedProfile
  ] = useState(null);

  const [name, setName] =
    useState("");

  const [postText, setPostText] =
    useState("");

  const [photo, setPhoto] =
    useState(null);

  const [video, setVideo] =
    useState("");

  const [search, setSearch] =
    useState("");

  const [
    commentText,
    setCommentText
  ] = useState("");

  const [
    messageText,
    setMessageText
  ] = useState("");

  const [activePost, setActivePost] =
    useState(null);

  const [activeChat, setActiveChat] =
    useState(null);

  const [feature, setFeature] =
    useState("");

  const [poll, setPoll] =
    useState("");

  const [pollA, setPollA] =
    useState("");

  const [pollB, setPollB] =
    useState("");

  useEffect(() => {

    const unsubscribe =
      onAuthStateChanged(

        auth,

        current => {

          setUser(current);

          setLoading(false);

        }

      );

    return unsubscribe;

  }, []);

  useEffect(() => {

    if (!user) {

      setPosts({});

      setUsers({});

      setProfile({});

      return;

    }

    const stopPosts = onValue(

      ref(
        database,
        `${ROOT}/posts`
      ),

      snapshot => {

        setPosts(
          snapshot.val() || {}
        );

      }

    );

    const stopUsers = onValue(

      ref(
        database,
        `${ROOT}/users`
      ),

      snapshot => {

        setUsers(
          snapshot.val() || {}
        );

      }

    );

    return () => {

      stopPosts();

      stopUsers();

    };

  }, [user]);

  useEffect(() => {

    if (!user) return;

    setProfile(
      users[user.uid] || {}
    );

  }, [users, user]);

  useEffect(() => {

    if (!user || !activePost) return;

    const unsubscribe = onValue(

      ref(
        database,
        `${ROOT}/comments/${activePost}`
      ),

      snapshot => {

        setComments(
          snapshot.val() || {}
        );

      }

    );

    return unsubscribe;

  }, [activePost, user]);

  useEffect(() => {

    if (!user || !activeChat) return;

    const unsubscribe = onValue(

      ref(
        database,
        `${ROOT}/messages/${activeChat}`
      ),

      snapshot => {

        setMessages(
          snapshot.val() || {}
        );

      }

    );

    return unsubscribe;

  }, [activeChat, user]);

  async function login() {

    try {

      if (!email || !password) {

        Alert.alert(
          "Email እና Password አስገባ"
        );

        return;

      }

      if (register) {

        const result =
          await createUserWithEmailAndPassword(

            auth,

            email.trim(),

            password

          );

        await set(

          ref(
            database,
            `${ROOT}/users/${result.user.uid}`
          ),

          {

            name:
              email.trim().split("@")[0],

            email: email.trim(),

            createdAt: Date.now()

          }

        );

      } else {

        await signInWithEmailAndPassword(

          auth,

          email.trim(),

          password

        );

      }

    } catch (error) {

      Alert.alert(
        "ስህተት",
        error.message
      );

    }

  }

  async function chooseImage(

    profilePhoto = false,

    camera = false

  ) {

    try {

      const permission = camera

        ? await ImagePicker
            .requestCameraPermissionsAsync()

        : await ImagePicker
            .requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {

        Alert.alert(
          "ፈቃድ ያስፈልጋል"
        );

        return;

      }

      const options = {

        mediaTypes: ["images"],

        allowsEditing: true,

        aspect: [1, 1],

        quality: 0.3,

        base64: true

      };

      const result = camera

        ? await ImagePicker
            .launchCameraAsync(options)

        : await ImagePicker
            .launchImageLibraryAsync(options);

      if (result.canceled) return;

      const asset = result.assets[0];

      if (!asset.base64) {

        Alert.alert(
          "ፎቶው ሊነበብ አልቻለም"
        );

        return;

      }

      if (
        asset.base64.length >
        MAX_PHOTO
      ) {

        Alert.alert(

          "ፎቶው ትልቅ ነው",

          "ትንሽ ፎቶ ምረጥ።"

        );

        return;

      }

      const image =
        `data:image/jpeg;base64,${asset.base64}`;

      if (profilePhoto) {

        await update(

          ref(
            database,
            `${ROOT}/users/${user.uid}`
          ),

          {

            photo: image,

            updatedAt: Date.now()

          }

        );

        Alert.alert(
          "Profile ፎቶ ተቀምጧል"
        );

      } else {

        setPhoto(image);

      }

    } catch (error) {

      Alert.alert(
        "ስህተት",
        error.message
      );

    }

  }

  function pickVideo() {

    Alert.alert(

      "Video",

      "Firebase Storage ስለሌለ Video URL አስገባ።"

    );

  }

  async function saveProfile() {

    try {

      await update(

        ref(
          database,
          `${ROOT}/users/${user.uid}`
        ),

        {

          name:
            name.trim() ||
            profile.name ||
            "User",

          email: user.email,

          updatedAt: Date.now()

        }

      );

      setName("");

      Alert.alert(
        "Profile ተቀምጧል"
      );

    } catch (error) {

      Alert.alert(
        "ስህተት",
        error.message
      );

    }

  }

  async function createPost() {

    try {

      if (

        !postText.trim() &&

        !photo &&

        !video.trim() &&

        !poll.trim()

      ) {

        Alert.alert(
          "የPost ይዘት አስገባ"
        );

        return;

      }

      const postRef = push(

        ref(
          database,
          `${ROOT}/posts`
        )

      );

      await set(

        postRef,

        {

          uid: user.uid,

          name:
            profile.name ||
            user.email,

          text: postText.trim(),

          image: photo || null,

          video: video.trim(),

          poll: poll.trim(),

          optionA: pollA.trim(),

          optionB: pollB.trim(),

          votesA: {},

          votesB: {},

          likes: {},

          saves: {},

          createdAt: Date.now()

        }

      );

      setPostText("");

      setPhoto(null);

      setVideo("");

      setPoll("");

      setPollA("");

      setPollB("");

      setTab("Home");

      Alert.alert(
        "Post ተልኳል"
      );

    } catch (error) {

      Alert.alert(
        "ስህተት",
        error.message
      );

    }

  }

  async function toggleLike(

    id,

    post

  ) {

    const path =

      `${ROOT}/posts/${id}/likes/${user.uid}`;

    if (

      post.likes &&
      post.likes[user.uid]

    ) {

      await remove(
        ref(database, path)
      );

    } else {

      await set(
        ref(database, path),
        true
      );

    }

  }

  async function toggleSave(

    id,

    post

  ) {

    const path =

      `${ROOT}/posts/${id}/saves/${user.uid}`;

    if (

      post.saves &&
      post.saves[user.uid]

    ) {

      await remove(
        ref(database, path)
      );

    } else {

      await set(
        ref(database, path),
        true
      );

    }

  }

  async function sharePost(post) {

    await Share.share({

      message:

        "TW SUPER SOCIAL\n\n" +

        (post.text || "") +

        "\n\n" +

        (post.video || "")

    });

  }

  function openComments(id) {

    if (activePost === id) {

      setActivePost(null);

      return;

    }

    setComments({});

    setActivePost(id);

  }

  async function sendComment() {

    if (!commentText.trim()) return;

    await push(

      ref(
        database,
        `${ROOT}/comments/${activePost}`
      ),

      {

        uid: user.uid,

        name:
          profile.name || "User",

        text: commentText.trim(),

        createdAt: Date.now()

      }

    );

    setCommentText("");

  }

  function deletePost(id) {

    Alert.alert(

      "Post ማጥፋት",

      "ይህን Post ማጥፋት ትፈልጋለህ?",

      [

        {

          text: "አይ",

          style: "cancel"

        },

        {

          text: "አዎ",

          style: "destructive",

          onPress: async () => {

            await remove(

              ref(
                database,
                `${ROOT}/posts/${id}`
              )

            );

          }

        }

      ]

    );

  }

  async function vote(

    id,

    post,

    option

  ) {

    const other =

      option === "votesA"

        ? "votesB"

        : "votesA";

    await update(

      ref(
        database,
        `${ROOT}/posts/${id}`
      ),

      {

        [`${other}/${user.uid}`]:
          null,

        [`${option}/${user.uid}`]:
          true

      }

    );

  }

  async function follow(uid) {

    if (uid === user.uid) return;

    const path =

      `${ROOT}/users/${user.uid}/following/${uid}`;

    if (

      profile.following &&
      profile.following[uid]

    ) {

      await remove(
        ref(database, path)
      );

    } else {

      await set(
        ref(database, path),
        true
      );

    }

  }

  function openChat(uid) {

    const chatId = [

      user.uid,

      uid

    ].sort().join("_");

    setMessages({});

    setActiveChat(chatId);

    setTab("Chat");

  }

  async function sendMessage() {

    if (

      !messageText.trim() ||

      !activeChat

    ) return;

    await push(

      ref(
        database,
        `${ROOT}/messages/${activeChat}`
      ),

      {

        uid: user.uid,

        text: messageText.trim(),

        createdAt: Date.now()

      }

    );

    setMessageText("");

  }

  const sortedPosts =

    Object.entries(posts).sort(

      (a, b) =>

        (b[1].createdAt || 0) -

        (a[1].createdAt || 0)

    );

  function renderPost(id, post) {

    const author =
      users[post.uid] || {};

    return (

      <View

        key={id}

        style={styles.card}

      >

        <TouchableOpacity

          style={styles.row}

          onPress={() => {

            setSelectedProfile(post.uid);

            setTab("Profile");

          }}

        >

          <Avatar

            uri={author.photo}

            name={
              author.name || post.name
            }

          />

          <View style={{ marginLeft: 10 }}>

            <Text style={styles.bold}>

              {

                author.name ||

                post.name ||

                "User"

              }

            </Text>

            <Text style={styles.small}>

              {post.createdAt

                ? new Date(

                    post.createdAt

                  ).toLocaleString()

                : ""}

            </Text>

          </View>

        </TouchableOpacity>

        {post.text ? (

          <Text style={styles.postText}>

            {post.text}

          </Text>

        ) : null}

        {post.image ? (

          <Image

            source={{ uri: post.image }}

            style={styles.postImage}

          />

        ) : null}

        {post.video ? (

          <VideoPlayer url={post.video} />

        ) : null}

        {post.poll ? (

          <View>

            <Text style={styles.bold}>

              {post.poll}

            </Text>

            <TouchableOpacity

              style={styles.pollButton}

              onPress={() =>

                vote(id, post, "votesA")

              }

            >

              <Text>

                {post.optionA}

                {"  "}

                (

                {

                  Object.keys(

                    post.votesA || {}

                  ).length

                }

                )

              </Text>

            </TouchableOpacity>

            <TouchableOpacity

              style={styles.pollButton}

              onPress={() =>

                vote(id, post, "votesB")

              }

            >

              <Text>

                {post.optionB}

                {"  "}

                (

                {

                  Object.keys(

                    post.votesB || {}

                  ).length

                }

                )

              </Text>

            </TouchableOpacity>

          </View>

        ) : null}

        <View style={styles.actions}>

          <TouchableOpacity

            onPress={() =>

              toggleLike(id, post)

            }

          >

            <Text style={styles.action}>

              {

                post.likes &&

                post.likes[user.uid]

                  ? "❤️"

                  : "♡"

              }

              {" "}

              {

                Object.keys(

                  post.likes || {}

                ).length

              }

            </Text>

          </TouchableOpacity>

          <TouchableOpacity

            onPress={() =>

              openComments(id)

            }

          >

            <Text style={styles.action}>

              💬 Comment

            </Text>

          </TouchableOpacity>

          <TouchableOpacity

            onPress={() =>

              sharePost(post)

            }

          >

            <Text style={styles.action}>

              Share

            </Text>

          </TouchableOpacity>

          <TouchableOpacity

            onPress={() =>

              toggleSave(id, post)

            }

          >

            <Text style={styles.action}>

              {

                post.saves &&

                post.saves[user.uid]

                  ? "🔖"

                  : "Save"

              }

            </Text>

          </TouchableOpacity>

        </View>

        {post.uid === user.uid ? (

          <TouchableOpacity

            onPress={() =>

              deletePost(id)

            }

          >

            <Text style={{ color: "red" }}>

              Delete

            </Text>

          </TouchableOpacity>

        ) : null}

        {activePost === id ? (

          <View>

            {

              Object.entries(comments).map(

                ([commentId, comment]) => (

                  <View

                    key={commentId}

                    style={styles.comment}

                  >

                    <Text style={styles.bold}>

                      {comment.name}

                    </Text>

                    <Text>

                      {comment.text}

                    </Text>

                  </View>

                )

              )

            }

            <TextInput

              style={styles.input}

              placeholder="Comment..."

              value={commentText}

              onChangeText={setCommentText}

            />

            <TouchableOpacity

              style={styles.button}

              onPress={sendComment}

            >

              <Text style={styles.buttonText}>

                Send

              </Text>

            </TouchableOpacity>

          </View>

        ) : null}

      </View>

    );

  }

  if (loading) {

    return (

      <View style={styles.center}>

        <ActivityIndicator

          size="large"

          color={BLUE}

        />

      </View>

    );

  }

  if (!user) {

    return (

      <View style={styles.center}>

        <Image

          source={LOGO}

          style={styles.loginLogo}

          resizeMode="contain"

        />

        <Text style={styles.title}>

          TW SUPER SOCIAL

        </Text>

        <Text style={styles.subtitle}>

          Connect • Share • Explore

        </Text>

        <TextInput

          style={styles.input}

          placeholder="Email"

          value={email}

          onChangeText={setEmail}

          autoCapitalize="none"

          keyboardType="email-address"

        />

        <TextInput

          style={styles.input}

          placeholder="Password"

          secureTextEntry

          value={password}

          onChangeText={setPassword}

        />

        <TouchableOpacity

          style={styles.button}

          onPress={login}

        >

          <Text style={styles.buttonText}>

            {

              register

                ? "Register"

                : "Login"

            }

          </Text>

        </TouchableOpacity>

        <TouchableOpacity

          onPress={() =>

            setRegister(!register)

          }

        >

          <Text

            style={{

              color: BLUE,

              marginTop: 15

            }}

          >

            {

              register

                ? "Already have account? Login"

                : "Create new account"

            }

          </Text>

        </TouchableOpacity>

      </View>

    );

  }

  return (

    <View style={styles.container}>

      <View style={styles.header}>

        <View style={styles.row}>

          <Image

            source={LOGO}

            style={styles.headerLogo}

          />

          <Text style={styles.headerTitle}>

            TW SUPER SOCIAL

          </Text>

        </View>

        <TouchableOpacity

          onPress={() =>

            setTab("Features")

          }

        >

          <Text

            style={{

              color: "white",

              fontSize: 25

            }}

          >

            ☰

          </Text>

        </TouchableOpacity>

      </View>

      <ScrollView

        style={{ flex: 1 }}

        contentContainerStyle={{

          paddingBottom: 20

        }}

      >

        {tab === "Home" && (

          <View>

            <View style={styles.card}>

              <Text style={styles.bold}>

                Welcome {

                  profile.name || "User"

                }

              </Text>

              <TouchableOpacity

                style={styles.input}

                onPress={() =>

                  setTab("Create")

                }

              >

                <Text style={{ color: "#777" }}>

                  What is happening?

                </Text>

              </TouchableOpacity>

            </View>

            {

              sortedPosts.map(

                ([id, post]) =>

                  renderPost(id, post)

              )

            }

          </View>

        )}

        {tab === "Explore" && (

          <View style={styles.card}>

            <Text style={styles.title}>

              Explore

            </Text>

            <TextInput

              style={styles.input}

              placeholder="Search posts and people"

              value={search}

              onChangeText={setSearch}

            />

            {

              Object.entries(users)

                .filter(([uid, item]) =>

                  (item.name || "")

                    .toLowerCase()

                    .includes(

                      search.toLowerCase()

                    )

                )

                .map(([uid, item]) => (

                  <TouchableOpacity

                    key={uid}

                    style={styles.row}

                    onPress={() => {

                      setSelectedProfile(uid);

                      setTab("Profile");

                    }}

                  >

                    <Avatar

                      uri={item.photo}

                      name={item.name}

                    />

                    <Text

                      style={{

                        marginLeft: 10

                      }}

                    >

                      {item.name || "User"}

                    </Text>

                  </TouchableOpacity>

                ))

            }

            {

              sortedPosts

                .filter(([id, post]) =>

                  (post.text || "")

                    .toLowerCase()

                    .includes(

                      search.toLowerCase()

                    )

                )

                .map(([id, post]) =>

                  renderPost(id, post)

                )

            }

          </View>

        )}

        {tab === "Create" && (

          <View style={styles.card}>

            <Text style={styles.title}>

              Create Post

            </Text>

            <TextInput

              style={[

                styles.input,

                { height: 110 }

              ]}

              multiline

              placeholder="Write something..."

              value={postText}

              onChangeText={setPostText}

            />

            {photo ? (

              <Image

                source={{ uri: photo }}

                style={styles.postImage}

              />

            ) : null}

            <View style={styles.actions}>

              <TouchableOpacity

                style={styles.button}

                onPress={() =>

                  chooseImage(false, true)

                }

              >

                <Text style={styles.buttonText}>

                  📷 Camera

                </Text>

              </TouchableOpacity>

              <TouchableOpacity

                style={styles.button}

                onPress={() =>

                  chooseImage(false, false)

                }

              >

                <Text style={styles.buttonText}>

                  🖼 Gallery

                </Text>

              </TouchableOpacity>

            </View>

            <TouchableOpacity

              style={styles.button}

              onPress={pickVideo}

            >

              <Text style={styles.buttonText}>

                🎬 Video

              </Text>

            </TouchableOpacity>

            <TextInput

              style={styles.input}

              placeholder="Video URL"

              value={video}

              onChangeText={setVideo}

              autoCapitalize="none"

            />

            <Text style={styles.bold}>

              Poll

            </Text>

            <TextInput

              style={styles.input}

              placeholder="Poll question"

              value={poll}

              onChangeText={setPoll}

            />

            <TextInput

              style={styles.input}

              placeholder="Option A"

              value={pollA}

              onChangeText={setPollA}

            />

            <TextInput

              style={styles.input}

              placeholder="Option B"

              value={pollB}

              onChangeText={setPollB}

            />

            <TouchableOpacity

              style={styles.button}

              onPress={createPost}

            >

              <Text style={styles.buttonText}>

                Publish

              </Text>

            </TouchableOpacity>

          </View>

        )}

        {tab === "Chat" && (

          <View style={styles.card}>

            <Text style={styles.title}>

              Chat

            </Text>

            {activeChat ? (

              <View>

                <TouchableOpacity

                  onPress={() => {

                    setActiveChat(null);

                    setMessages({});

                  }}

                >

                  <Text style={{ color: BLUE }}>

                    ← Back

                  </Text>

                </TouchableOpacity>

                {

                  Object.entries(messages)

                    .sort(

                      (a, b) =>

                        a[1].createdAt -

                        b[1].createdAt

                    )

                    .map(([id, message]) => (

                      <View

                        key={id}

                        style={[

                          styles.message,

                          {

                            alignSelf:

                              message.uid === user.uid

                                ? "flex-end"

                                : "flex-start",

                            backgroundColor:

                              message.uid === user.uid

                                ? BLUE

                                : "#eeeeee"

                          }

                        ]}

                      >

                        <Text

                          style={{

                            color:

                              message.uid === user.uid

                                ? "white"

                                : "black"

                          }}

                        >

                          {message.text}

                        </Text>

                      </View>

                    ))

                }

                <TextInput

                  style={styles.input}

                  placeholder="Message..."

                  value={messageText}

                  onChangeText={setMessageText}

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

            ) : (

              Object.entries(users)

                .filter(

                  ([uid]) => uid !== user.uid

                )

                .map(([uid, item]) => (

                  <TouchableOpacity

                    key={uid}

                    style={styles.row}

                    onPress={() => openChat(uid)}

                  >

                    <Avatar

                      uri={item.photo}

                      name={item.name}

                    />

                    <Text

                      style={{

                        marginLeft: 10

                      }}

                    >

                      {

                        item.name ||

                        item.email ||

                        "User"

                      }

                    </Text>

                  </TouchableOpacity>

                ))

            )}

          </View>

        )}

        {tab === "Profile" && (

          <View style={styles.card}>

            {(() => {

              const uid =

                selectedProfile || user.uid;

              const item =

                users[uid] || profile;

              return (

                <View>

                  <View style={styles.profileCenter}>

                    <Avatar

                      uri={item.photo}

                      name={item.name}

                      size={100}

                    />

                    <Text style={styles.title}>

                      {item.name || "User"}

                    </Text>

                    <Text style={styles.small}>

                      Followers: {

                        Object.values(users).filter(

                          person =>

                            person.following &&

                            person.following[uid]

                        ).length

                      }

                    </Text>

                  </View>

                  {uid === user.uid ? (

                    <View>

                      <TextInput

                        style={styles.input}

                        placeholder="Your name"

                        value={name}

                        onChangeText={setName}

                      />

                      <TouchableOpacity

                        style={styles.button}

                        onPress={saveProfile}

                      >

                        <Text style={styles.buttonText}>

                          Save Profile

                        </Text>

                      </TouchableOpacity>

                      <TouchableOpacity

                        style={styles.button}

                        onPress={() =>

                          chooseImage(true, false)

                        }

                      >

                        <Text style={styles.buttonText}>

                          Change Profile Photo

                        </Text>

                      </TouchableOpacity>

                      <TouchableOpacity

                        style={styles.button}

                        onPress={() =>

                          chooseImage(true, true)

                        }

                      >

                        <Text style={styles.buttonText}>

                          Profile Camera

                        </Text>

                      </TouchableOpacity>

                      <TouchableOpacity

                        style={styles.button}

                        onPress={() =>

                          signOut(auth)

                        }

                      >

                        <Text style={styles.buttonText}>

                          Logout

                        </Text>

                      </TouchableOpacity>

                    </View>

                  ) : (

                    <View>

                      <TouchableOpacity

                        style={styles.button}

                        onPress={() => follow(uid)}

                      >

                        <Text style={styles.buttonText}>

                          {

                            profile.following &&

                            profile.following[uid]

                              ? "Following"

                              : "Follow"

                          }

                        </Text>

                      </TouchableOpacity>

                      <TouchableOpacity

                        style={styles.button}

                        onPress={() => openChat(uid)}

                      >

                        <Text style={styles.buttonText}>

                          Message

                        </Text>

                      </TouchableOpacity>

                      <TouchableOpacity

                        onPress={() =>

                          setSelectedProfile(null)

                        }

                      >

                        <Text style={{ color: BLUE }}>

                          My Profile

                        </Text>

                      </TouchableOpacity>

                    </View>

                  )}

                  {

                    sortedPosts

                      .filter(

                        ([id, post]) =>

                          post.uid === uid

                      )

                      .map(([id, post]) =>

                        renderPost(id, post)

                      )

                  }

                </View>

              );

            })()}

          </View>

        )}

        {tab === "Features" && (

          <View style={styles.card}>

            <Text style={styles.title}>

              30 Features

            </Text>

            <View style={styles.grid}>

              {

                FEATURES.map(item => (

                  <TouchableOpacity

                    key={item}

                    style={styles.feature}

                    onPress={() => {

                      setFeature(item);

                      if (item === "Post") {

                        setTab("Create");

                      } else if (item === "Photo") {

                        setTab("Create");

                        chooseImage(false, false);

                      } else if (item === "Video") {

                        setTab("Create");

                        pickVideo();

                      } else if (item === "Chat") {

                        setTab("Chat");

                      } else if (item === "Explore") {

                        setTab("Explore");

                      } else if (item === "Profile") {

                        setSelectedProfile(null);

                        setTab("Profile");

                      }

                    }}

                  >

                    <Text style={{ color: BLUE }}>

                      {item}

                    </Text>

                  </TouchableOpacity>

                ))

              }

            </View>

            {feature ? (

              <Text style={styles.subtitle}>

                Selected: {feature}

              </Text>

            ) : null}

          </View>

        )}

      </ScrollView>

      <View style={styles.bottom}>

        {

          [

            ["Home", "⌂"],

            ["Explore", "⌕"],

            ["Create", "＋"],

            ["Chat", "✉"],

            ["Profile", "●"]

          ].map(([item, icon]) => (

            <TouchableOpacity

              key={item}

              style={styles.nav}

              onPress={() => {

                if (item === "Profile") {

                  setSelectedProfile(null);

                }

                setTab(item);

              }}

            >

              <Text

                style={{

                  fontSize: 24,

                  color:

                    tab === item

                      ? BLUE

                      : "#888"

                }}

              >

                {icon}

              </Text>

              <Text

                style={{

                  fontSize: 11,

                  color:

                    tab === item

                      ? BLUE

                      : "#888"

                }}

              >

                {item}

              </Text>

            </TouchableOpacity>

          ))

        }

      </View>

    </View>

  );

}

const styles = StyleSheet.create({

  container: {

    flex: 1,

    backgroundColor: "#F2F5FA"

  },

  center: {

    flex: 1,

    justifyContent: "center",

    alignItems: "center",

    padding: 20,

    backgroundColor: "white"

  },

  profileCenter: {

    alignItems: "center",

    padding: 15

  },

  loginLogo: {

    width: 140,

    height: 140,

    borderRadius: 70,

    marginBottom: 15

  },

  headerLogo: {

    width: 40,

    height: 40,

    borderRadius: 20,

    marginRight: 10

  },

  title: {

    color: BLUE,

    fontSize: 24,

    fontWeight: "bold",

    marginVertical: 10

  },

  subtitle: {

    color: "#777",

    marginBottom: 15

  },

  header: {

    backgroundColor: BLUE,

    paddingTop: 45,

    paddingBottom: 15,

    paddingHorizontal: 15,

    flexDirection: "row",

    alignItems: "center",

    justifyContent: "space-between"

  },

  headerTitle: {

    color: "white",

    fontSize: 20,

    fontWeight: "bold"

  },

  card: {

    backgroundColor: "white",

    borderRadius: 14,

    margin: 8,

    padding: 12,

    elevation: 2

  },

  input: {

    width: "100%",

    borderWidth: 1,

    borderColor: "#D8DFE9",

    borderRadius: 10,

    padding: 12,

    marginVertical: 6,

    backgroundColor: "white",

    color: "#222"

  },

  button: {

    backgroundColor: BLUE,

    padding: 12,

    borderRadius: 10,

    alignItems: "center",

    marginVertical: 5

  },

  buttonText: {

    color: "white",

    fontWeight: "bold"

  },

  bold: {

    fontWeight: "bold",

    color: "#222",

    fontSize: 15

  },

  small: {

    color: "#777",

    fontSize: 11

  },

  row: {

    flexDirection: "row",

    alignItems: "center",

    paddingVertical: 8

  },

  postText: {

    fontSize: 16,

    color: "#222",

    marginVertical: 10

  },

  postImage: {

    width: "100%",

    height: 260,

    borderRadius: 12,

    resizeMode: "contain",

    backgroundColor: "#F0F0F0"

  },

  video: {

    width: "100%",

    height: 230,

    borderRadius: 12,

    backgroundColor: "black"

  },

  actions: {

    flexDirection: "row",

    justifyContent: "space-around",

    alignItems: "center",

    flexWrap: "wrap",

    marginVertical: 10

  },

  action: {

    color: BLUE,

    padding: 5

  },

  bottom: {

    flexDirection: "row",

    justifyContent: "space-around",

    backgroundColor: "white",

    paddingVertical: 8,

    borderTopWidth: 1,

    borderColor: "#DDD"

  },

  nav: {

    alignItems: "center"

  },

  grid: {

    flexDirection: "row",

    flexWrap: "wrap",

    justifyContent: "space-between"

  },

  feature: {

    width: "31%",

    backgroundColor: "#EAF3FF",

    padding: 12,

    marginVertical: 5,

    borderRadius: 10,

    alignItems: "center"

  },

  comment: {

    backgroundColor: "#F2F5FA",

    padding: 8,

    borderRadius: 8,

    marginVertical: 3

  },

  message: {

    maxWidth: "80%",

    padding: 10,

    borderRadius: 12,

    marginVertical: 4

  },

  pollButton: {

    borderWidth: 1,

    borderColor: BLUE,

    borderRadius: 8,

    padding: 10,

    marginVertical: 5

  }

});
