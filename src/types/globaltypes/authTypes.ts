import { components, paths  } from "@/src/openApi";

export type LoginResponse = components["schemas"]["AuthResponseDto"];

export type DeleteAccountDto = components["schemas"]["DeleteAccountDto"]

export type RegisterResponse = components["schemas"]["AuthResponseDto"];

export type User = components["schemas"]["UserDto"];

export type UserProvider = 'Local' | 'Google' | 'None'

export type TokenPair = {
  accessToken: string;
  refreshToken: string;
  sessionId: string;
};

export type AuthState = {
  user: User | null;
  accessToken: string | null;
  sessionId: string | null;
  isBootstrapping: boolean;
  loading: boolean;
  provider: UserProvider
};



export interface AuthContextValue extends AuthState {
  setState: React.Dispatch<React.SetStateAction<AuthState>>;
}
