export interface IPreferences {
  orderStatus: boolean;
  passwordChange: boolean;
  specialOffers: boolean;
  newsletter: boolean;
}

export interface IUserType {
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  phoneNumber: string;
  avatar: string | null;
  preferences: IPreferences;
}
