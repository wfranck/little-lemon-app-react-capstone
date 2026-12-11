import { IPreferences, IUserType } from "../types/userType";
import { isValidEmail } from "./validateEmail";

export const defaultPreferences: IPreferences = {
  orderStatus: false,
  passwordChange: false,
  specialOffers: false,
  newsletter: false,
};

export function createUser(firstName: string, email: string): IUserType {
  const name = firstName.trim();

  return {
    firstName: name,
    lastName: "",
    fullName: name,
    email: email.trim(),
    phoneNumber: "",
    avatar: null,
    preferences: { ...defaultPreferences },
  };
}

export function isOnboardingValid(firstName: string, email: string): boolean {
  return firstName.trim().length > 0 && isValidEmail(email);
}

export function isProfileValid(user: IUserType): boolean {
  return user.firstName.trim().length > 0 && isValidEmail(user.email);
}
