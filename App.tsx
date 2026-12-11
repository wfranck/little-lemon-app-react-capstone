import React, { useCallback, useEffect, useMemo, useReducer, useState } from "react";
import { StyleSheet } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import {
  SafeAreaProvider,
  SafeAreaView,
} from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFonts } from "expo-font";
import * as SplashScreen from "expo-splash-screen";

import { AuthContext, AuthContextType } from "./auth/AuthContext";
import { IUserType } from "./types/userType";
import { RootStackParamList } from "./types/navigation";
import { createUser } from "./utils/user";
import Splash from "./screens/Splash";
import OnboardingScreen from "./screens/Onboarding";
import HomeScreen from "./screens/Home";
import ProfileScreen from "./screens/Profile";

const Stack = createNativeStackNavigator<RootStackParamList>();

const USER_KEY = "user";

SplashScreen.preventAutoHideAsync().catch(() => {});

type State = {
  isLoading: boolean;
  isOnboardingCompleted: boolean;
};

type Action = { type: "onboard"; isOnboardingCompleted: boolean };

const initialState: State = {
  isLoading: true,
  isOnboardingCompleted: false,
};

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "onboard":
      return {
        ...state,
        isLoading: false,
        isOnboardingCompleted: action.isOnboardingCompleted,
      };
    default:
      return state;
  }
}

export default function App() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const [user, setUser] = useState<IUserType | null>(null);

  const [loaded, error] = useFonts({
    "Karla-Regular": require("./assets/fonts/Karla-Regular.ttf"),
    "Karla-Medium": require("./assets/fonts/Karla-Medium.ttf"),
    "Karla-Bold": require("./assets/fonts/Karla-Bold.ttf"),
    "Karla-ExtraBold": require("./assets/fonts/Karla-ExtraBold.ttf"),
    "MarkaziText-Regular": require("./assets/fonts/MarkaziText-Regular.ttf"),
    "MarkaziText-Medium": require("./assets/fonts/MarkaziText-Medium.ttf"),
  });

  const checkOnboardingStatus = useCallback(async () => {
    try {
      const value = await AsyncStorage.getItem(USER_KEY);

      if (value) {
        setUser(JSON.parse(value) as IUserType);
        dispatch({ type: "onboard", isOnboardingCompleted: true });
      } else {
        setUser(null);
        dispatch({ type: "onboard", isOnboardingCompleted: false });
      }
    } catch (err) {
      console.error(err);
      dispatch({ type: "onboard", isOnboardingCompleted: false });
    }
  }, []);

  useEffect(() => {
    checkOnboardingStatus();
  }, [checkOnboardingStatus]);

  useEffect(() => {
    if (error) throw error;
  }, [error]);

  useEffect(() => {
    if (loaded && !state.isLoading) {
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [loaded, state.isLoading]);

  const authContextValue = useMemo<AuthContextType>(
    () => ({
      user,
      onboard: async (firstName: string, email: string) => {
        const data = createUser(firstName, email);
        await AsyncStorage.setItem(USER_KEY, JSON.stringify(data));
        setUser(data);
        dispatch({ type: "onboard", isOnboardingCompleted: true });
      },
      update: async (data: IUserType) => {
        await AsyncStorage.setItem(USER_KEY, JSON.stringify(data));
        setUser(data);
      },
      logout: async () => {
        try {
          await AsyncStorage.clear();
        } catch (err) {
          console.error(err);
        } finally {
          setUser(null);
          dispatch({ type: "onboard", isOnboardingCompleted: false });
        }
      },
    }),
    [user]
  );

  if (!loaded || state.isLoading) {
    return <Splash />;
  }

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
        <AuthContext.Provider value={authContextValue}>
          <NavigationContainer>
            <Stack.Navigator screenOptions={{ headerShown: false }}>
              {state.isOnboardingCompleted ? (
                <>
                  <Stack.Screen name="Home" component={HomeScreen} />
                  <Stack.Screen name="Profile" component={ProfileScreen} />
                </>
              ) : (
                <Stack.Screen
                  name="Onboarding"
                  component={OnboardingScreen}
                />
              )}
            </Stack.Navigator>
          </NavigationContainer>
        </AuthContext.Provider>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFF",
  },
});
