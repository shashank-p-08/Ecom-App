import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useState } from 'react';
import { Alert, RefreshControl, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Address, useCart } from '../../context/CartContext';
import { addressAPI, stripeAPI } from '../../services/api';
import { useStripe } from '@stripe/stripe-react-native';

import CartItemCard from '../../components/CartItemCard';
import CheckoutButton from '../../components/CheckoutButton';
import EmptyCart from '../../components/EmptyCart';
import OrderSuccessModal from '../../components/OrderSuccessModal';
import OrderSummaryCard from '../../components/OrderSummaryCard';
import PaymentMethodSelector from '../../components/PaymentMethodSelector';
import PromoCodeSection from '../../components/PromoCodeSection';
import ShippingAddressCard from '../../components/ShippingAddressCard';

export default function Cart() {
  const {
    cart,
    removeFromCart,
    undoRemoveFromCart,
    updateQuantity,
    cartSubtotal,
    cartDiscount,
    cartShipping,
    cartTax,
    cartTotal,
    cartCount,
    freeShippingRemaining,
    checkout,
    addToWishlist,
    refreshCart,
    appliedCoupon,
    applyCoupon,
    removeCoupon,
    addresses,
    refreshAddresses,
  } = useCart();
  const { initPaymentSheet, presentPaymentSheet } = useStripe();

  const [refreshing, setRefreshing] = useState(false);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState('card');
  const [selectedAddress, setSelectedAddress] = useState<Address | null>(addresses[0] || null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  // Use an effect to set the default address when addresses are loaded
  React.useEffect(() => {
    if (!selectedAddress && addresses.length > 0) {
      setSelectedAddress(addresses.find(a => a.is_default) || addresses[0]);
    }
  }, [addresses, selectedAddress]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refreshCart();
    await refreshAddresses();
    setRefreshing(false);
  }, [refreshCart, refreshAddresses]);

  const handleRemoveItem = async (cartItemId: number) => {
    const removedItem = await removeFromCart(cartItemId);
    // Real implementation would use a Toast component with an "Undo" action.
    // Since we don't have a global toast provider, we'll use an Alert for demo purposes.
    if (removedItem) {
      Alert.alert(
        'Item Removed',
        `${removedItem.name} was removed from your cart.`,
        [
          { text: 'Undo', onPress: () => undoRemoveFromCart(removedItem) },
          { text: 'Dismiss', style: 'cancel' }
        ]
      );
    }
  };

  const handleSaveNewAddress = async (newAddress: Omit<Address, 'id'>) => {
    try {
      const savedAddress = await addressAPI.add(newAddress);
      await refreshAddresses();
      setSelectedAddress(savedAddress);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to save address');
    }
  };

  const handleCheckout = async () => {
    if (!selectedAddress && selectedPayment !== 'cod') {
      Alert.alert('Error', 'Please select a shipping address');
      return;
    }

    setIsCheckingOut(true);

    try {
      if (selectedPayment === 'card') {
        // 1. Create Payment Intent on backend
        const response = await stripeAPI.createPaymentIntent(cartTotal);
        if (!response?.clientSecret) {
          throw new Error('Failed to create payment session');
        }

        // 2. Initialize Payment Sheet
        const { error: initError } = await initPaymentSheet({
          merchantDisplayName: 'Ecom App',
          paymentIntentClientSecret: response.clientSecret,
          defaultBillingDetails: {
            address: {
              line1: selectedAddress?.address || '',
            },
          },
          style: 'alwaysDark',
        });

        if (initError) {
          throw new Error(initError.message);
        }

        // 3. Present Payment Sheet
        const { error: paymentError } = await presentPaymentSheet();

        if (paymentError) {
          if (paymentError.code === 'Canceled') {
            setIsCheckingOut(false);
            return;
          }
          throw new Error(paymentError.message);
        }

        // 4. Create order on backend once payment is confirmed
        await checkout(selectedAddress?.address, 'card');
        setShowSuccessModal(true);
      } else {
        // UPI or COD
        await checkout(selectedAddress?.address, selectedPayment);
        setShowSuccessModal(true);
      }
    } catch (error: any) {
      Alert.alert('Checkout Error', error.message || 'Payment failed');
    } finally {
      setIsCheckingOut(false);
    }
  };

  if (cart.length === 0) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <StatusBar style="light" />
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Cart</Text>
        </View>
        <EmptyCart />
        <OrderSuccessModal visible={showSuccessModal} onClose={() => setShowSuccessModal(false)} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="light" />

      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Cart</Text>
          <Text style={styles.headerSubtitle}>{cartCount} items</Text>
        </View>
        <View style={styles.headerActions}>
          <Ionicons name="cart" size={24} color="#f59e0b" />
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#f59e0b" />
        }
      >
        {/* Cart Items */}
        <View style={styles.section}>
          {cart.map((item) => (
            <CartItemCard
              key={item.id}
              item={item}
              onUpdateQuantity={updateQuantity}
              onRemove={handleRemoveItem}
              onMoveToWishlist={addToWishlist}
            />
          ))}
        </View>

        {/* Promo Code */}
        <PromoCodeSection
          appliedCoupon={appliedCoupon}
          onApply={applyCoupon}
          onRemove={removeCoupon}
          discount={cartDiscount}
        />

        {/* Shipping Address */}
        <ShippingAddressCard
          addresses={addresses}
          selectedAddress={selectedAddress}
          onSelectAddress={setSelectedAddress}
          onSaveNewAddress={handleSaveNewAddress}
        />

        {/* Payment Method */}
        <PaymentMethodSelector
          selectedMethod={selectedPayment}
          onSelect={setSelectedPayment}
        />

        {/* Order Summary */}
        <OrderSummaryCard
          subtotal={cartSubtotal}
          discount={cartDiscount}
          shipping={cartShipping}
          tax={cartTax}
          total={cartTotal}
          freeShippingRemaining={freeShippingRemaining}
          couponCode={appliedCoupon?.code}
          itemCount={cartCount}
        />
      </ScrollView>

      {/* Sticky Checkout Button */}
      <CheckoutButton
        total={cartTotal}
        onPress={handleCheckout}
        isLoading={isCheckingOut}
        disabled={cart.length === 0}
      />

      {/* Success Modal */}
      <OrderSuccessModal
        visible={showSuccessModal}
        onClose={() => setShowSuccessModal(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#09090b',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#09090b',
    borderBottomWidth: 1,
    borderBottomColor: '#18181b',
  },
  headerTitle: {
    color: '#fff',
    fontSize: 28,
    fontWeight: '800',
  },
  headerSubtitle: {
    color: '#a1a1aa',
    fontSize: 14,
    marginTop: 2,
    fontWeight: '500',
  },
  headerActions: {
    width: 44,
    height: 44,
    backgroundColor: 'rgba(245, 158, 11, 0.1)',
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 120, // space for sticky button
  },
  section: {
    marginBottom: 4,
  },
});
