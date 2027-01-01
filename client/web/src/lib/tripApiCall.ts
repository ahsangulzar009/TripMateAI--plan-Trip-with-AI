import TripApi from "./trip/TripApi";


const baseUrl = process.env.NEXT_PUBLIC_BASE_URL ?? "";

export const tripApi = new TripApi(baseUrl);