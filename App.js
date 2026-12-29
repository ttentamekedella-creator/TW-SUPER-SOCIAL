import React, {
  useState,
  useEffect,
  useRef
} from "react";

import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert
} from "react-native";

import {
  CameraView,
  useCameraPermissions
} from "expo-camera";

import * as Speech from "expo-speech";

import {
  StatusBar
} from "expo-status-bar";

export default function App() {

  const [permission, requestPermission] =
    useCameraPermissions();

  const [cameraOn, setCameraOn] =
    useState(false);

  const [voiceOn, setVoiceOn] =
    useState(true);

  const [amharicVoice, setAmharicVoice] =
    useState(null);

  const [voiceStatus, setVoiceStatus] =
    useState("የድምፅ ሲስተም እየተዘጋጀ ነው");

  const [logs, setLogs] =
    useState([]);

  const voiceOnRef = useRef(true);
  const voiceRef = useRef(null);
  const lastMessage = useRef("");
  const lastTime = useRef(0);

  const addLog = (message) => {
    setLogs((old) => [
      message,
      ...old
    ].slice(0, 12));
  };

  const prepareVoice = async () => {
    try {

      const voices =
        await Speech.getAvailableVoicesAsync();

      const voice = voices.find(
        (item) =>
          item.language
            ?.toLowerCase()
            .startsWith("am")
      );

      if (voice) {

        voiceRef.current =
          voice.identifier;

        setAmharicVoice(
          voice.identifier
        );

        setVoiceStatus(
          "የአማርኛ ድምፅ ዝግጁ ነው"
        );

      } else {

        setVoiceStatus(
          "የአማርኛ ድምፅ አልተገኘም"
        );
      }

    } catch (error) {

      setVoiceStatus(
        "የድምፅ ስህተት"
      );

      addLog(String(error));
    }
  };

  const speakAmharic = async (
    message,
    force = false
  ) => {

    try {

      if (!voiceOnRef.current) {
        return;
      }

      const now = Date.now();

      if (
        !force &&
        message === lastMessage.current &&
        now - lastTime.current < 10000
      ) {
        return;
      }

      lastMessage.current = message;
      lastTime.current = now;

      if (!voiceRef.current) {
        await prepareVoice();
      }

      if (!voiceRef.current) {

        addLog(
          "አማርኛ የድምፅ አገልግሎት የለም"
        );

        return;
      }

      await Speech.stop();

      Speech.speak(message, {

        language: "am-ET",

        voice: voiceRef.current,

        rate: 0.85,

        pitch: 1.0,

        volume: 1.0,

        onStart: () => {

          setVoiceStatus(
            "በአማርኛ እየተናገረ ነው"
          );

        },

        onDone: () => {

          setVoiceStatus(
            "የአማርኛ ድምፅ ዝግጁ ነው"
          );

        },

        onError: (error) => {

          addLog(
            "የድምፅ ስህተት: " +
            String(error)
          );

        }
      });

      addLog(message);

    } catch (error) {

      addLog(
        "ስህተት: " +
        String(error)
      );
    }
  };

  useEffect(() => {

    prepareVoice();

    return () => {
      Speech.stop();
    };

  }, []);

  const startCamera = async () => {

    if (!permission?.granted) {

      const result =
        await requestPermission();

      if (!result.granted) {

        Alert.alert(
          "የካሜራ ፈቃድ",
          "የካሜራ ፈቃድ ያስፈልጋል"
        );

        return;
      }
    }

    setCameraOn(true);

    speakAmharic(
      "ካሜራ ተከፍቷል። እኔ ኤ አይ በታከለ ነኝ።",
      true
    );
  };

  const stopCamera = () => {

    setCameraOn(false);

    speakAmharic(
      "ካሜራ ተዘግቷል።",
      true
    );
  };

  const toggleVoice = async () => {

    if (voiceOnRef.current) {

      voiceOnRef.current = false;

      setVoiceOn(false);

      await Speech.stop();

      setVoiceStatus(
        "ድምፅ ተዘግቷል"
      );

    } else {

      voiceOnRef.current = true;

      setVoiceOn(true);

      speakAmharic(
        "የአማርኛ ድምፅ ተከፍቷል።",
        true
      );
    }
  };

  const testVoice = async () => {

    await prepareVoice();

    speakAmharic(
      "ሰላም። እኔ ኤ አይ በታከለ ነኝ። የአማርኛ ድምፄ እየሰራ ነው።",
      true
    );
  };

  return (

    <View style={styles.container}>

      <StatusBar style="light" />

      <View style={styles.header}>

        <Text style={styles.logo}>
          TW AI
        </Text>

        <Text style={styles.title}>
          AI BY TAKELE
        </Text>

        <Text style={styles.subtitle}>
          የአማርኛ ብልጥ ድምፅ ሲስተም
        </Text>

      </View>

      <View style={styles.cameraBox}>

        {cameraOn ? (

          <CameraView
            style={styles.camera}
            facing="back"
          />

        ) : (

          <View style={styles.cameraOff}>

            <Text style={styles.cameraIcon}>
              📷
            </Text>

            <Text style={styles.cameraText}>
              ካሜራ ዝግ ነው
            </Text>

          </View>

        )}

      </View>

      <View style={styles.statusBox}>

        <Text style={styles.statusTitle}>
          የሲስተም ሁኔታ
        </Text>

        <Text style={styles.statusText}>
          {voiceStatus}
        </Text>

      </View>

      <View style={styles.buttons}>

        <TouchableOpacity
          style={styles.primaryButton}
          onPress={
            cameraOn
              ? stopCamera
              : startCamera
          }
        >

          <Text style={styles.buttonText}>

            {cameraOn
              ? "ካሜራ ዝጋ"
              : "ካሜራ ክፈት"}

          </Text>

        </TouchableOpacity>

        <TouchableOpacity
          style={styles.button}
          onPress={testVoice}
        >

          <Text style={styles.buttonText}>
            የአማርኛ ድምፅ ፈትሽ
          </Text>

        </TouchableOpacity>

        <TouchableOpacity
          style={styles.button}
          onPress={toggleVoice}
        >

          <Text style={styles.buttonText}>

            {voiceOn
              ? "ድምፅ አጥፋ"
              : "ድምፅ አብራ"}

          </Text>

        </TouchableOpacity>

      </View>

      <View style={styles.logBox}>

        <Text style={styles.logTitle}>
          የሲስተም መረጃ
        </Text>

        <ScrollView>

          {logs.map((item, index) => (

            <Text
              key={index}
              style={styles.logText}
            >

              • {item}

            </Text>

          ))}

        </ScrollView>

      </View>

      <Text style={styles.footer}>
        AI BY TAKELE © 2026
      </Text>

    </View>
  );
}

