// web/src/api/members.js · เรียก api เรื่องสมาชิก
import { request } from "./http.js";

export const listMembers = () => request("GET", "/api/members");
