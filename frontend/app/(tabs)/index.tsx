import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Image, Pressable, SafeAreaView, ScrollView, Text, View } from 'react-native';
import { useCart } from '../../context/CartContext';
import { productAPI } from '../../services/api';
import AiSearchBar from '../../components/AiSearchBar';
import { ScoredProduct } from '../../services/ai-search';

interface Product {
  id: number;
  name: string;
  price: number;
  category: string;
  image: string;
  description: string;
  rating: number;
  reviews: number;
}

const DEFAULT_CATEGORIES = ['All', 'Electronics', 'Clothing', 'Home', 'Sports', 'Books'];

export default function Home() {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<string[]>(DEFAULT_CATEGORIES);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [aiResults, setAiResults] = useState<ScoredProduct[] | null>(null);
  const [aiSearching, setAiSearching] = useState(false);
  const [aiIntent, setAiIntent] = useState<string | null>(null);
  const { addToCart, cart, updateQuantity, removeFromCart, isAuthenticated } = useCart();
  const router = useRouter();

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await productAPI.getAll();
      setProducts(response.data || response); // Support both paginated and unpaginated for safety
    } catch (err) {
      console.error('Error fetching products:', err);
      setError('Failed to load products. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const data = await productAPI.getCategories();
      if (Array.isArray(data) && data.length > 0) {
        setCategories(data);
      }
    } catch (err) {
      console.error('Error fetching categories:', err);
    }
  };

  const filteredProducts = selectedCategory === 'All' 
    ? products.filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase()))
    : products.filter(p => p.category === selectedCategory && p.name.toLowerCase().includes(searchQuery.toLowerCase()));

  // AI Search handlers
  const handleAiSearchResults = (results: ScoredProduct[], query: string, intent: string, latencyMs: number) => {
    setAiResults(results);
    setAiIntent(intent);
  };

  const handleAiSearchClear = () => {
    setAiResults(null);
    setAiIntent(null);
  };

  // Convert AI results to Product format for the grid
  const displayProducts: Product[] = aiResults
    ? aiResults.map(r => ({
        id: r.productId,
        name: r.name,
        price: r.price,
        category: r.category,
        image: r.image,
        description: r.description,
        rating: r.rating,
        reviews: r.reviews,
      }))
    : filteredProducts;

  const handleAddToCart = async (product: Product) => {
    if (!isAuthenticated) {
      router.push('/auth');
      return;
    }
    await addToCart(product.id, 1);
  };

  const handleUpdateQuantity = async (cartItemId: number, newQuantity: number) => {
    if (newQuantity <= 0) {
      await removeFromCart(cartItemId);
    } else {
      await updateQuantity(cartItemId, newQuantity);
    }
  };

  const isInCart = (productId: number) => {
    return cart.some(item => item.product_id === productId);
  };

  const getCartItem = (productId: number) => {
    return cart.find(item => item.product_id === productId);
  };

  const handleProductPress = (productId: number) => {
    router.push(`/product/${productId}`);
  };

  return (
    <SafeAreaView className="flex-1 bg-zinc-950">
      <StatusBar style="light" />
      
      {/* Header */}
      <View className="px-5 pt-7 pb-3">
        <View className="flex-row justify-between items-center mb-3">
          <View>
            <Text className="text-white text-3xl font-bold">Shop</Text>
            <Text className="text-zinc-400 text-sm mt-0.5">Discover products</Text>
          </View>
        </View>
        
        {/* AI Search Bar */}
        <AiSearchBar
          onSearchResults={handleAiSearchResults}
          onClear={handleAiSearchClear}
          onLoadingChange={setAiSearching}
        />
      </View>

      {/* Category Tabs */}
      <View className="px-5 py-2">
        <View className="flex-row gap-2">
          {categories.map((category) => (
            <Pressable
              key={category}
              onPress={() => setSelectedCategory(category)}
              className={`px-3 py-1.5 rounded-full ${
                selectedCategory === category 
                  ? 'bg-amber-500' 
                  : 'bg-zinc-900'
              }`}
            >
              <Text className={`text-[11px] font-medium ${
                selectedCategory === category ? 'text-black' : 'text-zinc-400'
              }`}>
                {category}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      {/* Products Grid */}
      <ScrollView className="flex-1 px-5 pb-24" showsVerticalScrollIndicator={false}>
        {loading ? (
          <View className="flex-1 items-center justify-center py-20">
            <ActivityIndicator size="large" color="#f59e0b" />
            <Text className="text-zinc-400 mt-4">Loading products...</Text>
          </View>
        ) : error ? (
          <View className="flex-1 items-center justify-center py-20 px-8">
            <Ionicons name="wifi-outline" size={48} color="#71717a" />
            <Text className="text-white text-lg font-semibold mt-4 text-center">Connection Error</Text>
            <Text className="text-zinc-400 text-sm mt-2 text-center">{error}</Text>
            <Text className="text-zinc-500 text-xs mt-4 text-center">Make sure backend is running on your computer</Text>
            <Pressable 
              onPress={fetchProducts}
              className="bg-amber-500 px-6 py-3 rounded-full mt-6"
            >
              <Text className="text-black font-semibold">Retry</Text>
            </Pressable>
          </View>
        ) : (
        <View className="flex-row flex-wrap gap-3">
          {aiResults && (
            <View className="w-full mb-2">
              <Text className="text-zinc-400 text-xs">
                {aiResults.length} AI result{aiResults.length !== 1 ? 's' : ''} found
              </Text>
            </View>
          )}
          {displayProducts.map((product) => (
            <Pressable
              key={product.id}
              onPress={() => handleProductPress(product.id)}
              className="w-[47%] bg-zinc-900 rounded-xl overflow-hidden"
            >
              <View className="bg-zinc-800 h-32 items-center justify-center relative">
                <Image source={{ uri: product.image }} className="w-full h-full" resizeMode="cover" />
                {isInCart(product.id) && (
                  <View className="absolute top-2 right-2 bg-green-500 px-2 py-1 rounded-full">
                    <Text className="text-black text-xs font-bold">{getCartItem(product.id)?.quantity}</Text>
                  </View>
                )}
              </View>
              <View className="p-3">
                <Text className="text-white font-semibold text-sm mb-1" numberOfLines={2}>
                  {product.name}
                </Text>
                <Text className="text-zinc-500 text-xs mb-1">{product.category}</Text>
                {product.rating && (
                  <View className="flex-row items-center mb-2">
                    <Ionicons name="star" size={12} color="#f59e0b" />
                    <Text className="text-amber-500 text-xs ml-1">{product.rating}</Text>
                    <Text className="text-zinc-500 text-xs ml-1">({product.reviews})</Text>
                  </View>
                )}
                <View className="flex-row justify-between items-center">
                  <Text className="text-amber-500 font-bold text-lg">₹{product.price}</Text>
                  {isInCart(product.id) ? (
                    <View className="flex-row items-center gap-1">
                      <Pressable
                        onPress={() => handleUpdateQuantity(getCartItem(product.id)!.id, (getCartItem(product.id)?.quantity || 1) - 1)}
                        className="bg-zinc-800 w-7 h-7 rounded-lg items-center justify-center"
                      >
                        <Text className="text-white font-bold text-sm">-</Text>
                      </Pressable>
                      <Text className="text-white font-semibold text-sm w-5 text-center">{getCartItem(product.id)?.quantity}</Text>
                      <Pressable
                        onPress={() => handleUpdateQuantity(getCartItem(product.id)!.id, (getCartItem(product.id)?.quantity || 0) + 1)}
                        className="bg-green-500 w-7 h-7 rounded-lg items-center justify-center"
                      >
                        <Text className="text-black font-bold text-sm">+</Text>
                      </Pressable>
                    </View>
                  ) : (
                    <Pressable 
                      onPress={() => handleAddToCart(product)}
                      className="bg-amber-500 w-8 h-8 rounded-lg items-center justify-center"
                    >
                      <Text className="text-black font-bold text-lg">+</Text>
                    </Pressable>
                  )}
                </View>
              </View>
            </Pressable>
          ))}
        </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
