import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import FontAwesome5 from "@expo/vector-icons/FontAwesome5";
import debounce from "lodash.debounce";

import Avatar from "../components/Avatar";
import DefaultHeader from "../components/DefaultHeader";
import MenuItem from "../components/MenuItem";
import ToggleButton from "../components/ToggleButton";
import { useAuthContext } from "../auth/useAuthContext";
import {
  createTable,
  filterByQueryAndCategories,
  getMenuItems,
  insertMenuItems,
} from "../database";
import { IMenuType } from "../types/menuType";
import { RootStackParamList } from "../types/navigation";
import {
  API_URL,
  buildMenu,
  MENU_CATEGORIES,
  MenuCategory,
} from "../utils/menu";
import useUpdateEffect from "../utils/useUpdateEffect";

type Props = NativeStackScreenProps<RootStackParamList, "Home">;

export default function HomeScreen({ navigation }: Props) {
  const { user } = useAuthContext();

  const [data, setData] = useState<IMenuType[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<MenuCategory[]>([]);

  const getMenu = useCallback(async () => {
    setLoading(true);
    try {
      await createTable();

      let menuItems = await getMenuItems();

      if (!menuItems.length) {
        let apiItems: Parameters<typeof buildMenu>[0] = [];

        try {
          const response = await fetch(API_URL);
          const json = await response.json();
          apiItems = json.menu ?? [];
        } catch (error) {
          console.error(error);
        }

        menuItems = buildMenu(apiItems);
        await insertMenuItems(menuItems);
      }

      setData(menuItems);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    getMenu();
  }, [getMenu]);

  useUpdateEffect(() => {
    (async () => {
      try {
        setData(await filterByQueryAndCategories(query, filters));
      } catch (error) {
        console.error(error);
      }
    })();
  }, [filters, query]);

  const lookup = useCallback((value: string) => {
    setQuery(value.trim());
  }, []);

  const debouncedLookup = useMemo(
    () => debounce(lookup, 500),
    [lookup]
  );

  useEffect(() => () => debouncedLookup.cancel(), [debouncedLookup]);

  const handleSearchChange = (text: string) => {
    setSearch(text);
    debouncedLookup(text);
  };

  const handleFiltersChange = (value: MenuCategory) => {
    setFilters((prev) =>
      prev.includes(value)
        ? prev.filter((item) => item !== value)
        : [...prev, value]
    );
  };

  const ListHeader = () => (
    <View style={styles.headerContainer}>
      <Text style={styles.headerText}>Order for delivery!</Text>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.headerScroll}
      >
        {MENU_CATEGORIES.map((option) => (
          <ToggleButton
            key={option}
            isActive={filters.includes(option)}
            label={option}
            onClick={() => handleFiltersChange(option)}
          />
        ))}
      </ScrollView>
    </View>
  );

  return (
    <View style={styles.container}>
      <DefaultHeader
        rightActions={
          <Pressable
            onPress={() => navigation.navigate("Profile")}
            accessibilityRole="button"
            accessibilityLabel="Open profile"
          >
            <Avatar
              src={user?.avatar ?? null}
              alt={user?.fullName || user?.firstName || ""}
              size={42}
            />
          </Pressable>
        }
      />

      <View style={styles.hero}>
        <Text style={styles.heroTitle}>Little Lemon</Text>
        <Text style={styles.heroSubtitle}>Chicago</Text>

        <View style={styles.heroContent}>
          <Text style={styles.contentText}>
            We are a family owned Mediterranean restaurant, focused on
            traditional recipes served with a modern twist.
          </Text>

          <Image
            source={require("../assets/images/hero.png")}
            style={styles.contentImage}
          />
        </View>

        <View style={styles.inputContainer}>
          <FontAwesome5 name="search" size={20} color="#333333" />
          <TextInput
            value={search}
            onChangeText={handleSearchChange}
            placeholder="Search menu"
            placeholderTextColor="#495E57"
            accessibilityLabel="Search the menu"
            style={styles.inputBox}
          />
        </View>
      </View>

      {loading ? (
        <ActivityIndicator
          style={styles.loader}
          size="large"
          color="#495E57"
        />
      ) : (
        <FlatList
          data={data}
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item }) => <MenuItem item={item} />}
          ListHeaderComponent={ListHeader}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No data available</Text>
            </View>
          }
          contentContainerStyle={styles.listContent}
          keyboardShouldPersistTaps="handled"
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFF",
  },
  hero: {
    padding: 16,
    backgroundColor: "#495E57",
  },
  heroTitle: {
    color: "#F4CE14",
    fontSize: 52,
    lineHeight: 52,
    fontFamily: "MarkaziText-Medium",
  },
  heroSubtitle: {
    color: "#EDEFEE",
    fontSize: 36,
    lineHeight: 36,
    fontFamily: "MarkaziText-Regular",
  },
  heroContent: {
    marginBottom: 32,
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: 12,
  },
  contentText: {
    flex: 1,
    color: "#EDEFEE",
    fontSize: 16,
    fontFamily: "Karla-Medium",
  },
  contentImage: {
    width: 120,
    height: 120,
    borderRadius: 8,
    resizeMode: "cover",
    backgroundColor: "#F4CE14",
  },
  inputContainer: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 50,
    backgroundColor: "#EDEFEE",
  },
  inputBox: {
    flex: 1,
    marginLeft: 8,
    fontSize: 18,
    fontFamily: "Karla-Regular",
    color: "#333333",
  },
  loader: {
    marginTop: 32,
  },
  listContent: {
    paddingHorizontal: 16,
  },
  headerContainer: {
    paddingVertical: 24,
    borderBottomWidth: 1,
    borderBottomColor: "#CCC",
  },
  headerText: {
    marginBottom: 12,
    fontSize: 20,
    fontFamily: "Karla-ExtraBold",
    textTransform: "uppercase",
  },
  headerScroll: {
    flexDirection: "row",
    gap: 16,
  },
  separator: {
    height: 1,
    width: "100%",
    backgroundColor: "#CCC",
  },
  emptyContainer: {
    paddingVertical: 32,
  },
  emptyText: {
    color: "#495E57",
    textAlign: "center",
    fontSize: 18,
    fontFamily: "Karla-Medium",
  },
});
