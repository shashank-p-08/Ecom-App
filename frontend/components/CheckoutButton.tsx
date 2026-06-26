import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

interface CheckoutButtonProps {
  total: number;
  onPress: () => void;
  isLoading: boolean;
  disabled: boolean;
}

export default function CheckoutButton({
  total,
  onPress,
  isLoading,
  disabled,
}: CheckoutButtonProps) {
  return (
    <View style={styles.container}>
      <Pressable
        style={[
          styles.button,
          (disabled || isLoading) && styles.buttonDisabled,
        ]}
        onPress={onPress}
        disabled={disabled || isLoading}
      >
        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator color="#000" size="small" />
            <Text style={styles.buttonText}>Processing...</Text>
          </View>
        ) : (
          <View style={styles.contentContainer}>
            <Text style={styles.buttonText}>Place Order</Text>
            <View style={styles.totalBadge}>
              <Text style={styles.totalText}>₹{total.toLocaleString('en-IN')}</Text>
            </View>
          </View>
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#09090b',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 24, // extra padding for bottom safe area
    borderTopWidth: 1,
    borderTopColor: '#27272a',
  },
  button: {
    backgroundColor: '#f59e0b',
    borderRadius: 14,
    height: 56,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#f59e0b',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  buttonDisabled: {
    backgroundColor: '#3f3f46',
    shadowOpacity: 0,
    elevation: 0,
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  contentContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    paddingHorizontal: 20,
  },
  buttonText: {
    color: '#000',
    fontSize: 16,
    fontWeight: '700',
  },
  totalBadge: {
    position: 'absolute',
    right: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.1)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  totalText: {
    color: '#000',
    fontSize: 15,
    fontWeight: '800',
  },
});
