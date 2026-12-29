/** Emergency contacts section of the profile page.
 *  Lists existing contacts and provides a form to add new ones.
 */

import { useState } from "react";
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { colors, radii } from "../design/styles";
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
              <Icon name="AlertCircle" size={16} color={colors.destructive} />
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
          placeholderTextColor={colors.mutedForeground}
          maxLength={30}
        />
        <TextInput
          style={styles.contactInput}
          value={newContact.phone}
          onChangeText={(text) => setNewContact({ ...newContact, phone: text })}
          placeholder="Phone"
          placeholderTextColor={colors.mutedForeground}
          keyboardType="phone-pad"
          maxLength={15}
        />
        <TextInput
          style={styles.contactInput}
          value={newContact.relation}
          onChangeText={(text) => setNewContact({ ...newContact, relation: text })}
          placeholder="Relation"
          placeholderTextColor={colors.mutedForeground}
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
    color: colors.foreground,
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 10,
  },
  emptyText: {
    color: colors.mutedForeground,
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
    borderBottomColor: colors.border,
  },
  contactInfo: {
    flex: 1,
  },
  contactName: {
    color: colors.foreground,
    fontSize: 15,
    fontWeight: "600",
  },
  contactPhone: {
    color: colors.mutedForeground,
    fontSize: 13,
  },
  contactRelation: {
    color: colors.primary,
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
    backgroundColor: colors.input,
    borderRadius: radii.lg,
    color: colors.foreground,
    fontSize: 14,
    paddingHorizontal: 10,
    paddingVertical: 10,
  },
  addContactBtn: {
    backgroundColor: colors.primary,
    borderRadius: radii.full,
    paddingVertical: 10,
    paddingHorizontal: 14,
    alignItems: "center",
  },
  addContactText: {
    color: colors.primaryForeground,
    fontSize: 16,
    fontWeight: "600",
  },
});
