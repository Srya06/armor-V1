import { create } from "zustand"
import { ConversationSession, mockSessions } from "./mock-data"

interface RecordingState {
  isRecording: boolean
  isProcessing: boolean
  transcript: string[]
  liveText: string
  sessions: ConversationSession[]
  activeSessionId: string | null

  startRecording: () => void
  stopRecording: () => void
  setIsRecording: (v: boolean) => void
  setProcessing: (v: boolean) => void
  addTranscriptLine: (line: string) => void
  setLiveText: (text: string) => void
  setActiveSession: (id: string) => void
  clearTranscript: () => void
  addSession: (session: ConversationSession) => void
}

export const useArmorStore = create<RecordingState>((set) => ({
  isRecording: false,
  isProcessing: false,
  transcript: [],
  liveText: "",
  sessions: mockSessions,
  activeSessionId: null,

  startRecording: () => set({ isRecording: true, transcript: [], liveText: "" }),
  stopRecording: () => set({ isRecording: false }),
  setIsRecording: (v) => set({ isRecording: v }),
  setProcessing: (v) => set({ isProcessing: v }),
  addTranscriptLine: (line) =>
    set((state) => ({ transcript: [...state.transcript, line] })),
  setLiveText: (text) => set({ liveText: text }),
  setActiveSession: (id) => set({ activeSessionId: id }),
  clearTranscript: () => set({ transcript: [], liveText: "" }),
  addSession: (session) =>
    set((state) => ({ sessions: [session, ...state.sessions] })),
}))

