import React, { useState, useRef, useEffect } from "react";

import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Linking,
  Share
} from "react-native";

import {
  CameraView,
  useCameraPermissions
} from "expo-camera";

import FaceDetection from "@react-native-ml-kit/face-detection";

import * as Speech from "expo-speech";
import * as Location from "expo-location";
import * as Notifications from "expo-notifications";

import { Audio } from "expo-av";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function App() {
  const camera = useRef(null);
  const recording = useRef(null);
  const busy = useRef(false);
  const lastScan = useRef(0);

  const [permission, requestPermission] = useCameraPermissions();
  const [message, setMessage] = useState("AI BY TAKELE ዝግጁ ነው");
  const [automatic, setAutomatic] = useState(false);
  const [cameraOn, setCameraOn] = useState(true);
  const [facing, setFacing] = useState("back");
  const [qr, setQr] = useState(false);
  const [location, setLocation] = useState(null);
  const [recordingOn, setRecordingOn] = useState(false);
  const [notes, setNotes] = useState([]);
  const [appointment, setAppointment] = useState("");
  const [question, setQuestion] = useState("");

  // የAI አገልጋይ ካዘጋጀህ በኋላ እዚህ አስገባ
  const AI_SERVER_URL = "";

  useEffect(() => {
    AsyncStorage.getItem("tw_notes").then(value => {
      if (value) setNotes(JSON.parse(value));
    });
  }, []);

  const speak = async text => {
    setMessage(text);

    try {
      await Speech.stop();

      const voices = await Speech.getAvailableVoicesAsync();

      const voice = voices.find(
        v => v.language.toLowerCase().startsWith("am")
      );

      if (!voice) {
        setMessage(text + "\nየአማርኛ ድምፅ በስልኩ ላይ አልተገኘም።");
        return;
      }

      Speech.speak(text, {
        language: voice.language,
        voice: voice.identifier,
        rate: 0.85
      });
    } catch (e) {
      setMessage(text);
    }
  };

  const analyze = async (mode, text = "") => {
    if (!AI_SERVER_URL) {
      speak("ይህ ተግባር የAI አገልጋይ ግንኙነት ያስፈልገዋል።");
      return;
    }

    if (busy.current) return;

    try {
      busy.current = true;
      setMessage("በመተንተን ላይ...");

      let image = null;

      if (mode !== "chat") {
        if (!camera.current) {
          speak("ካሜራ አልተገኘም።");
          return;
        }

        const photo = await camera.current.takePictureAsync({
          quality: 0.4,
          base64: true
        });

        image = photo.base64;
      }

      const response = await fetch(AI_SERVER_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode, image, text })
      });

      if (!response.ok) throw new Error("AI error");

      const data = await response.json();
      speak(data.text);
    } catch (e) {
      speak("AI ትንተና አልተሳካም።");
    } finally {
      busy.current = false;
    }
  };

  const detectFace = async (silent = false) => {
    if (!camera.current || busy.current) return;

    try {
      busy.current = true;

      const photo = await camera.current.takePictureAsync({
        quality: 0.3
      });

      const faces = await FaceDetection.detectFromFile(photo.uri, {
        performanceMode: "fast",
        classificationMode: "all"
      });

      if (!faces.length) {
        if (!silent) speak("ፊት አልተገኘም።");
        return;
      }

      const face = faces[0];

      const width = photo.width || 1;

      const x = face.bounds.origin.x +
        face.bounds.size.width / 2;

      let position = "በመሀል";

      if (x < width / 3) position = "በግራ";
      if (x > width * 2 / 3) position = "በቀኝ";

      let text = `${faces.length} ፊት ተገኝቷል። የመጀመሪያው ፊት በምስሉ ${position} ነው።`;

      if (face.smilingProbability > 0.7) {
        text += " ፈገግታ ይታያል።";
      }

      speak(text);
    } catch (e) {
      if (!silent) speak("ፊት ማወቅ አልተሳካም።");
    } finally {
      busy.current = false;
    }
  };

  useEffect(() => {
    if (!automatic || !cameraOn) return;

    const timer = setInterval(() => {
      detectFace(true);
    }, 15000);

    return () => clearInterval(timer);
  }, [automatic, cameraOn]);

  const getLocation = async () => {
    try {
      const p = await Location.requestForegroundPermissionsAsync();

      if (!p.granted) {
        speak("የGPS ፈቃድ አልተሰጠም።");
        return;
      }

      const result = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High
      });

      setLocation(result.coords);
      speak("የአሁኑ ቦታህ ተገኝቷል።");

      return result.coords;
    } catch (e) {
      speak("GPS ማግኘት አልተሳካም።");
    }
  };

  const shareLocation = async () => {
    const p = await getLocation();
    if (!p) return;

    const url = `https://www.google.com/maps/search/?api=1&query=${p.latitude},${p.longitude}`;

    await Share.share({
      message: "የእኔ የአሁኑ GPS ቦታ: " + url
    });
  };

  const openMap = () => {
    if (!location) {
      speak("መጀመሪያ GPS አግኝ።");
      return;
    }

    Linking.openURL(
      `https://www.google.com/maps/search/?api=1&query=${location.latitude},${location.longitude}`
    );
  };

  const scanCode = result => {
    if (Date.now() - lastScan.current < 5000) return;

    lastScan.current = Date.now();

    speak("ኮድ ተገኝቷል። " + result.data);
  };

  const startRecording = async () => {
    try {
      const p = await Audio.requestPermissionsAsync();

      if (!p.granted) {
        speak("የማይክሮፎን ፈቃድ ያስፈልጋል።");
        return;
      }

      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true
      });

      const result = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );

      recording.current = result.recording;
      setRecordingOn(true);
    } catch (e) {
      speak("የድምፅ ቀረጻ አልተጀመረም።");
    }
  };

  const stopRecording = async () => {
    try {
      if (!recording.current) return;

      await recording.current.stopAndUnloadAsync();

      const uri = recording.current.getURI();

      const updated = [...notes, uri];

      await AsyncStorage.setItem(
        "tw_notes",
        JSON.stringify(updated)
      );

      setNotes(updated);
      recording.current = null;
      setRecordingOn(false);

      speak("የድምፅ ማስታወሻ ተቀምጧል።");
    } catch (e) {
      speak("ቀረጻው አልተቀመጠም።");
    }
  };

  const playNote = async uri => {
    try {
      const { sound } = await Audio.Sound.createAsync({ uri });

      sound.setOnPlaybackStatusUpdate(status => {
        if (status.didJustFinish) sound.unloadAsync();
      });

      await sound.playAsync();
    } catch (e) {
      speak("የድምፅ ማስታወሻ አልተጫወተም።");
    }
  };

  const addAppointment = async () => {
    const date = new Date(appointment);

    if (isNaN(date.getTime()) || date <= new Date()) {
      speak("ትክክለኛ የወደፊት ቀንና ሰዓት አስገባ።");
      return;
    }

    const permission =
      await Notifications.requestPermissionsAsync();

    if (!permission.granted) {
      speak("የማሳሰቢያ ፈቃድ ያስፈልጋል።");
      return;
    }

    await Notifications.scheduleNotificationAsync({
      content: {
        title: "AI BY TAKELE",
        body: "የቀጠሮ ሰዓትህ ደርሷል።"
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date
      }
    });

    speak("ቀጠሮው ተቀምጧል።");
  };

  const button = (title, action) => (
    <TouchableOpacity style={styles.button} onPress={action}>
      <Text style={styles.buttonText}>{title}</Text>
    </TouchableOpacity>
  );

  if (!permission) {
    return (
      <View style={styles.center}>
        <Text style={styles.white}>እባክህ ጠብቅ...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>AI BY TAKELE</Text>

      <Text style={styles.subtitle}>
        SMART VISION • VOICE • GPS
      </Text>

      <View style={styles.message}>
        <Text style={styles.white}>{message}</Text>
      </View>

      {cameraOn && permission.granted ? (
        <CameraView
          ref={camera}
          style={styles.camera}
          facing={facing}
          onBarcodeScanned={qr ? scanCode : undefined}
        />
      ) : (
        button("ካሜራ ፈቃድ ስጥ", async () => {
          await requestPermission();
          setCameraOn(true);
        })
      )}

      {button("ፊትና አቅጣጫ ፈትሽ", () => detectFace())}

      {button(
        automatic ? "ራስ ሰር ማወቂያ አቁም" : "ራስ ሰር ማወቂያ",
        () => setAutomatic(!automatic)
      )}

      {button("ካሜራ ቀይር", () =>
        setFacing(facing === "back" ? "front" : "back")
      )}

      {button(cameraOn ? "ካሜራ ዝጋ" : "ካሜራ ክፈት", () => {
        setCameraOn(!cameraOn);
        setAutomatic(false);
      })}

      <Text style={styles.heading}>የአካባቢ ትንተና</Text>

      {button("ደረጃ ፈትሽ", () => analyze("stairs"))}
      {button("ምግብ ፈትሽ", () => analyze("food"))}
      {button("የልብስ ቀለም ፈትሽ", () => analyze("clothing"))}
      {button("ሰነድ አንብብ", () => analyze("document"))}

      {button(qr ? "QR ማንበቢያ አቁም" : "QR / ባርኮድ አንብብ", () => {
        setQr(!qr);
        setCameraOn(true);
      })}

      <Text style={styles.heading}>GPS</Text>

      {button("የእኔን ቦታ አሳይ", getLocation)}
      {button("የአሁኑን ቦታ አጋራ", shareLocation)}
      {button("በGoogle Maps አሳይ", openMap)}

      {location && (
        <Text style={styles.white}>
          {location.latitude.toFixed(6)}, {location.longitude.toFixed(6)}
        </Text>
      )}

      <Text style={styles.heading}>የድምፅ ማስታወሻ</Text>

      {button(
        recordingOn ? "ቀረጻ አቁምና አስቀምጥ" : "ድምፅ ቅዳ",
        recordingOn ? stopRecording : startRecording
      )}

      {notes.map((uri, i) => (
        <View key={uri}>
          {button(`የድምፅ ማስታወሻ ${i + 1}`, () => playNote(uri))}
        </View>
      ))}

      <Text style={styles.heading}>የቀጠሮ ማሳሰቢያ</Text>

      <TextInput
        style={styles.input}
        placeholder="2026-12-30T09:00:00"
        value={appointment}
        onChangeText={setAppointment}
      />

      {button("ቀጠሮ አስቀምጥ", addAppointment)}

      <Text style={styles.heading}>የአማርኛ AI ውይይት</Text>

      <TextInput
        style={styles.input}
        placeholder="ጥያቄህን በአማርኛ ጻፍ"
        value={question}
        onChangeText={setQuestion}
        multiline
      />

      {button("AI ጠይቅ", () => analyze("chat", question))}

      {button("የአካባቢ ድምፅ ተንትን", () => {
        speak("የአካባቢ ድምፅ ማወቂያ ገና አልተገናኘም።");
      })}

      {button("ድምፅ አቁም", () => Speech.stop())}

      <Text style={styles.footer}>AI BY TAKELE</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#071426",
    padding: 15
  },
  center: {
    flex: 1,
    backgroundColor: "#071426",
    justifyContent: "center",
    alignItems: "center"
  },
  title: {
    color: "white",
    fontSize: 30,
    fontWeight: "bold",
    textAlign: "center",
    marginTop: 35
  },
  subtitle: {
    color: "#64B5F6",
    textAlign: "center",
    marginBottom: 15
  },
  message: {
    backgroundColor: "#102A43",
    padding: 15,
    borderRadius: 15,
    marginBottom: 10
  },
  white: {
    color: "white",
    fontSize: 17
  },
  camera: {
    width: "100%",
    height: 320,
    borderRadius: 18,
    overflow: "hidden"
  },
  button: {
    backgroundColor: "#0756A8",
    padding: 14,
    borderRadius: 12,
    marginVertical: 5
  },
  buttonText: {
    color: "white",
    fontSize: 17,
    textAlign: "center",
    fontWeight: "bold"
  },
  heading: {
    color: "#64B5F6",
    fontSize: 22,
    fontWeight: "bold",
    marginTop: 22
  },
  input: {
    backgroundColor: "white",
    color: "black",
    padding: 12,
    borderRadius: 10,
    marginVertical: 8
  },
  footer: {
    color: "#64B5F6",
    textAlign: "center",
    marginVertical: 30
  }
});
