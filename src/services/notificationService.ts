import { RegisterDeviceDto } from "../types/globaltypes/notificationTypes";
import { api } from "../auth/auth.client";


export async function registerDevice(dto: RegisterDeviceDto) {
  return await api.post("/notifications/devices/register", dto);
}

export async function unregisterDevice(deviceId: string) {
  await api.delete(`/notifications/devices/${deviceId}`);
}