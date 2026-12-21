import { expect, it } from 'vitest'
import type { Message } from '../crypto/message'
import { groupConversations } from './conversation'

const msg = (id: string, from: string, to: string, at: string): Message => ({
    messageId: id, senderId: from, recipientId: to, text: id, sentAt: at,
})

it('groups received messages by sender and ignores sent ones', () => {
    const list = [
        msg('1', 'rahul', 'amit', '2026-12-01T10:00:00Z'),
        msg('3', 'priya', 'amit', '2026-12-03T10:00:00Z'),
        msg('2', 'rahul', 'amit', '2026-12-02T10:00:00Z'),
        msg('4', 'amit', 'rahul', '2026-12-04T10:00:00Z'),
    ]
    const result = groupConversations(list, 'amit')
    expect(result.map((c) => c.person)).toEqual(['priya', 'rahul'])
    expect(result[1].messages.map((m) => m.messageId)).toEqual(['1', '2'])
})