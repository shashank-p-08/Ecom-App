import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { Pressable, SafeAreaView, ScrollView, Text, View } from 'react-native';

export default function Landing() {
  const router = useRouter();

  return (
    <SafeAreaView className="flex-1 bg-zinc-950">
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} className="flex-1 px-6 py-12">
        
        {/* Top bar */}
        <View className="flex-row justify-between items-center mt-4">
          <View>
            <Text className="text-zinc-500 text-xs font-semibold uppercase tracking-widest">Luxury Collection</Text>
            <Text className="text-white text-2xl font-bold tracking-tight mt-1">Ecom-App</Text>
          </View>
          <View className="h-10 w-10 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center">
            <Text className="text-amber-500 font-bold">✨</Text>
          </View>
        </View>

        {/* Hero Banner Section */}
        <View className="mt-10 bg-linear-to-br from-zinc-900 via-zinc-900 to-amber-950/20 border border-zinc-800 rounded-3xl p-6 relative overflow-hidden">
          {/* Subtle background glow */}
          <View className="absolute top-[-50px] right-[-50px] w-48 h-48 bg-amber-500/10 rounded-full blur-3xl" />
          
          <Text className="text-amber-500 text-xs font-semibold tracking-wider uppercase">New Arrivals</Text>
          <Text className="text-white text-3xl font-extrabold tracking-tight mt-2 leading-none">
            Summer {'\n'}Minimalism
          </Text>
          <Text className="text-zinc-400 text-sm mt-3 max-w-[220px] leading-relaxed">
            Discover curated essential products designed for modern lifestyle.
          </Text>
          
          <Pressable 
            onPress={() => router.push('/(tabs)')}
            className="bg-white px-5 py-3 rounded-full mt-6 self-start active:opacity-85 shadow-lg shadow-white/5"
          >
            <Text className="text-black font-semibold text-xs uppercase tracking-wider">Explore Now</Text>
          </Pressable>
        </View>

        {/* Categories Section */}
        <View className="mt-10">
          <View className="flex-row justify-between items-center">
            <Text className="text-white font-bold text-lg tracking-tight">Categories</Text>
            <Text className="text-amber-500 text-xs font-semibold">See All</Text>
          </View>

          <View className="flex-row gap-3 mt-4">
            {['Apparel', 'Accessories', 'Living', 'Tech'].map((category, idx) => (
              <View 
                key={category} 
                className={`flex-1 py-4 rounded-2xl border items-center justify-center ${
                  idx === 0 
                    ? 'bg-amber-500/10 border-amber-500/20' 
                    : 'bg-zinc-900/50 border-zinc-800'
                }`}
              >
                <Text className={`text-xs font-semibold ${idx === 0 ? 'text-amber-500' : 'text-zinc-400'}`}>
                  {category}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* Featured Items Grid Mock */}
        <View className="mt-10 flex-1 justify-end">
          <View className="bg-zinc-900/40 border border-zinc-900 rounded-3xl p-5 items-center">
            <Text className="text-zinc-500 text-center text-xs">
              ⚡ Tailwind CSS v4 & NativeWind v5 is live!
            </Text>
            <Text className="text-zinc-300 text-center text-sm font-medium mt-1">
              Start editing <Text className="font-mono text-amber-500">app/index.tsx</Text> to build your e-commerce application.
            </Text>
          </View>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}
