import TripApi from "./trip/TripApi";


const baseUrl = typeof window !== "undefined" ? "" : process.env.BASE_URL ?? "";

export const tripApi = new TripApi(baseUrl);