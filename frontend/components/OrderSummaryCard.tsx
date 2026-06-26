import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

interface OrderSummaryCardProps {
  subtotal: number;
  discount: number;
  shipping: number;
  tax: number;
  total: number;
  freeShippingRemaining: number;
  couponCode?: string;
  itemCount: number;
}

export default function OrderSummaryCard({
  subtotal,
  discount,
  shipping,
  tax,
  total,
  freeShippingRemaining,
  couponCode,
  itemCount,
}: OrderSummaryCardProps) {
  const freeShippingProgress = freeShippingRemaining <= 0 
    ? 1 
    : 1 - (freeShippingRemaining / 499);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Order Summary</Text>

      {/* Free Shipping Progress */}
      {freeShippingRemaining > 0 && (
        <View style={styles.freeShippingBanner}>
          <View style={styles.freeShippingRow}>
            <Ionicons name="bicycle-outline" size={16} color="#f59e0b" />
            <Text style={styles.freeShippingText}>
              Add ₹{freeShippingRemaining} more for{' '}
              <Text style={styles.freeShippingHighlight}>free shipping!</Text>
            </Text>
          </View>
          <View style={styles.progressBar}>
            <View
              style={[styles.progressFill, { width: `${Math.min(freeShippingProgress * 100, 100)}%` }]}
            />
          </View>
        </View>
      )}
      {freeShippingRemaining <= 0 && (
        <View style={styles.freeShippingSuccess}>
          <Ionicons name="checkmark-circle" size={16} color="#10b981" />
          <Text style={styles.freeShippingSuccessText}>
            You&apos;ve unlocked free shipping! 🎉
          </Text>
        </View>
      )}

      {/* Line Items */}
      <View style={styles.lineItems}>
        <View style={styles.lineItem}>
          <Text style={styles.lineLabel}>
            Subtotal ({itemCount} {itemCount === 1 ? 'item' : 'items'})
          </Text>
          <Text style={styles.lineValue}>₹{subtotal.toLocaleString('en-IN')}</Text>
        </View>

        {discount > 0 && (
          <View style={styles.lineItem}>
            <View style={styles.discountLabel}>
              <Text style={styles.lineLabel}>Discount</Text>
              {couponCode && (
                <View style={styles.codePill}>
                  <Text style={styles.codePillText}>{couponCode}</Text>
                </View>
              )}
            </View>
            <Text style={styles.discountValue}>-₹{discount.toLocaleString('en-IN')}</Text>
          </View>
        )}

        <View style={styles.lineItem}>
          <Text style={styles.lineLabel}>Shipping</Text>
          {shipping === 0 ? (
            <View style={styles.freeTag}>
              <Text style={styles.freeTagText}>FREE</Text>
            </View>
          ) : (
            <Text style={styles.lineValue}>₹{shipping}</Text>
          )}
        </View>

        <View style={styles.lineItem}>
          <Text style={styles.lineLabel}>Tax (18% GST)</Text>
          <Text style={styles.lineValue}>₹{tax.toLocaleString('en-IN')}</Text>
        </View>
      </View>

      {/* Total */}
      <View style={styles.totalRow}>
        <Text style={styles.totalLabel}>Total</Text>
        <Text style={styles.totalValue}>₹{total.toLocaleString('en-IN')}</Text>
      </View>

      {discount > 0 && (
        <View style={styles.savingsBanner}>
          <Ionicons name="sparkles" size={14} color="#10b981" />
          <Text style={styles.savingsText}>
            You&apos;re saving ₹{(discount + (freeShippingRemaining <= 0 ? 49 : 0)).toLocaleString('en-IN')} on this order!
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
    padding: 16,
    marginBottom: 12,
  },
  title: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 14,
  },
  freeShippingBanner: {
    backgroundColor: 'rgba(245, 158, 11, 0.08)',
    borderRadius: 10,
    padding: 12,
    marginBottom: 14,
  },
  freeShippingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  freeShippingText: {
    color: '#a1a1aa',
    fontSize: 12,
    fontWeight: '500',
  },
  freeShippingHighlight: {
    color: '#f59e0b',
    fontWeight: '700',
  },
  progressBar: {
    height: 4,
    backgroundColor: '#3f3f46',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#f59e0b',
    borderRadius: 2,
  },
  freeShippingSuccess: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(16, 185, 129, 0.08)',
    borderRadius: 10,
    padding: 10,
    marginBottom: 14,
  },
  freeShippingSuccessText: {
    color: '#10b981',
    fontSize: 12,
    fontWeight: '600',
  },
  lineItems: {
    gap: 10,
    marginBottom: 14,
  },
  lineItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  lineLabel: {
    color: '#a1a1aa',
    fontSize: 13,
  },
  lineValue: {
    color: '#d4d4d8',
    fontSize: 13,
    fontWeight: '500',
  },
  discountLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  codePill: {
    backgroundColor: 'rgba(245, 158, 11, 0.15)',
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  codePillText: {
    color: '#f59e0b',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  discountValue: {
    color: '#10b981',
    fontSize: 13,
    fontWeight: '600',
  },
  freeTag: {
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    borderRadius: 4,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  freeTagText: {
    color: '#10b981',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: '#27272a',
  },
  totalLabel: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  totalValue: {
    color: '#f59e0b',
    fontSize: 22,
    fontWeight: '800',
  },
  savingsBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 10,
    backgroundColor: 'rgba(16, 185, 129, 0.08)',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  savingsText: {
    color: '#10b981',
    fontSize: 12,
    fontWeight: '600',
  },
});
