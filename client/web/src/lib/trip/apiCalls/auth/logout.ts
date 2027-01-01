import { TRIP_API_ROUTES } from "../../apiRoutes";

export const logout = async (
  baseUrl: string
) => {
  try {
    const response = await fetch(
      baseUrl + TRIP_API_ROUTES.logout(),
      {
        method: "POST",
        credentials: "include",
        cache: "no-store",
        headers: { "Content-Type": "application/json" }
      }
    )

    const res = await response.json()
    if (!response.ok) return {
      ...res
    }

    return { data: res, status: response.status }
  } catch {
    return { success: false, message: "Error occurred while authenticating" }
  }
}