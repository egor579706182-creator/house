export interface Source {
  title: string;
  uri: string;
}

export interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  sources?: Source[];
  isError?: boolean;
}

export interface ChatState {
  messages: Message[];
  isLoading: boolean;
  apiKey: string | null;
}