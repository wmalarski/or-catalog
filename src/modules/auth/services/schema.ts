import * as v from "valibot";

export const loginSchema = v.object({
  username: v.string(),
  password: v.string(),
});

export const loginResponseSchema = v.object({
  id: v.number(),
  username: v.string(),
  email: v.string(),
  firstName: v.string(),
  lastName: v.string(),
  gender: v.string(),
  image: v.string(),
  accessToken: v.string(),
  refreshToken: v.string(),
});

const addressSchema = v.object({
  address: v.string(),
  city: v.string(),
  state: v.string(),
  stateCode: v.string(),
  postalCode: v.string(),
  coordinates: v.object({
    lat: v.number(),
    lng: v.number(),
  }),
  country: v.string(),
});

export const authMeResponseSchema = v.object({
  id: v.number(),
  firstName: v.string(),
  lastName: v.string(),
  maidenName: v.string(),
  age: v.number(),
  gender: v.string(),
  email: v.string(),
  phone: v.string(),
  username: v.string(),
  password: v.string(),
  birthDate: v.string(),
  image: v.string(),
  bloodGroup: v.string(),
  height: v.number(),
  weight: v.number(),
  eyeColor: v.string(),
  hair: v.object({
    color: v.string(),
    type: v.string(),
  }),
  ip: v.string(),
  address: addressSchema,
  macAddress: v.string(),
  university: v.string(),
  bank: v.object({
    cardExpire: v.string(),
    cardNumber: v.string(),
    cardType: v.string(),
    currency: v.string(),
    iban: v.string(),
  }),
  company: v.object({
    department: v.string(),
    name: v.string(),
    title: v.string(),
    address: addressSchema,
  }),
  ein: v.string(),
  ssn: v.string(),
  userAgent: v.string(),
  crypto: v.object({
    coin: v.string(),
    wallet: v.string(),
    network: v.string(),
  }),
  role: v.string(),
});

export type LoginArgs = v.InferOutput<typeof loginSchema>;
/** @public */
export type LoginResponse = v.InferOutput<typeof loginResponseSchema>;
/** @public */
export type AuthMeResponse = v.InferOutput<typeof authMeResponseSchema>;
