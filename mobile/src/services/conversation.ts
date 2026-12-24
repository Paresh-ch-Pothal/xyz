import type { Message } from '../crypto/message'

export type Conversation = { person: string; messages: Message[] }

/**
 * Groups the messages you received by sender.
 * Messages are oldest first; the conversation with the newest message comes first.
 * Anything you sent yourself is ignored.
 */
export function groupConversations(messages: Message[], myName: string): Conversation[] {
    const groups = new Map<string, Message[]>()
    for (const m of messages) {
        if (m.senderId === myName) continue
        const list = groups.get(m.senderId) ?? []
        list.push(m)
        groups.set(m.senderId, list)
    }
    const conversations = [...groups].map(([person, list]) => ({
        person,
        messages: list.sort((a, b) => a.sentAt.localeCompare(b.sentAt)),
    }))
    return conversations.sort((a, b) =>
        b.messages[b.messages.length - 1].sentAt.localeCompare(a.messages[a.messages.length - 1].sentAt),
    )
}