const styles = StyleSheet.create({

  container: {

    flex: 1,
    backgroundColor: "#071426",
    padding: 15,
    paddingTop: 45

  },

  header: {

    alignItems: "center",
    marginBottom: 15

  },

  logo: {

    color: "#38BDF8",
    fontSize: 32,
    fontWeight: "bold"

  },

  title: {

    color: "#FFFFFF",
    fontSize: 24,
    fontWeight: "bold"

  },

  subtitle: {

    color: "#CBD5E1",
    fontSize: 15,
    marginTop: 5

  },

  cameraBox: {

    height: 250,
    borderRadius: 18,
    overflow: "hidden",
    backgroundColor: "#111F35",
    borderWidth: 1,
    borderColor: "#38BDF8"

  },

  camera: {

    width: "100%",
    height: "100%"

  },

  cameraOff: {

    flex: 1,
    justifyContent: "center",
    alignItems: "center"

  },

  cameraIcon: {

    fontSize: 55

  },

  cameraText: {

    color: "#FFFFFF",
    fontSize: 18,
    marginTop: 10

  },

  statusBox: {

    backgroundColor: "#132238",
    padding: 12,
    borderRadius: 12,
    marginTop: 12

  },

  statusTitle: {

    color: "#94A3B8",
    fontSize: 14

  },

  statusText: {

    color: "#38BDF8",
    fontSize: 16,
    fontWeight: "bold",
    marginTop: 5

  },

  buttons: {

    marginTop: 10

  },

  primaryButton: {

    backgroundColor: "#0756A8",
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
    marginVertical: 4

  },

  button: {

    backgroundColor: "#1E3A5F",
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
    marginVertical: 4

  },

  buttonText: {

    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "bold"

  },

  logBox: {

    flex: 1,
    backgroundColor: "#111F35",
    marginTop: 12,
    padding: 12,
    borderRadius: 12

  },

  logTitle: {

    color: "#38BDF8",
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 8

  },

  logText: {

    color: "#FFFFFF",
    fontSize: 14,
    marginVertical: 4

  },

  footer: {

    color: "#64748B",
    textAlign: "center",
    fontSize: 12,
    marginTop: 8

  }

});
