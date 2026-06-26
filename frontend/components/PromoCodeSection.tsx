import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

interface PromoCodeSectionProps {
  appliedCoupon: { code: string; label: string } | null;
  onApply: (code: string) => { success: boolean; message: string };
  onRemove: () => void;
  discount: number;
}

export default function PromoCodeSection({
  appliedCoupon,
  onApply,
  onRemove,
  discount,
}: PromoCodeSectionProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [code, setCode] = useState('');
  const [message, setMessage] = useState<{ text: string; success: boolean } | null>(null);

  const handleApply = () => {
    if (!code.trim()) return;
    const result = onApply(code);
    setMessage({ text: result.message, success: result.success });
    if (result.success) {
      setCode('');
      setTimeout(() => setMessage(null), 3000);
    } else {
      setTimeout(() => setMessage(null), 3000);
    }
  };

  if (appliedCoupon) {
    return (
      <View style={styles.container}>
        <View style={styles.appliedContainer}>
          <View style={styles.appliedLeft}>
            <View style={styles.couponBadge}>
              <Ionicons name="pricetag" size={14} color="#f59e0b" />
              <Text style={styles.couponCode}>{appliedCoupon.code}</Text>
            </View>
            <Text style={styles.couponLabel}>{appliedCoupon.label}</Text>
          </View>
          <View style={styles.appliedRight}>
            <Text style={styles.discountAmount}>-₹{discount}</Text>
            <Pressable onPress={onRemove} style={styles.removeBtn}>
              <Ionicons name="close-circle" size={20} color="#71717a" />
            </Pressable>
          </View>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Pressable
        onPress={() => setIsExpanded(!isExpanded)}
        style={styles.header}
      >
        <View style={styles.headerLeft}>
          <Ionicons name="pricetag-outline" size={18} color="#a1a1aa" />
          <Text style={styles.headerText}>Have a promo code?</Text>
        </View>
        <Ionicons
          name={isExpanded ? 'chevron-up' : 'chevron-down'}
          size={18}
          color="#71717a"
        />
      </Pressable>

      {isExpanded && (
        <View style={styles.inputRow}>
          <TextInput
            value={code}
            onChangeText={setCode}
            placeholder="Enter code"
            placeholderTextColor="#52525b"
            style={styles.input}
            autoCapitalize="characters"
            returnKeyType="done"
            onSubmitEditing={handleApply}
          />
          <Pressable
            onPress={handleApply}
            style={[styles.applyBtn, !code.trim() && styles.applyBtnDisabled]}
            disabled={!code.trim()}
          >
            <Text style={[styles.applyText, !code.trim() && styles.applyTextDisabled]}>
              Apply
            </Text>
          </Pressable>
        </View>
      )}

      {message && (
        <View style={[styles.messageRow, message.success ? styles.successBg : styles.errorBg]}>
          <Ionicons
            name={message.success ? 'checkmark-circle' : 'alert-circle'}
            size={16}
            color={message.success ? '#10b981' : '#ef4444'}
          />
          <Text style={[styles.messageText, { color: message.success ? '#10b981' : '#ef4444' }]}>
            {message.text}
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#18181b',
    borderRadius: 16,
    marginBottom: 12,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  headerText: {
    color: '#d4d4d8',
    fontSize: 14,
    fontWeight: '500',
  },
  inputRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingBottom: 16,
    gap: 10,
  },
  input: {
    flex: 1,
    backgroundColor: '#27272a',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    color: '#fff',
    fontSize: 14,
    letterSpacing: 1,
    fontWeight: '600',
  },
  applyBtn: {
    backgroundColor: '#f59e0b',
    borderRadius: 10,
    paddingHorizontal: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  applyBtnDisabled: {
    backgroundColor: '#3f3f46',
  },
  applyText: {
    color: '#000',
    fontWeight: '700',
    fontSize: 14,
  },
  applyTextDisabled: {
    color: '#71717a',
  },
  messageRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  successBg: {
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
  },
  errorBg: {
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
  },
  messageText: {
    fontSize: 13,
    fontWeight: '500',
  },
  appliedContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
  },
  appliedLeft: {
    gap: 4,
  },
  appliedRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  couponBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(245, 158, 11, 0.15)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.3)',
    borderStyle: 'dashed',
  },
  couponCode: {
    color: '#f59e0b',
    fontWeight: '700',
    fontSize: 13,
    letterSpacing: 1,
  },
  couponLabel: {
    color: '#10b981',
    fontSize: 12,
    fontWeight: '500',
    marginTop: 2,
  },
  discountAmount: {
    color: '#10b981',
    fontWeight: '700',
    fontSize: 15,
  },
  removeBtn: {
    padding: 2,
  },
});
