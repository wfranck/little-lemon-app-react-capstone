import { IMenuType } from "../types/menuType";

export const API_URL =
  "https://raw.githubusercontent.com/Meta-Mobile-Developer-PC/Working-With-Data-API/main/capstone.json";

export const IMAGE_BASE_URL =
  "https://github.com/Meta-Mobile-Developer-PC/Working-With-Data-API/blob/main/images";

export const LOCAL_IMAGE_PREFIX = "local:";

export const MENU_CATEGORIES = ["starters", "mains", "desserts", "drinks"] as const;

export type MenuCategory = (typeof MENU_CATEGORIES)[number];

type ApiMenuItem = {
  name: string;
  description: string;
  price: number | string;
  image: string;
  category: string;
};

const LOCAL_DRINKS: Array<Omit<IMenuType, "id">> = [
  {
    name: "Fresh Lemonade",
    description: "House-made lemonade with fresh lemons and mint.",
    price: "4.00",
    image: `${LOCAL_IMAGE_PREFIX}lemonade`,
    category: "drinks",
  },
  {
    name: "Iced Tea",
    description: "Freshly brewed iced tea served with lemon and ice.",
    price: "3.50",
    image: `${LOCAL_IMAGE_PREFIX}iced-tea`,
    category: "drinks",
  },
];

export function mapApiMenuItem(item: ApiMenuItem, index: number): IMenuType {
  return {
    id: index + 1,
    name: item.name,
    description: item.description,
    price: String(item.price),
    image: `${IMAGE_BASE_URL}/${item.image}?raw=true`,
    category: item.category.toLowerCase(),
  };
}

export function buildMenu(apiItems: ApiMenuItem[]): IMenuType[] {
  const mapped = apiItems.map(mapApiMenuItem);
  let nextId = mapped.length + 1;

  const drinks = LOCAL_DRINKS.map((drink) => ({
    ...drink,
    id: nextId++,
  }));

  return [...mapped, ...drinks];
}
