import { TRIP_API_ROUTES } from "../../apiRoutes";

export interface SignUpBody {
  name: string;
  email: string;
  password: string;
}
export const signup = async (
  baseUrl: string,
  payload: SignUpBody
) => {
  try {
    const url = new URL(baseUrl + TRIP_API_ROUTES.signup())
    const response = await fetch(url.toString(), {
      method: "POST",
      credentials: "include",
      cache: "no-cache",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    })

    const res = await response.json()
    if (!response.ok) return { success: false, message: "Network Error" }

    return { data: res, status: response.status };

  } catch {
    return {
      success: false,
      message: "Error occurred while Signin up",
    };
  }
}