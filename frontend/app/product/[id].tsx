import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Image, Pressable, SafeAreaView, ScrollView, Text, View } from 'react-native';
import { useCart } from '../../context/CartContext';
import { productAPI } from '../../services/api';

export default function ProductDetail() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { addToCart, cart, updateQuantity, addToWishlist, removeFromWishlist, isInWishlist, wishlist } = useCart();
  
  const productId = parseInt(id as string);
  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadProduct();
  }, [productId]);

  const loadProduct = async () => {
    try {
      setLoading(true);
      const data = await productAPI.getById(productId);
      setProduct(data);
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Failed to load product');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-zinc-950">
        <StatusBar style="light" />
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#f59e0b" />
        </View>
      </SafeAreaView>
    );
  }

  if (!product || error) {
    return (
      <SafeAreaView className="flex-1 bg-zinc-950">
        <StatusBar style="light" />
        <View className="flex-1 items-center justify-center px-6">
          <Text className="text-white text-xl mb-4">Product not found</Text>
          {error && <Text className="text-zinc-400 text-center">{error}</Text>}
          <Pressable onPress={() => router.back()} className="mt-4 bg-amber-500 py-3 px-6 rounded-lg">
            <Text className="text-black font-bold">Go Back</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const cartItem = cart.find(item => item.product_id === product.id);
  const isInCart = Boolean(cartItem);
  const cartQuantity = cartItem ? cartItem.quantity : 0;

  const handleAddToCart = () => {
    addToCart(product.id, 1);
  };

  const handleToggleWishlist = () => {
    if (isInWishlist(product.id)) {
      const wishlistItem = wishlist.find((item) => item.product_id === product.id);
      if (wishlistItem) {
        removeFromWishlist(wishlistItem.id);
      }
    } else {
      addToWishlist(product.id);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-zinc-950">
      <StatusBar style="light" />
      
      {/* Header */}
      <View className="absolute top-0 left-0 right-0 z-10 px-5 pt-12 pb-4 flex-row justify-between items-center">
        <Pressable onPress={() => router.back()} className="w-10 h-10 bg-zinc-900/80 rounded-full items-center justify-center backdrop-blur-sm">
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </Pressable>
        <Pressable onPress={handleToggleWishlist} className="w-10 h-10 bg-zinc-900/80 rounded-full items-center justify-center backdrop-blur-sm">
          <Ionicons name={isInWishlist(product.id) ? "heart" : "heart-outline"} size={24} color={isInWishlist(product.id) ? "#ef4444" : "#fff"} />
        </Pressable>
      </View>

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Product Image */}
        <View className="h-80">
          <Image source={{ uri: product.image }} className="w-full h-full" resizeMode="cover" />
        </View>

        {/* Product Info */}
        <View className="flex-1 bg-zinc-950 -mt-6 rounded-t-3xl px-5 pt-6 pb-24">
          <Text className="text-white text-2xl font-bold mb-2">{product.name}</Text>

          <Text className="text-zinc-400 text-sm mb-2">{product.category}</Text>

          <Text className="text-amber-500 text-3xl font-bold mb-4">₹{product.price}</Text>

          <Text className="text-white text-lg font-semibold mb-2">Description</Text>
          <Text className="text-zinc-400 text-sm leading-relaxed mb-6">{product.description}</Text>

          {/* Features */}
          <View className="bg-zinc-900 rounded-xl p-4 mb-6">
            <Text className="text-white font-semibold mb-3">Key Features</Text>
            <View className="space-y-2">
              <View className="flex-row items-center">
                <Ionicons name="checkmark-circle" size={20} color="#10b981" />
                <Text className="text-zinc-400 text-sm ml-2">High quality material</Text>
              </View>
              <View className="flex-row items-center">
                <Ionicons name="checkmark-circle" size={20} color="#10b981" />
                <Text className="text-zinc-400 text-sm ml-2">1 Year warranty</Text>
              </View>
              <View className="flex-row items-center">
                <Ionicons name="checkmark-circle" size={20} color="#10b981" />
                <Text className="text-zinc-400 text-sm ml-2">Free shipping</Text>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Bottom Action Bar */}
      <View className="absolute bottom-10 left-0 right-0 px-5 py-6 bg-zinc-900 border-t border-zinc-800">
        {isInCart ? (
          <View className="flex-row items-center gap-3">
            <Pressable
              onPress={() => cartItem && updateQuantity(cartItem.id, cartQuantity - 1)}
              className="w-12 h-12 bg-zinc-800 rounded-xl items-center justify-center"
            >
              <Ionicons name="remove" size={24} color="#fff" />
            </Pressable>
            <View className="flex-1 h-12 bg-zinc-800 rounded-xl items-center justify-center">
              <Text className="text-white font-bold text-lg">{cartQuantity}</Text>
            </View>
            <Pressable
              onPress={() => cartItem && updateQuantity(cartItem.id, cartQuantity + 1)}
              className="w-12 h-12 bg-amber-500 rounded-xl items-center justify-center"
            >
              <Ionicons name="add" size={24} color="#000" />
            </Pressable>
          </View>
        ) : (
          <Pressable
            onPress={handleAddToCart}
            className="bg-amber-500 py-4 rounded-xl items-center"
          >
            <Text className="text-black font-bold text-lg">Add to Cart</Text>
          </Pressable>
        )}
      </View>
    </SafeAreaView>
  );
}
