import React, { useRef, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, ImageBackground, ToastAndroid } from 'react-native';
import CheckBox from '@react-native-community/checkbox';
import Icon from 'react-native-vector-icons/Ionicons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Popover, { PopoverPlacement } from 'react-native-popover-view';

const SignUp = ({navigation,SERVER_URL, targetandCurrencyOpen}) => {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [userName, setUserName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [acceptTerms, setAcceptTerms] = useState(false);
   const [isRequesting,setIsRequesting] = useState(false)
   const [showPassword, setShowPassword] = useState(false);
   const input2Ref = useRef(null);
   const input3Ref = useRef(null);
   const input4Ref = useRef(null);
   const input5Ref = useRef(null);
   const input6Ref = useRef(null);
   const [isValidUserName, setIsValidUserName] = useState(false);
   const [isValidEmail, setIsValidEmail] = useState(false);
   const [popoverVisible, setPopoverVisible] = useState(false);
  const infoIconRef= useRef(null);
  const isEmptyField = !firstName || !lastName || !userName || !password || !email || !phoneNumber


    const validateUsername = (value) => {
    const regex = /^[a-z][a-z0-9_]*$/;
    setIsValidUserName(regex.test(value));
    setUserName(value);
  };

  const validateEmail = (email) => {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  let lemail = email.toLowerCase()
  setIsValidEmail(regex.test(lemail));
  setEmail(email)
};


  const gotLoginWithoutValidation = () => {
      navigation.replace('Login',{name: 'Login'})
  }
  
  const goToHomePageWithSignUp = async() => {
    try{
      console.log("in the signup function")
      setIsRequesting(true)
      const response = await fetchWithTimeout(`http://${SERVER_URL}/auth/v1/signup`,{
      method: 'POST',
      headers:{
        Accept: 'application/json',
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest'
        },
        body: JSON.stringify({
          username: userName,
          password: password,
          first_name:firstName,
           last_name:lastName,
           phone_number: phoneNumber,
           email: email
        })
       
    })
    if(response.status===400){
      ToastAndroid.show("Username Already Exists",ToastAndroid.SHORT)
    }
    if (response.ok) {
        const data = await response.json();
        await AsyncStorage.setItem('refreshToken', data['token']);
        await AsyncStorage.setItem('accessToken', data['accessToken']);
        targetandCurrencyOpen(true)
        navigation.replace('LoggedInPages', {name: 'LoggedInPages'});
        
      }
    }
    catch(error){
      ToastAndroid.show("Unable to Sign Up. Network error", ToastAndroid.SHORT)
      console.log(error);
    }finally{
      setIsRequesting(false)
    }
  }

  const fetchWithTimeout = async (url:String, options = {}, timeout = 8000) => {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeout);

  try {
    const response = await fetch(url, { ...options, signal: controller.signal });
    return response;
  } finally {
    clearTimeout(id);
  }
};

  return (
    <ImageBackground
      source={require('../assets/background.png')} // Update this path as needed
      style={styles.background}
      resizeMode="cover"
    >
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.card}>
          <Text style={styles.headerText}>Create Account</Text>

          <View style={styles.inputContainer}>
            <Icon name="person-outline" size={20} color="#555" style={styles.icon} />
            <TextInput
              style={styles.input}
              placeholder="First Name"
              placeholderTextColor="#888"
              value={firstName}
              onChangeText={setFirstName}
              maxLength={25}
              returnKeyType='next'
              onSubmitEditing={() => input2Ref.current?.focus()}
            />
          </View>

          <View style={styles.inputContainer}>
            <Icon name="person-outline" size={20} color="#555" style={styles.icon} />
            <TextInput
              ref={input2Ref}
              style={styles.input}
              placeholder="Last Name"
              placeholderTextColor="#888"
              value={lastName}
              onChangeText={setLastName}
              maxLength={25}
              returnKeyLabel='next'
              onSubmitEditing={() => input3Ref.current?.focus()}
            />
          </View>

          <View style={styles.inputContainer}>
            <Icon name="person-circle-outline" size={20} color="#555" style={styles.icon} />
            <TextInput
              ref={input3Ref}
              style={styles.input}
              placeholder="Username"
              placeholderTextColor="#888"
              value={userName}
              onChangeText={validateUsername}
              autoCapitalize='none'
              maxLength={15}
              returnKeyLabel='next'
              onSubmitEditing={() => input4Ref.current?.focus()}
            />
             {/* Info Icon */}
      <TouchableOpacity
        ref={infoIconRef}
        onPress={() => setPopoverVisible(true)}
        style={styles.infoIconContainer}
      >
        <Icon name="information-circle-outline" size={18} color="#555" />
      </TouchableOpacity>

      {/* Popover */}
      <Popover
        isVisible={popoverVisible}
        from={infoIconRef}
        backgroundStyle={{backgroundColor:"rgba(31, 27, 27, 0.41)"}}
        onRequestClose={() => setPopoverVisible(false)}
        placement={PopoverPlacement.TOP}
      >
        <View style={styles.popoverContent}>
          <Text style={styles.popoverText}>
            - Username must start with a lowercase letter{"\n"}
            - Only lowecase letters, numbers and underscore(_) allowed
            </Text>
        </View>
      </Popover>
          </View>

          <View style={styles.inputContainer}>
            <Icon name="mail-outline" size={20} color="#555" style={styles.icon} />
            <TextInput
              ref={input4Ref}
              style={styles.input}
              placeholder="Email"
              placeholderTextColor="#888"
              keyboardType="email-address"
              value={email}
              onChangeText={validateEmail}
              maxLength={30}
              returnKeyLabel='next'
              onSubmitEditing={() => input5Ref.current?.focus()}
            />
          </View>

          <View style={styles.inputContainer}>
            <Icon name="lock-closed-outline" size={20} color="#555" style={styles.icon} />
            <TextInput
              ref={input5Ref}
              style={styles.input}
              placeholder="Password"
              placeholderTextColor="#888"
              secureTextEntry={!showPassword}
              value={password}
              onChangeText={setPassword}
              maxLength={25}
              returnKeyType='next'
              onSubmitEditing={() => input6Ref.current?.focus()}
            />
            <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                  <Icon
                   name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                   size={20}
                   color="#555"/>
            </TouchableOpacity>
          </View>

          <View style={styles.inputContainer}>
            <Icon name="call-outline" size={20} color="#555" style={styles.icon} />
            <TextInput
              ref={input6Ref}
              style={styles.input}
              placeholder="Phone Number"
              placeholderTextColor="#888"
              keyboardType="phone-pad"
              value={phoneNumber}
              maxLength={10}
              onChangeText={setPhoneNumber}
              returnKeyType='done'
            />
          </View>

          <View style={styles.checkboxContainer}>
            <CheckBox value={acceptTerms} onValueChange={setAcceptTerms} />
            <Text style={styles.checkboxLabel}>I agree to Terms & Conditions</Text>
          </View>

          <TouchableOpacity style={[styles.signUpButton, isRequesting && styles.SigningUpButton]} onPress={() => {
            if(isValidEmail && isValidUserName && !isEmptyField){
            isRequesting? {} : goToHomePageWithSignUp()
            }else{
              if(isEmptyField){ToastAndroid.show("Fields Cannot be Empty",ToastAndroid.SHORT)}
              else{
              if(!isValidEmail && !isValidUserName){ ToastAndroid.show("Invalid Username and Email Address", ToastAndroid.SHORT)}
              else{isValidEmail? ToastAndroid.show("Invalid Username", ToastAndroid.SHORT) : ToastAndroid.show("Invalid Email Address", ToastAndroid.SHORT)}
              }
            }
            }}>
            <Text style={styles.signUpButtonText}>{isRequesting? "Signing Up..." : "Sign Up"}</Text>
          </TouchableOpacity>

          <Text style={styles.footerText}>
            Already have an account? <Text style={styles.loginText} onPress={()=>{gotLoginWithoutValidation()}}>Log in here!</Text>
          </Text>
        </View>
      </ScrollView>
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  background: {
    flex: 1,
    height:'100%',
    width:'100%'
  },
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  card: {
    backgroundColor: '#a9a7ecff',
    borderRadius: 20,
    padding: 25,
    marginTop:30,
    width: '100%',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  headerText: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#6260eaff',
    textAlign: 'center',
    marginBottom: 20,
  },
  inputContainer: {
    backgroundColor: '#fff',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 12,
    marginVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  input: {
    flex: 1,
    marginLeft: 8,
    color: '#333',
  },
  icon: {
    marginRight: 5,
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 10,
  },
  checkboxLabel: {
    marginLeft: 8,
    color: '#444',
  },
  signUpButton: {
    backgroundColor: '#726eecff',
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 10,
  },
  SigningUpButton:{
    backgroundColor: '#9593e0ff'
  },
  signUpButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  footerText: {
    textAlign: 'center',
    marginTop: 20,
    color: '#444',
  },
  loginText: {
    color: '#726eecff',
    fontWeight: 'bold',
  },
   infoIconContainer: {
    marginLeft: 5,
    padding: 5,
  },
  popoverContent: {
    padding: 10,
    maxWidth: 200,
  },
  popoverText: {
    color: '#000',
    fontSize: 14,
  },
});

export default SignUp;
