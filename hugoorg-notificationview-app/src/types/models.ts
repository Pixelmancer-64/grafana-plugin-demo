export enum Channel {
  Email = "email",
  Sms = "sms",
  Push = "push",
  Whatsapp = "whatsapp",
  Webhook = "webhook",
}

export interface User {
  userId: string;
  fullName?: string;
  email?: string;
  role?: string;
  channels: Channel[];
}
