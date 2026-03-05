export type MessageType =
  | { type: 'ADD_TO_HISTORY'; text: string }
  | { type: 'GET_HISTORY' }
  | { type: 'CLEAR_HISTORY' }
  | { type: 'CLIPBOARD_CHANGED'; text: string }
  | { type: 'READ_CLIPBOARD' }

export interface HistoryItem {
  text: string
  timestamp: number
}

export interface HistoryResponse {
  history: HistoryItem[]
}

export function sendMessage(msg: MessageType): Promise<unknown> {
  return chrome.runtime.sendMessage(msg)
}
