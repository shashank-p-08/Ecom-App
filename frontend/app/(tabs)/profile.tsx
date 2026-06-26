import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import { ActivityIndicator, Alert, Image, Modal, Pressable, SafeAreaView, ScrollView, Text, TextInput, View } from 'react-native';
import { useCart } from '../../context/CartContext';
import { addressAPI, paymentMethodAPI } from '../../services/api';

const menuItems = [
  { icon: 'person-outline', title: 'Edit Profile', color: 'text-zinc-400' },
  { icon: 'location-outline', title: 'Shipping Address', color: 'text-zinc-400' },
  { icon: 'card-outline', title: 'Payment Methods', color: 'text-zinc-400' },
  { icon: 'notifications-outline', title: 'Notifications', color: 'text-zinc-400' },
  { icon: 'help-circle-outline', title: 'Help & Support', color: 'text-zinc-400' },
  { icon: 'document-text-outline', title: 'Terms & Conditions', color: 'text-zinc-400' },
  { icon: 'shield-outline', title: 'Privacy Policy', color: 'text-zinc-400' },
  { icon: 'log-out-outline', title: 'Log Out', color: 'text-red-500' },
];

export default function Profile() {
  const router = useRouter();
  const { orders, wishlist, isAuthenticated, user, logout, updateProfile } = useCart();
  const [showEditModal, setShowEditModal] = React.useState(false);
  const [showAddressModal, setShowAddressModal] = React.useState(false);
  const [showPaymentModal, setShowPaymentModal] = React.useState(false);
  const [showNotificationsModal, setShowNotificationsModal] = React.useState(false);
  const [showHelpModal, setShowHelpModal] = React.useState(false);
  const [showTermsModal, setShowTermsModal] = React.useState(false);
  const [showPrivacyModal, setShowPrivacyModal] = React.useState(false);
  
  const [userProfile, setUserProfile] = React.useState({
    name: user?.name || 'User',
    email: user?.email || '',
  });
  const [tempProfile, setTempProfile] = React.useState({ ...userProfile });
  
  const [addresses, setAddresses] = React.useState<any[]>([]);
  const [loadingAddresses, setLoadingAddresses] = React.useState(false);
  const [newAddress, setNewAddress] = React.useState({ label: '', address: '', is_default: false });
  
  const [paymentMethods, setPaymentMethods] = React.useState<any[]>([]);
  const [loadingPaymentMethods, setLoadingPaymentMethods] = React.useState(false);
  const [showAddPaymentModal, setShowAddPaymentModal] = React.useState(false);
  const [newPaymentMethod, setNewPaymentMethod] = React.useState({
    type: 'card',
    brand: 'Visa',
    last4: '',
    upi_id: '',
  });
  
  const [notifications, setNotifications] = React.useState({
    orders: true,
    promotions: true,
    appUpdates: false,
    newsletter: true,
  });

  useEffect(() => {
    if (isAuthenticated) {
      loadAddresses();
      loadPaymentMethods();
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (user) {
      setUserProfile({ name: user.name, email: user.email });
    }
  }, [user]);

  const loadAddresses = async () => {
    try {
      setLoadingAddresses(true);
      const data = await addressAPI.get();
      setAddresses(data);
    } catch (error) {
      console.error('Failed to load addresses:', error);
    } finally {
      setLoadingAddresses(false);
    }
  };

  const loadPaymentMethods = async () => {
    try {
      setLoadingPaymentMethods(true);
      const data = await paymentMethodAPI.get();
      setPaymentMethods(data);
    } catch (error) {
      console.error('Failed to load payment methods:', error);
    } finally {
      setLoadingPaymentMethods(false);
    }
  };

  const handleMenuPress = (title: string) => {
    if (title === 'Log Out') {
      Alert.alert('Log Out', 'Are you sure you want to log out?', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Log Out', style: 'destructive', onPress: () => {
          logout();
          router.replace('/auth');
        }},
      ]);
    } else if (title === 'Edit Profile') {
      setShowEditModal(true);
    } else if (title === 'Shipping Address') {
      setShowAddressModal(true);
    } else if (title === 'Payment Methods') {
      setShowPaymentModal(true);
    } else if (title === 'Notifications') {
      setShowNotificationsModal(true);
    } else if (title === 'Help & Support') {
      setShowHelpModal(true);
    } else if (title === 'Terms & Conditions') {
      setShowTermsModal(true);
    } else if (title === 'Privacy Policy') {
      setShowPrivacyModal(true);
    }
  };

  const handleAddAddress = async () => {
    if (newAddress.label && newAddress.address) {
      try {
        const result = await addressAPI.add(newAddress);
        setAddresses([...addresses, result]);
        setNewAddress({ label: '', address: '', is_default: false });
      } catch (error: any) {
        Alert.alert('Error', error.message || 'Failed to add address');
      }
    }
  };

  const handleDeleteAddress = async (id: number) => {
    try {
      await addressAPI.remove(id);
      setAddresses(addresses.filter(a => a.id !== id));
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to delete address');
    }
  };

  const handleSetDefaultAddress = async (id: number) => {
    try {
      const address = addresses.find(a => a.id === id);
      if (address) {
        await addressAPI.update(id, { ...address, is_default: true });
        setAddresses(addresses.map(a => ({ ...a, is_default: a.id === id })));
      }
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to set default address');
    }
  };

  const handleDeletePayment = async (id: number) => {
    try {
      await paymentMethodAPI.remove(id);
      setPaymentMethods(paymentMethods.filter(p => p.id !== id));
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to delete payment method');
    }
  };

  const handleSetDefaultPayment = async (id: number) => {
    try {
      const method = paymentMethods.find(p => p.id === id);
      if (method) {
        await paymentMethodAPI.update(id, { is_default: true });
        await loadPaymentMethods();
      }
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to set default payment method');
    }
  };

  const handleAddPaymentMethod = async () => {
    if (newPaymentMethod.type === 'card' && (!newPaymentMethod.last4 || newPaymentMethod.last4.length < 4)) {
      Alert.alert('Error', 'Please enter valid last 4 digits');
      return;
    }
    if (newPaymentMethod.type === 'upi' && !newPaymentMethod.upi_id) {
      Alert.alert('Error', 'Please enter UPI ID');
      return;
    }
    try {
      await paymentMethodAPI.add(newPaymentMethod);
      await loadPaymentMethods();
      setShowAddPaymentModal(false);
      setNewPaymentMethod({ type: 'card', brand: 'Visa', last4: '', upi_id: '' });
      Alert.alert('Success', 'Payment method added successfully');
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to add payment method');
    }
  };

  const handleProfilePress = () => {
    setShowEditModal(true);
    setTempProfile({ ...userProfile });
  };

  const handleEditProfile = () => {
    setShowEditModal(true);
    setTempProfile({ ...userProfile });
  };

  const handleSaveProfile = async () => {
    try {
      await updateProfile(tempProfile.name, tempProfile.email);
      setUserProfile({ ...tempProfile });
      setShowEditModal(false);
      Alert.alert('Success', 'Profile updated successfully');
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to update profile');
    }
  };

  const handleStatPress = (stat: string) => {
    if (stat === 'Orders') {
      router.push('/(tabs)/orders');
    } else if (stat === 'Wishlist') {
      // Scroll to wishlist section
    } else {
      Alert.alert(stat, 'This feature is coming soon!');
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-zinc-950">
      <StatusBar style="light" />
      
      {/* Header */}
      <View className="px-5 pt-7 pb-3">
        <Text className="text-white text-3xl font-bold">Profile</Text>
      </View>

      <ScrollView className="flex-1 px-5 pb-24" showsVerticalScrollIndicator={false}>
        {!isAuthenticated ? (
          /* Not Authenticated */
          <View className="bg-zinc-900 rounded-2xl p-8 mb-6 items-center">
            <View className="w-24 h-24 rounded-full bg-zinc-800 border-2 border-zinc-700 items-center justify-center mb-4">
              <Text className="text-zinc-500 text-4xl">👤</Text>
            </View>
            <Text className="text-white text-xl font-bold mb-2">Sign In Required</Text>
            <Text className="text-zinc-400 text-sm mb-6 text-center">
              Sign in to access your profile, orders, and wishlist
            </Text>
            <Pressable
              onPress={() => router.push('/auth')}
              className="bg-amber-500 px-8 py-3 rounded-full active:opacity-80"
            >
              <Text className="text-black font-semibold">Sign In</Text>
            </Pressable>
          </View>
        ) : (
          /* Authenticated */
          <Pressable onPress={handleProfilePress} className="bg-zinc-900 rounded-2xl p-5 mb-6 items-center active:opacity-80">
            <View className="w-24 h-24 rounded-full bg-zinc-800 border-2 border-amber-500 items-center justify-center mb-3">
              <Text className="text-amber-500 text-4xl">👤</Text>
            </View>
            <Text className="text-white text-xl font-bold mb-1">{user?.name || 'User'}</Text>
            <Text className="text-zinc-400 text-sm mb-4">{user?.email}</Text>
            <Pressable onPress={handleEditProfile} className="bg-amber-500 px-6 py-2 rounded-full active:opacity-80">
              <Text className="text-black font-semibold text-sm">Edit Profile</Text>
            </Pressable>
          </Pressable>
        )}

        {/* Stats */}
        <View className="flex-row gap-3 mb-6">
          <Pressable onPress={() => handleStatPress('Orders')} className="flex-1 bg-zinc-900 rounded-xl p-4 items-center active:opacity-80">
            <Text className="text-amber-500 text-2xl font-bold">{orders.length}</Text>
            <Text className="text-zinc-400 text-xs mt-1">Orders</Text>
          </Pressable>
          <Pressable onPress={() => handleStatPress('Spent')} className="flex-1 bg-zinc-900 rounded-xl p-4 items-center active:opacity-80">
            <Text className="text-amber-500 text-2xl font-bold">₹{orders.reduce((sum, order) => sum + order.total, 0) / 1000}k</Text>
            <Text className="text-zinc-400 text-xs mt-1">Spent</Text>
          </Pressable>
          <Pressable onPress={() => handleStatPress('Wishlist')} className="flex-1 bg-zinc-900 rounded-xl p-4 items-center active:opacity-80">
            <Text className="text-amber-500 text-2xl font-bold">{wishlist.length}</Text>
            <Text className="text-zinc-400 text-xs mt-1">Wishlist</Text>
          </Pressable>
        </View>

        {/* Wishlist Section */}
        {isAuthenticated && wishlist.length > 0 && (
          <View className="mb-6">
            <View className="flex-row justify-between items-center mb-3">
              <Text className="text-white text-lg font-bold">My Wishlist</Text>
              <Pressable onPress={() => router.push('/(tabs)/wishlist')}>
                <Text className="text-amber-500 text-sm">View All</Text>
              </Pressable>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row">
              {wishlist.slice(0, 5).map((item) => (
                <Pressable
                  key={item.id}
                  onPress={() => router.push(`/product/${item.product_id}`)}
                  className="bg-zinc-900 rounded-xl mr-3 w-32 overflow-hidden"
                >
                  <View className="h-24 bg-zinc-800">
                    <Image source={{ uri: item.image }} className="w-full h-full" resizeMode="cover" />
                  </View>
                  <View className="p-2">
                    <Text className="text-white text-xs font-medium" numberOfLines={1}>{item.name}</Text>
                    <Text className="text-amber-500 text-xs font-bold">₹{item.price}</Text>
                  </View>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Menu Items */}
        <View className="bg-zinc-900 rounded-xl overflow-hidden">
          {menuItems.map((item, index) => {
            // Don't show Log Out if not authenticated
            if (item.title === 'Log Out' && !isAuthenticated) return null;
            
            return (
              <Pressable
                key={index}
                onPress={() => handleMenuPress(item.title)}
                className={`flex-row items-center p-4 active:opacity-80 ${
                  index !== menuItems.length - 1 ? 'border-b border-zinc-800' : ''
                }`}
              >
                <View className="w-10 h-10 bg-zinc-800 rounded-lg items-center justify-center mr-4">
                  <Ionicons name={item.icon as any} size={20} color={item.color === 'text-red-500' ? '#ef4444' : '#a1a1aa'} />
                </View>
                <Text className={`flex-1 text-sm font-medium ${item.color}`}>{item.title}</Text>
                <Ionicons name="chevron-forward" size={20} color="#71717a" />
              </Pressable>
            );
          })}
        </View>

        {/* App Version */}
        <View className="mt-6 items-center">
          <Text className="text-zinc-600 text-xs">Version 1.0.0</Text>
        </View>
      </ScrollView>

      {/* Edit Profile Modal */}
      <Modal visible={showEditModal} animationType="slide" transparent={true} onRequestClose={() => setShowEditModal(false)}>
        <View className="flex-1 bg-black/50 justify-end">
          <View className="bg-zinc-900 rounded-t-3xl p-5 pb-8">
            <View className="flex-row items-center justify-between mb-6">
              <Text className="text-white text-xl font-bold">Edit Profile</Text>
              <Pressable onPress={() => setShowEditModal(false)}>
                <Ionicons name="close" size={24} color="#a1a1aa" />
              </Pressable>
            </View>
            <View className="space-y-4">
              <View>
                <Text className="text-zinc-400 text-sm mb-2">Full Name</Text>
                <TextInput
                  value={tempProfile.name}
                  onChangeText={(text: string) => setTempProfile({ ...tempProfile, name: text })}
                  className="bg-zinc-800 text-white rounded-lg p-3"
                  placeholder="Enter your name"
                  placeholderTextColor="#71717a"
                />
              </View>
              <View>
                <Text className="text-zinc-400 text-sm mb-2">Email</Text>
                <TextInput
                  value={tempProfile.email}
                  onChangeText={(text: string) => setTempProfile({ ...tempProfile, email: text })}
                  className="bg-zinc-800 text-white rounded-lg p-3"
                  placeholder="Enter your email"
                  placeholderTextColor="#71717a"
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>
            </View>
            <Pressable onPress={handleSaveProfile} className="bg-amber-500 py-4 rounded-xl items-center mt-6">
              <Text className="text-black font-bold text-lg">Save Changes</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      {/* Shipping Address Modal */}
      <Modal visible={showAddressModal} animationType="slide" transparent={true} onRequestClose={() => setShowAddressModal(false)}>
        <View className="flex-1 bg-black/50 justify-end">
          <View className="bg-zinc-900 rounded-t-3xl p-5 pb-8 max-h-[80%]">
            <View className="flex-row items-center justify-between mb-6">
              <Text className="text-white text-xl font-bold">Shipping Addresses</Text>
              <Pressable onPress={() => setShowAddressModal(false)}>
                <Ionicons name="close" size={24} color="#a1a1aa" />
              </Pressable>
            </View>
            <ScrollView className="mb-4">
              {loadingAddresses ? (
                <View className="items-center py-8">
                  <ActivityIndicator size="large" color="#f59e0b" />
                </View>
              ) : addresses.map((addr) => (
                <View key={addr.id} className="bg-zinc-800 rounded-xl p-4 mb-3">
                  <View className="flex-row justify-between items-start">
                    <View className="flex-row items-center">
                      <Text className="text-white font-semibold">{addr.label}</Text>
                      {addr.is_default && <Text className="text-amber-500 text-xs ml-2">(Default)</Text>}
                    </View>
                    <View className="flex-row">
                      {!addr.is_default && (
                        <Pressable onPress={() => handleSetDefaultAddress(addr.id)} className="mr-3">
                          <Text className="text-amber-500 text-xs">Set Default</Text>
                        </Pressable>
                      )}
                      <Pressable onPress={() => handleDeleteAddress(addr.id)}>
                        <Ionicons name="trash-outline" size={18} color="#ef4444" />
                      </Pressable>
                    </View>
                  </View>
                  <Text className="text-zinc-400 text-sm mt-2">{addr.address}</Text>
                </View>
              ))}
            </ScrollView>
            <Text className="text-white font-semibold mb-2">Add New Address</Text>
            <TextInput
              value={newAddress.label}
              onChangeText={(text) => setNewAddress({ ...newAddress, label: text })}
              className="bg-zinc-800 text-white rounded-lg p-3 mb-2"
              placeholder="Label (e.g., Home, Work)"
              placeholderTextColor="#71717a"
            />
            <TextInput
              value={newAddress.address}
              onChangeText={(text) => setNewAddress({ ...newAddress, address: text })}
              className="bg-zinc-800 text-white rounded-lg p-3 mb-4"
              placeholder="Full Address"
              placeholderTextColor="#71717a"
              multiline
            />
            <Pressable onPress={handleAddAddress} className="bg-amber-500 py-4 rounded-xl items-center">
              <Text className="text-black font-bold text-lg">Add Address</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      {/* Payment Methods Modal */}
      <Modal visible={showPaymentModal} animationType="slide" transparent={true} onRequestClose={() => setShowPaymentModal(false)}>
        <View className="flex-1 bg-black/50 justify-end">
          <View className="bg-zinc-900 rounded-t-3xl p-5 pb-8">
            <View className="flex-row items-center justify-between mb-6">
              <Text className="text-white text-xl font-bold">Payment Methods</Text>
              <Pressable onPress={() => setShowPaymentModal(false)}>
                <Ionicons name="close" size={24} color="#a1a1aa" />
              </Pressable>
            </View>
            <ScrollView className="mb-4">
              {loadingPaymentMethods ? (
                <View className="items-center py-8">
                  <ActivityIndicator size="large" color="#f59e0b" />
                </View>
              ) : paymentMethods.map((method) => (
                <View key={method.id} className="bg-zinc-800 rounded-xl p-4 mb-3">
                  <View className="flex-row justify-between items-center">
                    <View className="flex-row items-center">
                      <Ionicons name={method.type === 'card' ? 'card-outline' : 'phone-portrait-outline'} size={24} color="#f59e0b" />
                      <View className="ml-3">
                        <Text className="text-white font-semibold">
                          {method.type === 'card' ? `${method.brand} •••• ${method.last4}` : method.upi_id}
                        </Text>
                        {method.is_default && <Text className="text-amber-500 text-xs">Default</Text>}
                      </View>
                    </View>
                    <View className="flex-row">
                      {!method.is_default && (
                        <Pressable onPress={() => handleSetDefaultPayment(method.id)} className="mr-3">
                          <Text className="text-amber-500 text-xs">Set Default</Text>
                        </Pressable>
                      )}
                      <Pressable onPress={() => handleDeletePayment(method.id)}>
                        <Ionicons name="trash-outline" size={18} color="#ef4444" />
                      </Pressable>
                    </View>
                  </View>
                </View>
              ))}
            </ScrollView>
            <Pressable onPress={() => setShowAddPaymentModal(true)} className="bg-zinc-800 py-4 rounded-xl items-center border border-dashed border-zinc-600">
              <Text className="text-zinc-400 font-semibold">+ Add New Payment Method</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      {/* Add Payment Method Modal */}
      <Modal visible={showAddPaymentModal} animationType="slide" transparent={true} onRequestClose={() => setShowAddPaymentModal(false)}>
        <View className="flex-1 bg-black/50 justify-end">
          <View className="bg-zinc-900 rounded-t-3xl p-5 pb-8">
            <View className="flex-row items-center justify-between mb-6">
              <Text className="text-white text-xl font-bold">Add Payment Method</Text>
              <Pressable onPress={() => setShowAddPaymentModal(false)}>
                <Ionicons name="close" size={24} color="#a1a1aa" />
              </Pressable>
            </View>
            
            <View className="mb-4">
              <Text className="text-zinc-400 text-sm mb-2">Type</Text>
              <View className="flex-row gap-3">
                <Pressable 
                  onPress={() => setNewPaymentMethod({ ...newPaymentMethod, type: 'card' })}
                  className={`flex-1 py-3 rounded-lg items-center ${newPaymentMethod.type === 'card' ? 'bg-amber-500' : 'bg-zinc-800'}`}
                >
                  <Text className={newPaymentMethod.type === 'card' ? 'text-black font-semibold' : 'text-white'}>Card</Text>
                </Pressable>
                <Pressable 
                  onPress={() => setNewPaymentMethod({ ...newPaymentMethod, type: 'upi' })}
                  className={`flex-1 py-3 rounded-lg items-center ${newPaymentMethod.type === 'upi' ? 'bg-amber-500' : 'bg-zinc-800'}`}
                >
                  <Text className={newPaymentMethod.type === 'upi' ? 'text-black font-semibold' : 'text-white'}>UPI</Text>
                </Pressable>
              </View>
            </View>
            
            {newPaymentMethod.type === 'card' ? (
              <>
                <View className="mb-4">
                  <Text className="text-zinc-400 text-sm mb-2">Brand</Text>
                  <View className="flex-row gap-3">
                    {['Visa', 'Mastercard', 'Amex'].map((brand) => (
                      <Pressable 
                        key={brand}
                        onPress={() => setNewPaymentMethod({ ...newPaymentMethod, brand })}
                        className={`flex-1 py-3 rounded-lg items-center ${newPaymentMethod.brand === brand ? 'bg-amber-500' : 'bg-zinc-800'}`}
                      >
                        <Text className={newPaymentMethod.brand === brand ? 'text-black font-semibold' : 'text-white'}>{brand}</Text>
                      </Pressable>
                    ))}
                  </View>
                </View>
                <View className="mb-4">
                  <Text className="text-zinc-400 text-sm mb-2">Last 4 Digits</Text>
                  <TextInput
                    value={newPaymentMethod.last4}
                    onChangeText={(text) => setNewPaymentMethod({ ...newPaymentMethod, last4: text })}
                    className="bg-zinc-800 text-white rounded-lg p-3"
                    placeholder="1234"
                    placeholderTextColor="#71717a"
                    maxLength={4}
                    keyboardType="numeric"
                  />
                </View>
              </>
            ) : (
              <View className="mb-4">
                <Text className="text-zinc-400 text-sm mb-2">UPI ID</Text>
                <TextInput
                  value={newPaymentMethod.upi_id}
                  onChangeText={(text) => setNewPaymentMethod({ ...newPaymentMethod, upi_id: text })}
                  className="bg-zinc-800 text-white rounded-lg p-3"
                  placeholder="yourname@upi"
                  placeholderTextColor="#71717a"
                />
              </View>
            )}
            
            <Pressable onPress={handleAddPaymentMethod} className="bg-amber-500 py-4 rounded-xl items-center">
              <Text className="text-black font-bold text-lg">Add Payment Method</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      {/* Notifications Modal */}
      <Modal visible={showNotificationsModal} animationType="slide" transparent={true} onRequestClose={() => setShowNotificationsModal(false)}>
        <View className="flex-1 bg-black/50 justify-end">
          <View className="bg-zinc-900 rounded-t-3xl p-5 pb-8">
            <View className="flex-row items-center justify-between mb-6">
              <Text className="text-white text-xl font-bold">Notifications</Text>
              <Pressable onPress={() => setShowNotificationsModal(false)}>
                <Ionicons name="close" size={24} color="#a1a1aa" />
              </Pressable>
            </View>
            <View className="space-y-4">
              {Object.entries(notifications).map(([key, value]) => (
                <View key={key} className="flex-row justify-between items-center py-2">
                  <View>
                    <Text className="text-white font-semibold capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</Text>
                    <Text className="text-zinc-500 text-xs">
                      {key === 'orders' && 'Get updates about your orders'}
                      {key === 'promotions' && 'Receive offers and discounts'}
                      {key === 'appUpdates' && 'New features and improvements'}
                      {key === 'newsletter' && 'Weekly product highlights'}
                    </Text>
                  </View>
                  <Pressable
                    onPress={() => setNotifications({ ...notifications, [key]: !value })}
                    className={`w-12 h-6 rounded-full ${value ? 'bg-amber-500' : 'bg-zinc-700'} relative`}
                  >
                    <View className={`w-5 h-5 rounded-full bg-white absolute top-0.5 ${value ? 'right-0.5' : 'left-0.5'}`} />
                  </Pressable>
                </View>
              ))}
            </View>
          </View>
        </View>
      </Modal>

      {/* Help & Support Modal */}
      <Modal visible={showHelpModal} animationType="slide" transparent={true} onRequestClose={() => setShowHelpModal(false)}>
        <View className="flex-1 bg-black/50 justify-end">
          <View className="bg-zinc-900 rounded-t-3xl p-5 pb-8">
            <View className="flex-row items-center justify-between mb-6">
              <Text className="text-white text-xl font-bold">Help & Support</Text>
              <Pressable onPress={() => setShowHelpModal(false)}>
                <Ionicons name="close" size={24} color="#a1a1aa" />
              </Pressable>
            </View>
            <View className="space-y-4">
              <Pressable className="flex-row items-center p-4 bg-zinc-800 rounded-xl">
                <Ionicons name="chatbubbles-outline" size={24} color="#f59e0b" />
                <Text className="text-white ml-3 flex-1">Live Chat</Text>
                <Ionicons name="chevron-forward" size={20} color="#71717a" />
              </Pressable>
              <Pressable className="flex-row items-center p-4 bg-zinc-800 rounded-xl">
                <Ionicons name="mail-outline" size={24} color="#f59e0b" />
                <Text className="text-white ml-3 flex-1">Email Support</Text>
                <Text className="text-zinc-500 text-sm">support@shopapp.com</Text>
              </Pressable>
              <Pressable className="flex-row items-center p-4 bg-zinc-800 rounded-xl">
                <Ionicons name="call-outline" size={24} color="#f59e0b" />
                <Text className="text-white ml-3 flex-1">Call Us</Text>
                <Text className="text-zinc-500 text-sm">+91 1800-123-4567</Text>
              </Pressable>
              <View className="p-4 bg-zinc-800 rounded-xl">
                <Text className="text-white font-semibold mb-2">FAQs</Text>
                <Text className="text-zinc-400 text-sm">• How do I track my order?{'\n'}• What is the return policy?{'\n'}• How can I change my password?</Text>
              </View>
            </View>
          </View>
        </View>
      </Modal>

      {/* Terms & Conditions Modal */}
      <Modal visible={showTermsModal} animationType="slide" transparent={true} onRequestClose={() => setShowTermsModal(false)}>
        <View className="flex-1 bg-black/50 justify-end">
          <View className="bg-zinc-900 rounded-t-3xl p-5 pb-8 max-h-[80%]">
            <View className="flex-row items-center justify-between mb-4">
              <Text className="text-white text-xl font-bold">Terms & Conditions</Text>
              <Pressable onPress={() => setShowTermsModal(false)}>
                <Ionicons name="close" size={24} color="#a1a1aa" />
              </Pressable>
            </View>
            <ScrollView>
              <Text className="text-zinc-400 text-sm leading-relaxed">
                Last updated: June 2026{'\n\n'}
                <Text className="text-white font-semibold">1. Acceptance of Terms{'\n'}</Text>
                By accessing and using ShopApp, you agree to be bound by these Terms & Conditions.{'\n\n'}
                <Text className="text-white font-semibold">2. User Accounts{'\n'}</Text>
                You are responsible for maintaining the confidentiality of your account credentials.{'\n\n'}
                <Text className="text-white font-semibold">3. Products & Pricing{'\n'}</Text>
                All prices are in Indian Rupees (INR). We reserve the right to modify prices without notice.{'\n\n'}
                <Text className="text-white font-semibold">4. Shipping & Delivery{'\n'}</Text>
                Delivery times are estimates. We are not liable for delays beyond our control.{'\n\n'}
                <Text className="text-white font-semibold">5. Returns & Refunds{'\n'}</Text>
                Products can be returned within 7 days of delivery if unused and in original packaging.{'\n\n'}
                <Text className="text-white font-semibold">6. Limitation of Liability{'\n'}</Text>
                ShopApp shall not be liable for any indirect, incidental, or consequential damages.
              </Text>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Privacy Policy Modal */}
      <Modal visible={showPrivacyModal} animationType="slide" transparent={true} onRequestClose={() => setShowPrivacyModal(false)}>
        <View className="flex-1 bg-black/50 justify-end">
          <View className="bg-zinc-900 rounded-t-3xl p-5 pb-8 max-h-[80%]">
            <View className="flex-row items-center justify-between mb-4">
              <Text className="text-white text-xl font-bold">Privacy Policy</Text>
              <Pressable onPress={() => setShowPrivacyModal(false)}>
                <Ionicons name="close" size={24} color="#a1a1aa" />
              </Pressable>
            </View>
            <ScrollView>
              <Text className="text-zinc-400 text-sm leading-relaxed">
                Last updated: June 2026{'\n\n'}
                <Text className="text-white font-semibold">1. Information We Collect{'\n'}</Text>
                We collect personal information such as name, email, address, and payment details to process your orders.{'\n\n'}
                <Text className="text-white font-semibold">2. How We Use Your Information{'\n'}</Text>
                Your information is used to process orders, communicate updates, and improve our services.{'\n\n'}
                <Text className="text-white font-semibold">3. Data Security{'\n'}</Text>
                We implement industry-standard security measures to protect your personal information.{'\n\n'}
                <Text className="text-white font-semibold">4. Third-Party Services{'\n'}</Text>
                We may share data with trusted partners for payment processing and shipping purposes only.{'\n\n'}
                <Text className="text-white font-semibold">5. Your Rights{'\n'}</Text>
                You have the right to access, modify, or delete your personal information at any time.{'\n\n'}
                <Text className="text-white font-semibold">6. Cookies{'\n'}</Text>
                We use cookies to enhance your browsing experience and analyze site traffic.
              </Text>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
