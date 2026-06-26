import { Ionicons } from '@expo/vector-icons';
import React, { useRef } from 'react';
import { Animated, Image, PanResponder, Pressable, StyleSheet, Text, View } from 'react-native';
import { CartItem } from '../context/CartContext';

const SWIPE_THRESHOLD = -80;

interface CartItemCardProps {
  item: CartItem;
  onUpdateQuantity: (id: number, quantity: number) => void;
  onRemove: (id: number) => void;
  onMoveToWishlist?: (productId: number) => void;
  maxQuantity?: number;
}

export default function CartItemCard({
  item,
  onUpdateQuantity,
  onRemove,
  onMoveToWishlist,
  maxQuantity = 10,
}: CartItemCardProps) {
  const translateX = useRef(new Animated.Value(0)).current;
  const itemHeight = useRef(new Animated.Value(1)).current;
  const itemOpacity = useRef(new Animated.Value(1)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handleRemoveWithAnimation = () => {
    Animated.parallel([
      Animated.timing(itemHeight, {
        toValue: 0,
        duration: 300,
        useNativeDriver: false,
      }),
      Animated.timing(itemOpacity, {
        toValue: 0,
        duration: 250,
        useNativeDriver: false,
      }),
    ]).start(() => {
      onRemove(item.id);
    });
  };

  const handleSwipeDelete = () => {
    Animated.timing(translateX, {
      toValue: -400,
      duration: 200,
      useNativeDriver: true,
    }).start(() => {
      handleRemoveWithAnimation();
    });
  };

  const resetSwipe = () => {
    Animated.spring(translateX, {
      toValue: 0,
      useNativeDriver: true,
      friction: 8,
    }).start();
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => false,
      onMoveShouldSetPanResponder: (_, gestureState) => {
        // Only claim the gesture if the user is swiping horizontally
        return Math.abs(gestureState.dx) > 10 && Math.abs(gestureState.dx) > Math.abs(gestureState.dy);
      },
      onPanResponderMove: (_, gestureState) => {
        if (gestureState.dx < 0) {
          translateX.setValue(Math.max(gestureState.dx, -120));
        }
      },
      onPanResponderRelease: (_, gestureState) => {
        if (gestureState.dx < SWIPE_THRESHOLD) {
          handleSwipeDelete();
        } else {
          resetSwipe();
        }
      },
    })
  ).current;

  const animatePress = () => {
    Animated.sequence([
      Animated.spring(scaleAnim, {
        toValue: 0.95,
        useNativeDriver: true,
        friction: 5,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        useNativeDriver: true,
        friction: 5,
      }),
    ]).start();
  };

  const lineTotal = item.price * item.quantity;

  return (
    <Animated.View
      style={[
        styles.wrapper,
        {
          opacity: itemOpacity,
          transform: [{ scaleY: itemHeight }],
        },
      ]}
    >
      {/* Swipe Background */}
      <View style={styles.swipeBackground}>
        <View style={styles.swipeActionLeft}>
          {onMoveToWishlist && (
            <Pressable
              onPress={() => {
                onMoveToWishlist(item.product_id);
                handleRemoveWithAnimation();
              }}
              style={styles.wishlistAction}
            >
              <Ionicons name="heart" size={20} color="#fff" />
              <Text style={styles.swipeActionText}>Wishlist</Text>
            </Pressable>
          )}
        </View>
        <View style={styles.swipeActionRight}>
          <Pressable onPress={handleSwipeDelete} style={styles.deleteAction}>
            <Ionicons name="trash" size={20} color="#fff" />
            <Text style={styles.swipeActionText}>Delete</Text>
          </Pressable>
        </View>
      </View>

      {/* Card Content */}
      <Animated.View
        {...panResponder.panHandlers}
        style={[
          styles.card,
          {
            transform: [{ translateX }, { scale: scaleAnim }],
          },
        ]}
      >
        {/* Product Image */}
        <View style={styles.imageContainer}>
          <Image source={{ uri: item.image }} style={styles.image} resizeMode="cover" />
        </View>

        {/* Product Info */}
        <View style={styles.info}>
          <Text style={styles.name} numberOfLines={2}>
            {item.name}
          </Text>
          <Text style={styles.category}>{item.category}</Text>
          <View style={styles.priceRow}>
            <Text style={styles.price}>₹{item.price.toLocaleString('en-IN')}</Text>
            {item.quantity > 1 && (
              <Text style={styles.lineTotal}>
                = ₹{lineTotal.toLocaleString('en-IN')}
              </Text>
            )}
          </View>

          {/* Quantity Stepper */}
          <View style={styles.quantityRow}>
            <Pressable
              onPress={() => {
                animatePress();
                onUpdateQuantity(item.id, item.quantity - 1);
              }}
              style={[
                styles.quantityBtn,
                item.quantity <= 1 && styles.quantityBtnDanger,
              ]}
            >
              {item.quantity <= 1 ? (
                <Ionicons name="trash-outline" size={14} color="#ef4444" />
              ) : (
                <Ionicons name="remove" size={16} color="#a1a1aa" />
              )}
            </Pressable>

            <View style={styles.quantityDisplay}>
              <Text style={styles.quantityText}>{item.quantity}</Text>
            </View>

            <Pressable
              onPress={() => {
                if (item.quantity < maxQuantity) {
                  animatePress();
                  onUpdateQuantity(item.id, item.quantity + 1);
                }
              }}
              style={[
                styles.quantityBtnAdd,
                item.quantity >= maxQuantity && styles.quantityBtnDisabled,
              ]}
            >
              <Ionicons
                name="add"
                size={16}
                color={item.quantity >= maxQuantity ? '#71717a' : '#000'}
              />
            </Pressable>
          </View>
        </View>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: 12,
    borderRadius: 16,
    overflow: 'hidden',
  },
  swipeBackground: {
    ...StyleSheet.absoluteFillObject,
    flexDirection: 'row',
    borderRadius: 16,
  },
  swipeActionLeft: {
    flex: 1,
    backgroundColor: '#f59e0b',
    justifyContent: 'center',
    alignItems: 'flex-start',
    paddingLeft: 20,
    borderRadius: 16,
  },
  swipeActionRight: {
    flex: 1,
    backgroundColor: '#ef4444',
    justifyContent: 'center',
    alignItems: 'flex-end',
    paddingRight: 20,
    borderRadius: 16,
  },
  wishlistAction: {
    alignItems: 'center',
    gap: 4,
  },
  deleteAction: {
    alignItems: 'center',
    gap: 4,
  },
  swipeActionText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '600',
  },
  card: {
    backgroundColor: '#18181b',
    borderRadius: 16,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
  },
  imageContainer: {
    width: 80,
    height: 80,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#27272a',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  info: {
    flex: 1,
    marginLeft: 14,
  },
  name: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 2,
    lineHeight: 18,
  },
  category: {
    color: '#71717a',
    fontSize: 11,
    marginBottom: 4,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  price: {
    color: '#f59e0b',
    fontSize: 16,
    fontWeight: '700',
  },
  lineTotal: {
    color: '#a1a1aa',
    fontSize: 12,
  },
  quantityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 0,
  },
  quantityBtn: {
    width: 32,
    height: 32,
    backgroundColor: '#27272a',
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quantityBtnDanger: {
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
  },
  quantityBtnAdd: {
    width: 32,
    height: 32,
    backgroundColor: '#f59e0b',
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quantityBtnDisabled: {
    backgroundColor: '#3f3f46',
  },
  quantityDisplay: {
    width: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quantityText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
});
