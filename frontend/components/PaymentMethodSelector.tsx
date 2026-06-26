import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

interface PaymentMethodSelectorProps {
  selectedMethod: string;
  onSelect: (method: string) => void;
}

export default function PaymentMethodSelector({
  selectedMethod,
  onSelect,
}: PaymentMethodSelectorProps) {
  const methods = [
    {
      id: 'card',
      title: 'Credit/Debit Card',
      subtitle: 'Pay securely with your card',
      icon: 'card',
    },
    {
      id: 'upi',
      title: 'UPI Payment',
      subtitle: 'Google Pay, PhonePe, Paytm',
      icon: 'logo-google',
    },
    {
      id: 'cod',
      title: 'Cash on Delivery',
      subtitle: 'Pay when you receive',
      icon: 'cash-outline',
    },
  ];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Ionicons name="wallet-outline" size={20} color="#a1a1aa" />
        <Text style={styles.headerText}>Payment Method</Text>
      </View>

      <View style={styles.methodsContainer}>
        {methods.map((method) => {
          const isSelected = selectedMethod === method.id;
          return (
            <Pressable
              key={method.id}
              style={[
                styles.methodCard,
                isSelected && styles.methodCardSelected,
              ]}
              onPress={() => onSelect(method.id)}
            >
              <View style={[styles.iconContainer, isSelected && styles.iconContainerSelected]}>
                <Ionicons
                  name={method.icon as any}
                  size={20}
                  color={isSelected ? '#f59e0b' : '#a1a1aa'}
                />
              </View>
              
              <View style={styles.methodInfo}>
                <Text style={[styles.methodTitle, isSelected && styles.methodTitleSelected]}>
                  {method.title}
                </Text>
                <Text style={styles.methodSubtitle}>{method.subtitle}</Text>
              </View>

              <View style={styles.radioContainer}>
                <Ionicons
                  name={isSelected ? 'checkmark-circle' : 'ellipse-outline'}
                  size={24}
                  color={isSelected ? '#f59e0b' : '#3f3f46'}
                />
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#18181b',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  headerText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
  methodsContainer: {
    gap: 10,
  },
  methodCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#27272a',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  methodCardSelected: {
    borderColor: '#f59e0b',
    backgroundColor: 'rgba(245, 158, 11, 0.05)',
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#3f3f46',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  iconContainerSelected: {
    backgroundColor: 'rgba(245, 158, 11, 0.15)',
  },
  methodInfo: {
    flex: 1,
  },
  methodTitle: {
    color: '#d4d4d8',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 2,
  },
  methodTitleSelected: {
    color: '#f59e0b',
  },
  methodSubtitle: {
    color: '#71717a',
    fontSize: 12,
  },
  radioContainer: {
    marginLeft: 10,
  },
});
