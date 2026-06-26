import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { Alert, Modal, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useCart } from '../../context/CartContext';
import { orderAPI, returnAPI } from '../../services/api';

export default function Orders() {
  const { orders, refreshOrders } = useCart();
  const [selectedOrder, setSelectedOrder] = React.useState<any>(null);
  const [showTrackingModal, setShowTrackingModal] = React.useState(false);
  const [showReturnModal, setShowReturnModal] = React.useState(false);
  const [returnReason, setReturnReason] = React.useState('');

  const sortedOrders = [...orders].sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Delivered': return { bg: '#16a34a33', text: '#16a34a' };
      case 'Shipped': return { bg: '#2563eb33', text: '#3b82f6' };
      case 'Processing': return { bg: '#d9770633', text: '#f59e0b' };
      case 'Cancelled': return { bg: '#dc262633', text: '#ef4444' };
      case 'Returned': return { bg: '#7c3aed33', text: '#8b5cf6' };
      default: return { bg: '#71717a33', text: '#71717a' };
    }
  };

  const handleTrackOrder = (order: any) => {
    setSelectedOrder(order);
    setShowTrackingModal(true);
  };

  const handleCancelOrder = async (order: any) => {
    Alert.alert('Cancel Order', 'Are you sure you want to cancel this order?', [
      { text: 'No', style: 'cancel' },
      {
        text: 'Yes',
        style: 'destructive',
        onPress: async () => {
          try {
            await orderAPI.cancel(order.id);
            await refreshOrders();
            if (selectedOrder?.id === order.id) {
              setSelectedOrder({ ...selectedOrder, status: 'Cancelled' });
            }
            Alert.alert('Success', 'Order cancelled successfully');
          } catch (error: any) {
            Alert.alert('Error', error.message || 'Failed to cancel order');
          }
        },
      },
    ]);
  };

  const handleReturnOrder = (order: any) => {
    setSelectedOrder(order);
    setShowReturnModal(true);
  };

  const handleSubmitReturn = async () => {
    if (!returnReason.trim()) {
      Alert.alert('Error', 'Please provide a reason for return');
      return;
    }
    try {
      const itemIds = selectedOrder.items.map((item: any) => item.id);
      await returnAPI.request({
        order_id: selectedOrder.id,
        reason: returnReason,
        item_ids: itemIds,
      });
      Alert.alert('Success', 'Return request submitted successfully');
      setShowReturnModal(false);
      setReturnReason('');
      await refreshOrders();
      if (selectedOrder?.id) {
        setSelectedOrder({ ...selectedOrder, status: 'Returned' });
      }
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to submit return request');
    }
  };

  const isCancelled = (status: string) => status === 'Cancelled';
  const isReturned = (status: string) => status === 'Returned';

  const timelineIconBg = (step: string, status: string) => {
    if (isCancelled(status)) return '#27272a';
    if (step === 'placed') return '#16a34a';
    if (step === 'processing') {
      if (status === 'Processing' || status === 'Shipped' || status === 'Delivered' || status === 'Returned') return status === 'Processing' ? '#f59e0b' : '#16a34a';
      return '#27272a';
    }
    if (step === 'shipped') return (status === 'Shipped' || status === 'Delivered' || status === 'Returned') ? '#16a34a' : '#27272a';
    if (step === 'delivered') return (status === 'Delivered' || status === 'Returned') ? '#16a34a' : '#27272a';
    return '#27272a';
  };

  const timelineIconColor = (step: string, status: string) => {
    if (isCancelled(status)) return '#71717a';
    if (step === 'placed') return '#000';
    if (step === 'processing') {
      return (status === 'Processing' || status === 'Shipped' || status === 'Delivered' || status === 'Returned') ? '#000' : '#71717a';
    }
    if (step === 'shipped') return (status === 'Shipped' || status === 'Delivered' || status === 'Returned') ? '#000' : '#71717a';
    if (step === 'delivered') return (status === 'Delivered' || status === 'Returned') ? '#000' : '#71717a';
    return '#71717a';
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="light" />

      <View style={styles.header}>
        <Text style={styles.headerTitle}>Orders</Text>
        <Text style={styles.headerSubtitle}>{orders.length} orders</Text>
      </View>

      {sortedOrders.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>📦</Text>
          <Text style={styles.emptyTitle}>Your Orders</Text>
          <Text style={styles.emptyText}>No orders yet. Start shopping to see your order history!</Text>
        </View>
      ) : (
        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          {sortedOrders.map((order) => {
            const statusColor = getStatusColor(order.status);
            return (
              <Pressable key={order.id} style={styles.orderCard}>
                <View style={styles.orderHeader}>
                  <View>
                    <Text style={styles.orderId}>Order #{order.id}</Text>
                    <Text style={styles.orderDate}>{new Date(order.created_at).toLocaleDateString()}</Text>
                  </View>
                  <View style={[styles.statusBadge, { backgroundColor: statusColor.bg }]}>
                    <Text style={[styles.statusText, { color: statusColor.text }]}>{order.status}</Text>
                  </View>
                </View>

                <View style={styles.divider}>
                  {order.items.map((item: any, index: number) => (
                    <View key={index} style={styles.itemRow}>
                      <Text style={styles.itemName}>{item.name} x{item.quantity}</Text>
                      <Text style={styles.itemPrice}>₹{item.price * item.quantity}</Text>
                    </View>
                  ))}
                </View>

                <View style={styles.totalRow}>
                  <Text style={styles.totalLabel}>Total</Text>
                  <Text style={styles.totalValue}>₹{order.total}</Text>
                </View>

                <View style={styles.actionRow}>
                  <Pressable onPress={() => handleTrackOrder(order)} style={styles.trackBtn}>
                    <Text style={styles.trackBtnText}>Track Order</Text>
                  </Pressable>
                  {order.status !== 'Delivered' && order.status !== 'Cancelled' && (
                    <Pressable onPress={() => handleCancelOrder(order)} style={styles.cancelBtn}>
                      <Text style={styles.cancelBtnText}>Cancel</Text>
                    </Pressable>
                  )}
                  {order.status === 'Delivered' && (
                    <Pressable onPress={() => handleReturnOrder(order)} style={styles.returnBtn}>
                      <Text style={styles.returnBtnText}>Return</Text>
                    </Pressable>
                  )}
                </View>
              </Pressable>
            );
          })}
        </ScrollView>
      )}

      {/* Tracking Modal */}
      <Modal visible={showTrackingModal} animationType="slide" transparent onRequestClose={() => setShowTrackingModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Track Order</Text>
              <Pressable onPress={() => setShowTrackingModal(false)}>
                <Ionicons name="close" size={24} color="#a1a1aa" />
              </Pressable>
            </View>

            {selectedOrder && (
              <View>
                <View style={styles.orderInfoBox}>
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Order ID</Text>
                    <Text style={styles.infoValue}>Order #{selectedOrder.id}</Text>
                  </View>
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Status</Text>
                    <View style={[styles.statusBadge, { backgroundColor: getStatusColor(selectedOrder.status).bg }]}>
                      <Text style={[styles.statusText, { color: getStatusColor(selectedOrder.status).text }]}>
                        {selectedOrder.status}
                      </Text>
                    </View>
                  </View>
                </View>

                {/* Timeline */}
                <View style={styles.timeline}>
                  {/* Order Placed */}
                  <View style={styles.timelineStep}>
                    <View style={[styles.timelineDot, { backgroundColor: '#16a34a' }]}>
                      <Ionicons name="checkmark" size={16} color="#000" />
                    </View>
                    <View style={styles.timelineContent}>
                      <Text style={[styles.timelineLabel, isCancelled(selectedOrder.status) && styles.strikethrough]}>
                        Order Placed
                      </Text>
                      <Text style={styles.timelineSub}>{new Date(selectedOrder.created_at).toLocaleString()}</Text>
                    </View>
                  </View>

                  {/* Processing */}
                  <View style={styles.timelineStep}>
                    <View style={[styles.timelineDot, { backgroundColor: timelineIconBg('processing', selectedOrder.status) }]}>
                      <Ionicons name="cube" size={16} color={timelineIconColor('processing', selectedOrder.status)} />
                    </View>
                    <View style={styles.timelineContent}>
                      <Text style={[styles.timelineLabel, isCancelled(selectedOrder.status) && styles.strikethrough]}>
                        Processing
                      </Text>
                      <Text style={styles.timelineSub}>Preparing your order</Text>
                    </View>
                  </View>

                  {/* Shipped */}
                  <View style={styles.timelineStep}>
                    <View style={[styles.timelineDot, { backgroundColor: timelineIconBg('shipped', selectedOrder.status) }]}>
                      <Ionicons name="car" size={16} color={timelineIconColor('shipped', selectedOrder.status)} />
                    </View>
                    <View style={styles.timelineContent}>
                      <Text style={[styles.timelineLabel, isCancelled(selectedOrder.status) && styles.strikethrough]}>
                        Shipped
                      </Text>
                      <Text style={styles.timelineSub}>On the way to you</Text>
                    </View>
                  </View>

                  {/* Delivered */}
                  <View style={styles.timelineStep}>
                    <View style={[styles.timelineDot, { backgroundColor: timelineIconBg('delivered', selectedOrder.status) }]}>
                      <Ionicons name="home" size={16} color={timelineIconColor('delivered', selectedOrder.status)} />
                    </View>
                    <View style={styles.timelineContent}>
                      <Text style={[styles.timelineLabel, isCancelled(selectedOrder.status) && styles.strikethrough]}>
                        Delivered
                      </Text>
                      <Text style={styles.timelineSub}>Order delivered</Text>
                    </View>
                  </View>

                  {/* Cancelled stamp */}
                  {isCancelled(selectedOrder.status) && (
                    <View style={styles.timelineStep}>
                      <View style={[styles.timelineDot, { backgroundColor: '#ef4444' }]}>
                        <Ionicons name="close" size={16} color="#fff" />
                      </View>
                      <View style={styles.timelineContent}>
                        <Text style={[styles.timelineLabel, { color: '#ef4444' }]}>Order Cancelled</Text>
                        <Text style={styles.timelineSub}>This order has been cancelled</Text>
                      </View>
                    </View>
                  )}

                  {/* Returned stamp */}
                  {isReturned(selectedOrder.status) && (
                    <View style={styles.timelineStep}>
                      <View style={[styles.timelineDot, { backgroundColor: '#7c3aed' }]}>
                        <Ionicons name="refresh" size={16} color="#fff" />
                      </View>
                      <View style={styles.timelineContent}>
                        <Text style={[styles.timelineLabel, { color: '#8b5cf6' }]}>Order Returned</Text>
                        <Text style={styles.timelineSub}>Return request has been submitted</Text>
                      </View>
                    </View>
                  )}
                </View>
              </View>
            )}
          </View>
        </View>
      </Modal>

      {/* Return Modal */}
      <Modal visible={showReturnModal} animationType="slide" transparent onRequestClose={() => setShowReturnModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Request Return</Text>
              <Pressable onPress={() => setShowReturnModal(false)}>
                <Ionicons name="close" size={24} color="#a1a1aa" />
              </Pressable>
            </View>
            <Text style={styles.infoLabel}>Reason for Return</Text>
            <TextInput
              value={returnReason}
              onChangeText={setReturnReason}
              style={styles.textInput}
              placeholder="Please explain why you want to return this order..."
              placeholderTextColor="#71717a"
              multiline
              textAlignVertical="top"
            />
            <Pressable onPress={handleSubmitReturn} style={styles.submitBtn}>
              <Text style={styles.submitBtnText}>Submit Return Request</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#09090b' },
  header: { paddingHorizontal: 20, paddingTop: 28, paddingBottom: 12 },
  headerTitle: { color: '#fff', fontSize: 28, fontWeight: '800' },
  headerSubtitle: { color: '#a1a1aa', fontSize: 14, marginTop: 2 },
  emptyContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24 },
  emptyIcon: { fontSize: 40, marginBottom: 16 },
  emptyTitle: { color: '#fff', fontSize: 22, fontWeight: '700', marginBottom: 8 },
  emptyText: { color: '#a1a1aa', textAlign: 'center' },
  scrollView: { flex: 1, paddingHorizontal: 16, paddingTop: 8 },
  orderCard: { backgroundColor: '#18181b', borderRadius: 12, padding: 16, marginBottom: 12 },
  orderHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 },
  orderId: { color: '#fff', fontWeight: '600', fontSize: 14 },
  orderDate: { color: '#71717a', fontSize: 12, marginTop: 4 },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  statusText: { fontSize: 12, fontWeight: '600' },
  divider: { borderTopWidth: 1, borderTopColor: '#27272a', paddingTop: 12, marginBottom: 12 },
  itemRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  itemName: { color: '#a1a1aa', fontSize: 14 },
  itemPrice: { color: '#fff', fontSize: 14 },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: '#27272a', paddingTop: 12 },
  totalLabel: { color: '#a1a1aa', fontSize: 14 },
  totalValue: { color: '#f59e0b', fontWeight: '700', fontSize: 18 },
  actionRow: { flexDirection: 'row', gap: 12, marginTop: 12 },
  trackBtn: { flex: 1, backgroundColor: '#27272a', paddingVertical: 8, borderRadius: 8, alignItems: 'center' },
  trackBtnText: { color: '#fff', fontSize: 14, fontWeight: '600' },
  cancelBtn: { flex: 1, backgroundColor: '#ef4444', paddingVertical: 8, borderRadius: 8, alignItems: 'center' },
  cancelBtnText: { color: '#fff', fontSize: 14, fontWeight: '600' },
  returnBtn: { flex: 1, backgroundColor: '#f59e0b', paddingVertical: 8, borderRadius: 8, alignItems: 'center' },
  returnBtnText: { color: '#000', fontSize: 14, fontWeight: '600' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalSheet: { backgroundColor: '#18181b', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, paddingBottom: 32 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  modalTitle: { color: '#fff', fontSize: 20, fontWeight: '700' },
  orderInfoBox: { backgroundColor: '#27272a', borderRadius: 12, padding: 16, marginBottom: 20 },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  infoLabel: { color: '#a1a1aa', fontSize: 14, marginBottom: 8 },
  infoValue: { color: '#fff', fontWeight: '600' },
  timeline: { gap: 16 },
  timelineStep: { flexDirection: 'row', alignItems: 'flex-start' },
  timelineDot: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  timelineContent: { flex: 1 },
  timelineLabel: { color: '#fff', fontWeight: '600' },
  timelineSub: { color: '#a1a1aa', fontSize: 12, marginTop: 2 },
  strikethrough: { color: '#52525b', textDecorationLine: 'line-through' },
  textInput: { backgroundColor: '#27272a', color: '#fff', borderRadius: 8, padding: 12, minHeight: 100, marginBottom: 16 },
  submitBtn: { backgroundColor: '#f59e0b', paddingVertical: 16, borderRadius: 12, alignItems: 'center' },
  submitBtnText: { color: '#000', fontWeight: '700', fontSize: 16 },
});