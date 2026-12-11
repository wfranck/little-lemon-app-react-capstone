import React from "react";
import { Image, ImageSourcePropType, StyleSheet, Text, View } from "react-native";

import { IMenuType } from "../types/menuType";
import { LOCAL_IMAGE_PREFIX } from "../utils/menu";

const LOCAL_IMAGES: Record<string, ImageSourcePropType> = {
  [`${LOCAL_IMAGE_PREFIX}lemonade`]: require("../assets/images/lemonade.jpg"),
  [`${LOCAL_IMAGE_PREFIX}iced-tea`]: require("../assets/images/iced-tea.jpg"),
};

function resolveSource(image: string): ImageSourcePropType {
  return LOCAL_IMAGES[image] ?? { uri: image };
}

export default function MenuItem({ item }: { item: IMenuType }) {
  return (
    <View style={styles.container}>
      <View style={styles.textContainer}>
        <Text style={styles.name}>{item.name}</Text>
        <Text style={styles.description} numberOfLines={2}>
          {item.description}
        </Text>
        <Text style={styles.price}>${item.price}</Text>
      </View>

      <Image source={resolveSource(item.image)} style={styles.image} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 18,
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: 12,
  },
  textContainer: {
    flex: 1,
    gap: 8,
  },
  name: {
    color: "#333333",
    fontSize: 18,
    fontFamily: "Karla-Bold",
  },
  description: {
    color: "#495E57",
    fontSize: 16,
    fontFamily: "Karla-Regular",
  },
  price: {
    color: "#495E57",
    fontSize: 18,
    fontFamily: "Karla-Medium",
  },
  image: {
    width: 84,
    height: 84,
    borderRadius: 8,
    resizeMode: "cover",
    backgroundColor: "#F4CE14",
  },
});
