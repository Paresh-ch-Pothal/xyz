import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Alert, BackHandler, FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native'
import type { Message } from '../crypto/message'
import { groupConversations, type Conversation } from '../services/conversation'
import { deleteMessage, listMessages, type Keys } from '../services/vault.services'
import { colors } from '../theme'
import { ErrorText, PageLoader } from '../ui/components'
import { IconButton } from '../ui/icons'

type Props = { userId: string; myName: string; keys: Keys }

const shortTime = (iso: string) => {
    const date = new Date(iso)
    return date.toDateString() === new Date().toDateString()
        ? date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        : date.toLocaleDateString([], { day: 'numeric', month: 'short' })
}
const dayLabel = (iso: string) =>
    new Date(iso).toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' })

function Avatar({ name }: { name: string }) {
    return (
        <View style={styles.avatar}>
            <Text style={styles.avatarText}>{name[0]?.toUpperCase()}</Text>
        </View>
    )
}

type BarProps = {
    searching: boolean
    onSearching: (on: boolean) => void
    query: string
    onQuery: (text: string) => void
    placeholder: string
    children: ReactNode // the normal bar: title or back button + name
}

/** A top bar with a search icon. Tapping the icon turns the bar into a search box. */
function Bar({ searching, onSearching, query, onQuery, placeholder, children }: BarProps) {
    if (searching) {
        return (
            <View style={styles.bar}>
                <IconButton name="arrow-back" label="Close search" onPress={() => { onQuery(''); onSearching(false) }} />
                <TextInput
                    autoFocus
                    style={styles.searchInput}
                    placeholder={placeholder}
                    placeholderTextColor="#8AA19C"
                    value={query}
                    onChangeText={onQuery}
                />
                {query !== '' && <IconButton name="close" label="Clear search" onPress={() => onQuery('')} />}
            </View>
        )
    }
    return (
        <View style={styles.bar}>
            {children}
            <IconButton name="search" label="Search" onPress={() => onSearching(true)} />
        </View>
    )
}

