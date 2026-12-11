import React, { useState } from "react";
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TouchableWithoutFeedback,
  View,
} from "react-native";

import { useAuthContext } from "../auth/useAuthContext";
import DefaultHeader from "../components/DefaultHeader";
import { isOnboardingValid } from "../utils/user";

export default function OnboardingScreen() {
  const { onboard } = useAuthContext();

  const [firstName, onChangeFirstName] = useState("");
  const [email, onChangeEmail] = useState("");
  const [touched, setTouched] = useState(false);

  const canContinue = isOnboardingValid(firstName, email);
  const showError = touched && !canContinue;

  const handleNext = async () => {
    setTouched(true);
    if (!canContinue) return;
    await onboard(firstName, email);
  };

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.container}
      >
        <DefaultHeader />

        <View style={styles.bodyContainer}>
          <Text style={styles.caption}>Let us get to know you...</Text>

          <View style={styles.formContainer}>
            <View>
              <Text style={styles.inputLabel}>Enter First name *</Text>
              <TextInput
                style={styles.inputBox}
                value={firstName}
                onChangeText={onChangeFirstName}
                autoCapitalize="words"
                textContentType="givenName"
                accessibilityLabel="First name"
              />
            </View>

            <View>
              <Text style={styles.inputLabel}>Enter Email *</Text>
              <TextInput
                style={styles.inputBox}
                value={email}
                onChangeText={onChangeEmail}
                textContentType="emailAddress"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                accessibilityLabel="Email"
              />
            </View>

            {showError && (
              <Text style={styles.errorText}>
                Please enter a valid first name and email.
              </Text>
            )}
          </View>
        </View>

        <View style={styles.footer}>
          <Pressable
            onPress={handleNext}
            disabled={!canContinue}
            accessibilityRole="button"
            accessibilityState={{ disabled: !canContinue }}
            style={[styles.button, !canContinue && styles.buttonDisabled]}
          >
            <Text style={styles.buttonText}>Next</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFF",
  },
  bodyContainer: {
    flex: 1,
    padding: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  caption: {
    fontSize: 32,
    textAlign: "center",
    fontFamily: "MarkaziText-Regular",
  },
  formContainer: {
    marginTop: 84,
    gap: 18,
  },
  inputLabel: {
    marginBottom: 6,
    textAlign: "center",
    fontSize: 16,
    fontFamily: "Karla-Medium",
  },
  inputBox: {
    height: 44,
    width: 280,
    paddingHorizontal: 12,
    textAlign: "center",
    fontSize: 18,
    fontFamily: "Karla-Regular",
    borderWidth: 1,
    borderRadius: 8,
    borderColor: "#EDEFEE",
    backgroundColor: "#EDEFEE",
  },
  errorText: {
    maxWidth: 280,
    textAlign: "center",
    color: "#B00020",
    fontFamily: "Karla-Regular",
  },
  footer: {
    padding: 12,
    paddingBottom: 24,
    alignItems: "flex-end",
    backgroundColor: "#EDEFEE",
  },
  button: {
    padding: 10,
    width: 120,
    borderRadius: 50,
    backgroundColor: "#495E57",
  },
  buttonDisabled: {
    opacity: 0.4,
  },
  buttonText: {
    color: "#FFF",
    textAlign: "center",
    fontSize: 16,
    fontFamily: "Karla-Bold",
  },
});
