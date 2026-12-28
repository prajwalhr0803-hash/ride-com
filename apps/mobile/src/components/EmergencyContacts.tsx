/** Emergency contacts section of the profile page.
 *  Lists existing contacts and provides a form to add new ones.
 */

import { useState } from "react";
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { Icon } from "./Icon";

import {
  addEmergencyContact,
  removeEmergencyContact,
  type EmergencyContact,
} from "../auth/sessionStore";

interface EmergencyContactsProps {
  contacts: EmergencyContact[];
  onLoadContacts: () => void;
}

export function EmergencyContacts({
  contacts,
  onLoadContacts,
}: EmergencyContactsProps) {
  const [newContact, setNewContact] = useState({
    name: "",
    phone: "",
    relation: "",
  });

  function handleSaveContact() {
    if (!newContact.name || !newContact.phone || !newContact.relation) return;
    addEmergencyContact(newContact);
    setNewContact({ name: "", phone: "", relation: "" });
    onLoadContacts();
  }
  function handleRemoveContact(id: number) {
    removeEmergencyContact(id);
    onLoadContacts();
  }

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Emergency Contacts</Text>
      {contacts.length === 0 ? (
        <Text style={styles.emptyText}>
          No emergency contacts added. Add someone who can be contacted in case of emergency.
        </Text>
      ) : (
        contacts.map((c) => (
          <View key={c.id} style={styles.contactRow}>
            <View style={styles.contactInfo}>
              <Text style={styles.contactName}>{c.name}</Text>
              <Text style={styles.contactPhone}>{c.phone}</Text>
              <Text style={styles.contactRelation}>{c.relation}</Text>
            </View>
            <TouchableOpacity
              style={styles.removeBtn}
              onPress={() => handleRemoveContact(c.id)}
            >
              <Icon name="AlertCircle" size={16} color="#ff7a59" />
            </TouchableOpacity>
          </View>
        ))
      )}
      <View style={styles.contactInputRow}>
        <TextInput
          style={styles.contactInput}
          value={newContact.name}
          onChangeText={(text) => setNewContact({ ...newContact, name: text })}
          placeholder="Name"
          placeholderTextColor="#a6adb5"
          maxLength={30}
        />
        <TextInput
          style={styles.contactInput}
          value={newContact.phone}
          onChangeText={(text) => setNewContact({ ...newContact, phone: text })}
          placeholder="Phone"
          placeholderTextColor="#a6adb5"
          keyboardType="phone-pad"
          maxLength={15}
        />
        <TextInput
          style={styles.contactInput}
          value={newContact.relation}
          onChangeText={(text) => setNewContact({ ...newContact, relation: text })}
          placeholder="Relation"
          placeholderTextColor="#a6adb5"
          maxLength={20}
        />
        <TouchableOpacity style={styles.addContactBtn} onPress={handleSaveContact}>
          <Text style={styles.addContactText}>+</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    marginBottom: 16,
  },
  sectionTitle: {
    color: "#f4f5f7",
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 10,
  },
  emptyText: {
    color: "#a6adb5",
    fontSize: 14,
    textAlign: "center",
    paddingVertical: 16,
  },
  contactRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(244, 245, 247, 0.08)",
  },
  contactInfo: {
    flex: 1,
  },
  contactName: {
    color: "#f4f5f7",
    fontSize: 15,
    fontWeight: "600",
  },
  contactPhone: {
    color: "#a6adb5",
    fontSize: 13,
  },
  contactRelation: {
    color: "#7d8cff",
    fontSize: 12,
    fontWeight: "500",
  },
  removeBtn: {
    padding: 6,
  },
  contactInputRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 10,
  },
  contactInput: {
    flex: 1,
    backgroundColor: "rgba(244, 245, 247, 0.26)",
    borderWidth: 1,
    borderColor: "rgba(244, 245, 247, 0.16)",
    borderRadius: 10,
    color: "#f4f5f7",
    fontSize: 14,
    paddingHorizontal: 10,
    paddingVertical: 10,
  },
  addContactBtn: {
    backgroundColor: "#2438e0",
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 14,
    alignItems: "center",
  },
  addContactText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "700",
  },
});
