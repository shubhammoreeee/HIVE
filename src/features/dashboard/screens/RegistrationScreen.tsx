
import React, { useState } from 'react';

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Picker } from '@react-native-picker/picker';
import { useTheme } from '../../../providers/ThemeProvider';


export const RegistrationScreen = ({ navigation }: any) => {
  const { theme } = useTheme();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword ] =useState('');
  const [role, setRole ] =useState('none');
  const [showPassword, setShowPassword] = useState(false);
  const roles = ['Admin', 'Judge', 'Volunteer'];


  const handleRegister = () => {
  // Check empty fields
  if (
    !name.trim() ||
    !email.trim() ||
    !password.trim() ||
    !role.trim()
  )if (role=="none") {
    Alert.alert("Error", "Please select a role");
    return;
  }

  // Allowed roles
  const allowedRoles = ["admin", "judge", "volunteer"];

  // Validate role
  if (!allowedRoles.includes(role.trim().toLowerCase())) {
    Alert.alert(
      "Invalid Role",
      "Only Admin, Judge and Volunteer roles are allowed!"
    );
    return;
  }

  // Success
  Alert.alert(
    "Success",
    "Registration submitted successfully!"
  );
};

  
  

  
  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.colors.background.primary }]}
    >
      <ScrollView showsVerticalScrollIndicator={false}>

        <View style={styles.header}>
          <Text style={[styles.title, { color: theme.colors.text.primary }]}>
            Registration
          </Text>

          <Text style={[styles.subtitle, { color: theme.colors.text.secondary }]}>
            Register for the Hackathon
          </Text>
        </View>

        <View style={styles.card}>

          <Text style={styles.sectionTitle}> DETAILS </Text>

          <Text style={styles.label}>Full Name</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter your full name"
            value={name}
            onChangeText={setName}
          />

          <Text style={styles.label}>Email Address</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter your email"
            keyboardType="email-address"
            autoCapitalize="none"
            value={email}
            onChangeText={setEmail}
          />

          <Text style={styles.label}>Password</Text>

          <View style={styles.passwordContainer}>
            <TextInput
              style={styles.passwordInput}
              placeholder="Enter your password"
              placeholderTextColor={theme.colors.text.secondary}
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="done"
              onSubmitEditing={handleRegister}
            />
            <TouchableOpacity
              style={styles.showPassword}
              onPress={() => setShowPassword(!showPassword)}
              hitSlop={10}
            >
              <Ionicons
                name={showPassword ? 'eye-off' : 'eye'}
                size={21}
                color={theme.colors.text.secondary}
              />
            </TouchableOpacity>
          </View>
          <Text style={styles.label}>Select Role</Text>

{/* <View style={styles.dropdown}>
  <Picker 
    selectedValue={role}
    onValueChange={(itemValue: string) => setRole(itemValue)}
  >

    {roles.map((item) => (
      <Picker.Item
        key={item}
        label={item}
        value={item}
      />
    ))}
  </Picker>
</View> */}
<Picker
  selectedValue={role}
  onValueChange={(itemValue) => setRole(itemValue)}
>
  <Picker.Item label="None" value="none" />
  <Picker.Item label="Admin" value="admin" />
  <Picker.Item label="Judge" value="judge" />
  <Picker.Item label="Volunteer" value="volunteer" />
</Picker>


          <TouchableOpacity
            style={styles.registerButton}
            onPress={handleRegister}
          >
            <Text style={styles.registerText}>Submit </Text>
            
          </TouchableOpacity>
          

        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 30,
  },

  header: {
    marginBottom: 10,
  },

  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
  },

  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111111',
    marginBottom: 12,
  },

  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#111111',
    marginTop: 15,
  },

  subtitle: {
    fontSize: 18,
    color: '#999999',
    marginTop: 12,
    marginBottom: 40,
  },

  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333333',
    marginBottom: 10,
    marginTop: 10,
  },

  input: {
    height: 55,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 14,
    paddingHorizontal: 18,
    fontSize: 16,
    color: '#222222',
    marginBottom: 15,
    elevation: 1,
    width:'100%'
  },

  passwordContainer: {
    width: '100%',
  },

  passwordInput: {
    height: 55,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 14,
    paddingHorizontal: 18,
    paddingRight: 50,
    fontSize: 16,
    color: '#222222',
    marginBottom: 15,
    elevation: 1,
    width: '100%',
  },

  showPassword: {
    position: 'absolute',
    right: 14,
    top: 16,
  },

  roles: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 20,
  },

  roleButton: {
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#F05A16',
    backgroundColor: '#FFFFFF',
  },

  selectedRole: {
    backgroundColor: '#F05A16',
    borderColor: '#F05A16',
  },

  roleText: {
    color: '#F05A16',
    fontSize: 14,
    fontWeight: '600',
  },

  selectedText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },

  registerButton: {
    backgroundColor: '#F05A16',
    height: 62,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 25,
    elevation: 3,
  },

  registerText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },

  loginText: {
    textAlign: 'center',
    color: '#F05A16',
    fontSize: 15,
    fontWeight: '600',
    marginTop: 25,
    marginBottom: 20,
  },
  dropdown: {
  
  height: 55,
  backgroundColor: '#FFFFFF',
  borderWidth: 1,
  borderColor: '#E0E0E0',
  borderRadius: 14,
  justifyContent: 'center',
  marginBottom: 15,
  overflow: 'hidden',
},
  
});
