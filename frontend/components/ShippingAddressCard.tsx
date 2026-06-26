import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Address } from '../context/CartContext';

interface ShippingAddressCardProps {
  addresses: Address[];
  selectedAddress: Address | null;
  onSelectAddress: (address: Address) => void;
  onSaveNewAddress: (address: Omit<Address, 'id'>) => Promise<void>;
}

export default function ShippingAddressCard({
  addresses,
  selectedAddress,
  onSelectAddress,
  onSaveNewAddress,
}: ShippingAddressCardProps) {
  const [showModal, setShowModal] = React.useState(false);
  const [tempAddress, setTempAddress] = React.useState({
    label: '',
    address: '',
    is_default: false,
  });

  const handleSave = async () => {
    if (!tempAddress.label || !tempAddress.address) {
      alert('Please fill in all fields');
      return;
    }
    await onSaveNewAddress(tempAddress);
    setShowModal(false);
    setTempAddress({ label: '', address: '', is_default: false });
  };

  return (
    <>
      <View style={styles.container}>
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Ionicons name="location-outline" size={20} color="#a1a1aa" />
            <Text style={styles.headerText}>Shipping Address</Text>
          </View>
          <Pressable onPress={() => setShowModal(true)}>
            <Text style={styles.changeText}>{selectedAddress ? 'Change' : 'Add'}</Text>
          </Pressable>
        </View>

        {selectedAddress ? (
          <View style={styles.selectedBox}>
            <View style={styles.addressLabelRow}>
              <Text style={styles.addressLabel}>{selectedAddress.label}</Text>
              {selectedAddress.is_default && (
                <View style={styles.defaultBadge}>
                  <Text style={styles.defaultBadgeText}>DEFAULT</Text>
                </View>
              )}
            </View>
            <Text style={styles.addressText}>{selectedAddress.address}</Text>
          </View>
        ) : (
          <Pressable style={styles.emptyBox} onPress={() => setShowModal(true)}>
            <Ionicons name="add-circle-outline" size={24} color="#71717a" />
            <Text style={styles.emptyText}>Add a delivery address</Text>
          </Pressable>
        )}
      </View>

      <Modal
        visible={showModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Address</Text>
              <Pressable onPress={() => setShowModal(false)}>
                <Ionicons name="close" size={24} color="#a1a1aa" />
              </Pressable>
            </View>

            <ScrollView style={styles.addressList}>
              {addresses.map((addr) => (
                <Pressable
                  key={addr.id}
                  style={[
                    styles.addressOption,
                    selectedAddress?.id === addr.id && styles.addressOptionSelected,
                  ]}
                  onPress={() => {
                    onSelectAddress(addr);
                    setShowModal(false);
                  }}
                >
                  <View style={styles.optionLeft}>
                    <Ionicons
                      name={selectedAddress?.id === addr.id ? 'radio-button-on' : 'radio-button-off'}
                      size={20}
                      color={selectedAddress?.id === addr.id ? '#f59e0b' : '#71717a'}
                    />
                    <View style={styles.optionInfo}>
                      <View style={styles.addressLabelRow}>
                        <Text style={styles.optionLabel}>{addr.label}</Text>
                        {addr.is_default && (
                          <View style={styles.defaultBadge}>
                            <Text style={styles.defaultBadgeText}>DEFAULT</Text>
                          </View>
                        )}
                      </View>
                      <Text style={styles.optionText}>{addr.address}</Text>
                    </View>
                  </View>
                </Pressable>
              ))}
            </ScrollView>

            <View style={styles.newAddressSection}>
              <Text style={styles.newAddressTitle}>Add New Address</Text>
              <TextInput
                value={tempAddress.label}
                onChangeText={(text) => setTempAddress({ ...tempAddress, label: text })}
                placeholder="Label (e.g. Home, Work)"
                placeholderTextColor="#71717a"
                style={styles.input}
              />
              <TextInput
                value={tempAddress.address}
                onChangeText={(text) => setTempAddress({ ...tempAddress, address: text })}
                placeholder="Full Address"
                placeholderTextColor="#71717a"
                style={[styles.input, styles.textArea]}
                multiline
                numberOfLines={3}
                textAlignVertical="top"
              />
              <Pressable style={styles.saveBtn} onPress={handleSave}>
                <Text style={styles.saveBtnText}>Save Address</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#18181b',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
  changeText: {
    color: '#f59e0b',
    fontSize: 13,
    fontWeight: '600',
  },
  selectedBox: {
    backgroundColor: '#27272a',
    borderRadius: 12,
    padding: 12,
  },
  addressLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  addressLabel: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  defaultBadge: {
    backgroundColor: 'rgba(245, 158, 11, 0.15)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  defaultBadgeText: {
    color: '#f59e0b',
    fontSize: 9,
    fontWeight: '800',
  },
  addressText: {
    color: '#a1a1aa',
    fontSize: 13,
    lineHeight: 18,
  },
  emptyBox: {
    backgroundColor: '#27272a',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: '#3f3f46',
    borderStyle: 'dashed',
  },
  emptyText: {
    color: '#a1a1aa',
    fontSize: 14,
    fontWeight: '500',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#18181b',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
  },
  addressList: {
    maxHeight: 250,
    marginBottom: 20,
  },
  addressOption: {
    backgroundColor: '#27272a',
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  addressOptionSelected: {
    borderColor: '#f59e0b',
    backgroundColor: 'rgba(245, 158, 11, 0.05)',
  },
  optionLeft: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  optionInfo: {
    flex: 1,
  },
  optionLabel: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  optionText: {
    color: '#a1a1aa',
    fontSize: 13,
    lineHeight: 18,
  },
  newAddressSection: {
    borderTopWidth: 1,
    borderTopColor: '#27272a',
    paddingTop: 20,
  },
  newAddressTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  input: {
    backgroundColor: '#27272a',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: '#fff',
    fontSize: 14,
    marginBottom: 10,
  },
  textArea: {
    height: 80,
  },
  saveBtn: {
    backgroundColor: '#f59e0b',
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 10,
  },
  saveBtnText: {
    color: '#000',
    fontWeight: '700',
    fontSize: 15,
  },
});
