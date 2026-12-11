import React, { useEffect, useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import * as ImagePicker from "expo-image-picker";
import Checkbox from "expo-checkbox";
import Ionicons from "@expo/vector-icons/Ionicons";

import Avatar from "../components/Avatar";
import Button from "../components/Button";
import DefaultHeader from "../components/DefaultHeader";
import { useAuthContext } from "../auth/useAuthContext";
import { IPreferences, IUserType } from "../types/userType";
import { RootStackParamList } from "../types/navigation";
import { defaultPreferences, isProfileValid } from "../utils/user";

type Props = NativeStackScreenProps<RootStackParamList, "Profile">;

const EMPTY_PREFERENCES: IPreferences = { ...defaultPreferences };

export default function ProfileScreen({ navigation }: Props) {
  const { user, update, logout } = useAuthContext();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [avatar, setAvatar] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [preferences, setPreferences] =
    useState<IPreferences>(EMPTY_PREFERENCES);

  const syncFromUser = () => {
    setFirstName(user?.firstName ?? "");
    setLastName(user?.lastName ?? "");
    setAvatar(user?.avatar ?? null);
    setEmail(user?.email ?? "");
    setPhone(user?.phoneNumber ?? "");
    setPreferences(user?.preferences ?? EMPTY_PREFERENCES);
  };

  useEffect(syncFromUser, [user]);

  const handlePickImage = async () => {
    const permission =
      await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      Alert.alert("Permission to access photos is required!");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });

    if (!result.canceled) {
      setAvatar(result.assets[0].uri);
    }
  };

  const handleCheckboxChange = (key: keyof IPreferences) => {
    setPreferences((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSave = async () => {
    const data: IUserType = {
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      fullName: `${firstName.trim()} ${lastName.trim()}`.trim(),
      email: email.trim(),
      phoneNumber: phone.trim(),
      avatar,
      preferences,
    };

    if (!isProfileValid(data)) {
      Alert.alert("Error", "Please enter a first name and a valid email.");
      return;
    }

    await update(data);
    Alert.alert("Success", "Changes have been saved");
    navigation.goBack();
  };

  const handleDiscard = () => {
    syncFromUser();
    Alert.alert("Success", "Changes have been discarded");
  };

  const checkboxRows: Array<{ key: keyof IPreferences; label: string }> = [
    { key: "orderStatus", label: "Order statuses" },
    { key: "passwordChange", label: "Password changes" },
    { key: "specialOffers", label: "Special offers" },
    { key: "newsletter", label: "Newsletter" },
  ];

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.container}
    >
      <DefaultHeader
        leftActions={
          <Pressable
            onPress={() => navigation.goBack()}
            accessibilityRole="button"
            accessibilityLabel="Go back"
            style={styles.backButton}
          >
            <Ionicons name="arrow-back-outline" size={24} color="#FFF" />
          </Pressable>
        }
        rightActions={
          <Avatar
            src={user?.avatar ?? null}
            alt={user?.fullName || user?.firstName || ""}
            size={42}
          />
        }
      />

      <ScrollView
        style={styles.bodyContainer}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.formContainer}>
          <Text style={styles.caption}>Personal information</Text>

          <View>
            <Text style={styles.inputLabel}>Avatar</Text>
            <View style={styles.avatarField}>
              <Avatar
                src={avatar}
                alt={user?.fullName || firstName}
                size={72}
              />
              <Button
                variant="contained"
                label="Change"
                onClick={handlePickImage}
              />
              <Button
                variant="outlined"
                label="Remove"
                onClick={() => setAvatar(null)}
              />
            </View>
          </View>

          <View>
            <Text style={styles.inputLabel}>First name *</Text>
            <TextInput
              style={styles.inputBox}
              value={firstName}
              onChangeText={setFirstName}
              autoCapitalize="words"
            />
          </View>

          <View>
            <Text style={styles.inputLabel}>Last name</Text>
            <TextInput
              style={styles.inputBox}
              value={lastName}
              onChangeText={setLastName}
              autoCapitalize="words"
            />
          </View>

          <View>
            <Text style={styles.inputLabel}>Email *</Text>
            <TextInput
              style={styles.inputBox}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>

          <View>
            <Text style={styles.inputLabel}>Phone number</Text>
            <TextInput
              style={styles.inputBox}
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
            />
          </View>
        </View>

        <View style={styles.checkContainer}>
          <Text style={styles.caption}>Email notifications</Text>

          {checkboxRows.map(({ key, label }) => (
            <View key={key} style={styles.checkbox}>
              <Checkbox
                value={preferences[key]}
                onValueChange={() => handleCheckboxChange(key)}
                color="#495E57"
              />
              <Text style={styles.checkboxText}>{label}</Text>
            </View>
          ))}
        </View>

        <Pressable
          onPress={logout}
          accessibilityRole="button"
          style={styles.logoutButton}
        >
          <Text style={styles.logoutText}>Log out</Text>
        </Pressable>

        <View style={styles.actions}>
          <Button
            variant="outlined"
            label="Discard changes"
            onClick={handleDiscard}
          />
          <Button
            variant="contained"
            label="Save changes"
            onClick={handleSave}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFF",
  },
  backButton: {
    padding: 6,
    borderRadius: 50,
    backgroundColor: "#495E57",
  },
  bodyContainer: {
    flex: 1,
    padding: 12,
  },
  caption: {
    fontSize: 18,
    fontFamily: "Karla-ExtraBold",
  },
  formContainer: {
    marginTop: 6,
    gap: 18,
  },
  inputLabel: {
    marginBottom: 6,
    fontSize: 14,
    fontFamily: "Karla-Medium",
  },
  inputBox: {
    paddingVertical: 8,
    paddingHorizontal: 8,
    fontSize: 18,
    fontFamily: "Karla-Regular",
    borderWidth: 1,
    borderRadius: 8,
    borderColor: "#EDEFEE",
    backgroundColor: "#EDEFEE",
  },
  avatarField: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  checkContainer: {
    marginTop: 24,
    gap: 18,
  },
  checkbox: {
    flexDirection: "row",
    alignItems: "center",
  },
  checkboxText: {
    marginLeft: 10,
    fontSize: 14,
    fontFamily: "Karla-Medium",
  },
  logoutButton: {
    padding: 10,
    marginTop: 32,
    borderRadius: 8,
    backgroundColor: "#F4CE14",
  },
  logoutText: {
    color: "#333333",
    textAlign: "center",
    fontSize: 16,
    fontFamily: "Karla-ExtraBold",
  },
  actions: {
    paddingVertical: 32,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 20,
  },
});
