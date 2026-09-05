import API from "./api";

export const getDashboard =
  () => API.get("/analytics/dashboard");

export const getWeekly =
  () => API.get("/analytics/weekly");

export const getMonthly =
  () => API.get("/analytics/monthly");