function Bubble({ message, onDelete }: { message: Message; onDelete: () => void }) {
    const [open, setOpen] = useState(false)
    const long = message.text.length > 300
    return (
        <View style={styles.bubbleRow}>
            <View style={styles.bubble}>
                <Text style={styles.bubbleText} numberOfLines={long && !open ? 6 : undefined}>{message.text}</Text>
                {long && (
                    <Pressable accessibilityRole="button" onPress={() => setOpen(!open)}>
                        <Text style={styles.link}>{open ? 'Show less' : 'Show more'}</Text>
                    </Pressable>
                )}
                <Text style={styles.time}>{new Date(message.sentAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</Text>
            </View>
            <Pressable accessibilityRole="button" hitSlop={8} onPress={onDelete}>
                <Text style={styles.delete}>Delete</Text>
            </Pressable>
        </View>
    )
}

type Item = { id: string; day?: string; message?: Message }

function ConversationView(p: { convo: Conversation; onBack: () => void; onDelete: (m: Message) => void }) {
    const [searching, setSearching] = useState(false)
    const [search, setSearch] = useState('')
    const list = useRef<FlatList<Item>>(null)
    const query = search.trim().toLowerCase()

    // The phone's back button closes the search first
    useEffect(() => {
        if (!searching) return
        const sub = BackHandler.addEventListener('hardwareBackPress', () => {
            setSearch('')
            setSearching(false)
            return true
        })
        return () => sub.remove()
    }, [searching])

    const items = useMemo(() => {
        const out: Item[] = []
        let lastDay = ''
        for (const m of p.convo.messages.filter((x) => x.text.toLowerCase().includes(query))) {
            const day = dayLabel(m.sentAt)
            if (day !== lastDay) out.push({ id: `day-${m.messageId}`, day })
            lastDay = day
            out.push({ id: `${m.senderId}-${m.messageId}`, message: m })
        }
        return out
    }, [p.convo.messages, query])

    return (
        <View style={styles.flex}>
            <Bar searching={searching} onSearching={setSearching} query={search} onQuery={setSearch}
                placeholder="Search in this chat">
                <IconButton name="arrow-back" label="Back to all chats" onPress={p.onBack} />
                <Avatar name={p.convo.person} />
                <Text style={[styles.name, styles.flex]}>@{p.convo.person}</Text>
            </Bar>
            <FlatList
                ref={list}
                style={styles.flex}
                contentContainerStyle={styles.chat}
                data={items}
                keyExtractor={(i) => i.id}
                onContentSizeChange={() => { if (!query) list.current?.scrollToEnd({ animated: false }) }}
                ListEmptyComponent={<Text style={styles.empty}>No messages found.</Text>}
                renderItem={({ item }) =>
                    item.day ? (
                        <Text style={styles.day}>{item.day}</Text>
                    ) : (
                        <Bubble message={item.message!} onDelete={() => p.onDelete(item.message!)} />
                    )
                }
            />
        </View>
    )
}

/** Messages you unlocked, grouped by who sent them, like a chat app. */
export function VaultScreen({ userId, myName, keys }: Props) {
    const [messages, setMessages] = useState<Message[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [searching, setSearching] = useState(false)
    const [search, setSearch] = useState('')
    const [selected, setSelected] = useState('')

    useEffect(() => {
        listMessages(userId, keys)
            .then(setMessages)
            .catch(() => setError('Cannot open the vault'))
            .finally(() => setLoading(false))
    }, [userId, keys])

    // The phone's back button: close the open chat, or close the search
    useEffect(() => {
        if (!selected && !searching) return
        const sub = BackHandler.addEventListener('hardwareBackPress', () => {
            if (selected) {
                setSelected('')
            } else {
                setSearch('')
                setSearching(false)
            }
            return true
        })
        return () => sub.remove()
    }, [selected, searching])

    const conversations = useMemo(() => groupConversations(messages, myName), [messages, myName])
    const query = search.trim().toLowerCase()
    const matches = (m: Message) => m.text.toLowerCase().includes(query)
    const visible = conversations.filter((c) => !query || c.person.includes(query) || c.messages.some(matches))
    const current = conversations.find((c) => c.person === selected)

    function remove(message: Message) {
        Alert.alert('Delete this message?', 'It is removed from this phone only.', [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Delete',
                style: 'destructive',
                onPress: async () => {
                    try {
                        await deleteMessage(userId, message)
                        setMessages((list) => list.filter((m) => m !== message))
                    } catch {
                        setError('Could not delete the message')
                    }
                },
            },
        ])
    }

    if (loading) return <PageLoader />
    if (error) return <View style={styles.pad}><ErrorText message={error} /></View>
    if (current) return <ConversationView key={current.person} convo={current} onBack={() => setSelected('')} onDelete={remove} />

    return (
        <View style={styles.flex}>
            <Bar searching={searching} onSearching={setSearching} query={search} onQuery={setSearch}
                placeholder="Search people or messages">
                <Text style={[styles.title, styles.flex]}>Saved messages</Text>
            </Bar>
            <FlatList
                style={styles.flex}
                data={visible}
                keyExtractor={(c) => c.person}
                ListEmptyComponent={
                    <Text style={[styles.muted, styles.pad]}>
                        {conversations.length === 0
                            ? 'No saved messages yet. Messages you unlock in Read will appear here, grouped by sender.'
                            : 'Nothing found.'}
                    </Text>
                }
                renderItem={({ item: c }) => {
                    const hit = query ? [...c.messages].reverse().find(matches) : undefined
                    const preview = hit ?? c.messages[c.messages.length - 1]
                    return (
                        <Pressable accessibilityRole="button" style={styles.row} onPress={() => setSelected(c.person)}>
                            <Avatar name={c.person} />
                            <View style={styles.flex}>
                                <View style={styles.rowTop}>
                                    <Text style={styles.name}>@{c.person}</Text>
                                    <Text style={styles.muted}>{shortTime(preview.sentAt)}</Text>
                                </View>
                                <Text style={styles.muted} numberOfLines={1}>{preview.text}</Text>
                            </View>
                        </Pressable>
                    )
                }}
            />
        </View>
    )
}

const styles = StyleSheet.create({
    flex: { flex: 1 },
    pad: { padding: 20 },
    bar: {
        flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 60, paddingHorizontal: 8,
        backgroundColor: colors.white, borderBottomWidth: 1, borderBottomColor: colors.line,
    },
    title: { fontSize: 20, fontWeight: '700', color: colors.text, paddingLeft: 8 },
    searchInput: { flex: 1, fontSize: 17, color: colors.text, paddingVertical: 8 },
    muted: { fontSize: 15, color: colors.muted },
    row: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, paddingHorizontal: 16, borderBottomWidth: 1, borderBottomColor: colors.line, backgroundColor: colors.white },
    rowTop: { flexDirection: 'row', justifyContent: 'space-between' },
    avatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.brand, alignItems: 'center', justifyContent: 'center' },
    avatarText: { color: colors.white, fontWeight: '700', fontSize: 18 },
    name: { fontSize: 17, fontWeight: '700', color: colors.text },
    chat: { padding: 12, gap: 8 },
    day: { alignSelf: 'center', backgroundColor: colors.white, color: colors.muted, fontSize: 12, paddingVertical: 4, paddingHorizontal: 12, borderRadius: 12, overflow: 'hidden', marginVertical: 6 },
    empty: { textAlign: 'center', color: colors.muted, padding: 16 },
    bubbleRow: { alignItems: 'flex-start', gap: 2 },
    bubble: { maxWidth: '85%', backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line, borderRadius: 16, paddingVertical: 8, paddingHorizontal: 12 },
    bubbleText: { fontSize: 16, color: colors.text },
    link: { color: colors.brand, textDecorationLine: 'underline', marginTop: 4 },
    time: { fontSize: 11, color: colors.muted, textAlign: 'right', marginTop: 4 },
    delete: { fontSize: 12, color: colors.error, textDecorationLine: 'underline', paddingHorizontal: 4 },
})