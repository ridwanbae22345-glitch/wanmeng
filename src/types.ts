export type ControlMode = 'manual' | 'variasi1' | 'variasi2';

export interface RelayState {
  id: number;
  name: string;
  pin: string;
  isOn: boolean;
}

export type LogCategory = 'system' | 'manual' | 'sensor' | 'voice' | 'variasi' | 'telegram';

export interface ActivityLog {
  id: string;
  timestamp: string;
  category: LogCategory;
  message: string;
}

export interface SmartHomeConfig {
  wifiSsid: string;
  wifiPass: string;
  botToken: string;
  chatId: string;
}
