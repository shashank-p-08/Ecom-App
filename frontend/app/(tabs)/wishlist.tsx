import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { Image, Pressable, SafeAreaView, ScrollView, Text, View } from 'react-native';
import { useCart } from '../../context/CartContext';

export default function Wishlist() {
  const { wishlist, removeFromWishlist, addToCart, cart, updateQuantity } = useCart();

  const isInCart = (productId: number) => {
    return cart.some(item => item.product_id === productId);
  };

  const getCartQuantity = (productId: number) => {
    const cartItem = cart.find(item => item.product_id === productId);
    return cartItem ? cartItem.quantity : 0;
  };

  const handleAddToCart = (item: any) => {
    const productId = item.product_id ?? item.id;
    addToCart(productId, 1);
  };

  if (wishlist.length === 0) {
    return (
      <SafeAreaView className="flex-1 bg-zinc-950">
        <StatusBar style="light" />
        <View className="flex-1 items-center justify-center px-6">
          <Text className="text-zinc-500 text-4xl mb-4">❤️</Text>
          <Text className="text-white text-2xl font-bold mb-2">Your Wishlist</Text>
          <Text className="text-zinc-400 text-center">
            Your wishlist is empty. Start adding products you love!
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-zinc-950">
      <StatusBar style="light" />
      
      {/* Header */}
      <View className="px-5 pt-7 pb-3">
        <Text className="text-white text-3xl font-bold">Wishlist</Text>
        <Text className="text-zinc-400 text-sm mt-0.5">{wishlist.length} items</Text>
      </View>

      {/* Wishlist Items */}
      <ScrollView className="flex-1 px-5 pb-24" showsVerticalScrollIndicator={false}>
        {wishlist.map((item) => (
          <View 
            key={item.id} 
            className="bg-zinc-900 rounded-xl p-4 mb-3 flex-row items-center"
          >
            <View className="bg-zinc-800 w-20 h-20 rounded-lg overflow-hidden mr-4">
              <Image source={{ uri: item.image }} className="w-full h-full" resizeMode="cover" />
            </View>
            
            <View className="flex-1">
              <Text className="text-white font-semibold text-sm mb-1" numberOfLines={1}>
                {item.name}
              </Text>
              <Text className="text-zinc-500 text-xs mb-2">{item.category}</Text>
              <Text className="text-amber-500 font-bold">₹{item.price}</Text>
            </View>

            <View className="flex-col gap-2">
              <Pressable
                onPress={() => removeFromWishlist(item.id)}
                className="w-8 h-8 bg-red-500/20 rounded-lg items-center justify-center"
              >
                <Ionicons name="heart" size={18} color="#ef4444" />
              </Pressable>
              {isInCart(item.product_id) ? (
                <View className="flex-row items-center gap-1">
                  <Pressable
                    onPress={() => {
                      const cartItem = cart.find(c => c.product_id === item.product_id);
                      if (cartItem) updateQuantity(cartItem.id, getCartQuantity(item.product_id) - 1);
                    }}
                    className="bg-zinc-800 w-7 h-7 rounded-lg items-center justify-center"
                  >
                    <Text className="text-white font-bold text-sm">-</Text>
                  </Pressable>
                  <Text className="text-white font-semibold text-sm w-5 text-center">{getCartQuantity(item.product_id)}</Text>
                  <Pressable
                    onPress={() => handleAddToCart(item)}
                    className="bg-green-500 w-7 h-7 rounded-lg items-center justify-center"
                  >
                    <Text className="text-black font-bold text-sm">+</Text>
                  </Pressable>
                </View>
              ) : (
                <Pressable 
                  onPress={() => handleAddToCart(item)}
                  className="bg-amber-500 w-8 h-8 rounded-lg items-center justify-center"
                >
                  <Ionicons name="cart" size={18} color="#000" />
                </Pressable>
              )}
            </View>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}
