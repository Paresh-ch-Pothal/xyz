
import { Ionicons } from '@expo/vector-icons'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { colors } from '../theme'
import type { IconName } from './icons'

export type TabItem<T extends string> = { id: T; label: string; icon: IconName; activeIcon: IconName }

type Props<T extends string> = { tabs: TabItem<T>[]; current: T; onChange: (id: T) => void }

// No square touch effect: the circle behind the icon shows the press instead
const noRipple = { color: 'transparent' }

const CIRCLE_SIZE = 40

/** A bottom menu like WhatsApp's: icons with labels, kept clear of the phone's own buttons. */
export function BottomTabs<T extends string>({ tabs, current, onChange }: Props<T>) {
    const insets = useSafeAreaInsets()
    return (
        <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, 8) }]}>
            {tabs.map((tab) => {
                const active = tab.id === current
                return (
                    <Pressable
                        key={tab.id}
                        accessibilityRole="tab"
                        accessibilityState={{ selected: active }}
                        android_ripple={undefined}
                        style={styles.tab}
                        onPress={() => onChange(tab.id)}
                    >
                        {({ pressed }) => (
                            <>
                                <View style={[styles.pill, active && styles.pillOn, pressed && styles.pillPressed]}>
                                    <Ionicons
                                        name={active ? tab.activeIcon : tab.icon}
                                        size={24}
                                        color={active ? colors.brand : colors.muted}
                                    />
                                </View>
                                <Text style={[styles.label, active && styles.labelOn]}>{tab.label}</Text>
                            </>
                        )}
                    </Pressable>
                )
            })}
        </View>
    )
}

const styles = StyleSheet.create({
    bar: { flexDirection: 'row', backgroundColor: colors.white, borderTopWidth: 1, borderTopColor: colors.line, paddingTop: 8 },
    tab: { flex: 1, alignItems: 'center', gap: 2, minHeight: 56 },
    pill: {
        width: CIRCLE_SIZE,
        height: CIRCLE_SIZE,
        borderRadius: CIRCLE_SIZE / 2,
        overflow: 'hidden',
        backgroundColor: 'transparent',
        alignItems: 'center',
        justifyContent: 'center',
    },
    pillOn: { backgroundColor: '#D4EDE8' },
    pillPressed: { backgroundColor: '#C2E3DB' },
    label: { fontSize: 12, color: colors.muted },
    labelOn: { color: colors.brand, fontWeight: '700' },
})