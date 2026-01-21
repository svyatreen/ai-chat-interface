import { create } from 'zustand';

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

interface ChatState {
  messages: Message[];
  isGenerating: boolean;
  addMessage: (message: Message) => void;
  appendToLastMessage: (chunk: string) => void;
  setGenerating: (value: boolean) => void;
  initMockHistory: () => void;
}

export const useChatStore = create<ChatState>((set) => ({
  messages: [],
  isGenerating: false,

  addMessage: (message) =>
    set((state) => ({ messages: [...state.messages, message] })),

  appendToLastMessage: (chunk) =>
    set((state) => {
      const messages = [...state.messages];
      const last = messages[messages.length - 1];
      if (last) {
        messages[messages.length - 1] = { ...last, content: last.content + chunk };
      }
      return { messages };
    }),

  setGenerating: (value) => set({ isGenerating: value }),

  initMockHistory: () => {
    const mockMessages: Message[] = [];
    for (let i = 0; i < 50; i++) {
      mockMessages.push({
        id: `user-${i}`,
        role: 'user',
        content: `Вопрос ${i + 1}: Как работает ${['React', 'TypeScript', 'Zustand', 'виртуализация'][i % 4]}?`,
      });
      mockMessages.push({
        id: `assistant-${i}`,
        role: 'assistant',
        content: generateLongText(500 + Math.random() * 1000),
      });
    }
    set({ messages: mockMessages });
  },
}));

function generateLongText(words: number): string {
  const codeExample = `\`\`\`typescript
const example = () => {
  console.log("Hello World");
  return { data: true };
};
\`\`\``;

  const paragraphs = [
    'Lorem ipsum dolor sit amet, **consectetur adipiscing** elit.',
    'Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.',
    `Пример кода:\n${codeExample}\n`,
    'Ut enim ad minim veniam, quis nostrud **exercitation** ullamco.',
  ];

  let result = '';
  let count = 0;
  while (count < words) {
    result += paragraphs[count % paragraphs.length] + '\n\n';
    count += 10;
  }
  return result;
}
