import { View, Text, TextInput, TouchableOpacity, StyleSheet, ImageBackground, ToastAndroid } from 'react-native';
import React, { useEffect, useRef, useState } from 'react'
import Icon from 'react-native-vector-icons/Ionicons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import CheckBox from '@react-native-community/checkbox';
import RNBootSplash, { hide } from "react-native-bootsplash";


const Login = ({navigation, SERVER_URL}) => {
const [userName, setUserName] = useState('');
const [password, setPassword] = useState('');
const [loggedIn, setLoggedIn] = useState(false);
const [showPassword, setShowPassword] = useState(false);
const [rememberMe,setRememberMe] = useState(false)
const [isRequesting,setIsRequesting] = useState(false)
const input2Ref = useRef(null);
const isEmptyField = !userName || !password


const goToHomePageWithLogin = async () => {
  console.log(`http://${SERVER_URL}/auth/v1/login`);
  setIsRequesting(true);

  try {
    const response = await fetchWithTimeout(`http://${SERVER_URL}/auth/v1/login`, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
      },
      body: JSON.stringify({
        username: userName,
        password: password,
      }),
    });

    if (response.ok) {
      const data = await response.json();

      await AsyncStorage.setItem('refreshToken', data['token']);
      await AsyncStorage.setItem('accessToken', data['accessToken']);

      navigation.replace('LoggedInPages', { name: 'LoggedInpages' });
      return true;
    } else {
      ToastAndroid.show("Login failed", ToastAndroid.SHORT)
      return false;
    }

  } catch (err) {
    ToastAndroid.show("Unable to Login. Network error", ToastAndroid.SHORT)
    console.error("Network error:", err);
    return false;

  } finally {
    setIsRequesting(false);
  }
};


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

const IsloggedIn = async() => {
  try{
  console.log("In the is loggedIn chk")
  const accessToken = await AsyncStorage.getItem('accessToken');
  if(accessToken===null) return false;
  console.log(`${accessToken}`);
  const response = await fetchWithTimeout(`http://${SERVER_URL}/auth/v1/ping`,{
    method: 'GET',
    headers:{
      Accept: 'application/json',
        'Content-Type': 'application/json',
        Authorization : 'Bearer ' + accessToken,
        'X-Requested-With': 'XMLHttpRequest'
      }
     
  },5000)
        return response.ok;
}catch(err){
  console.log(err)
 
}
}

const refreshToken = async() => {
  try{
    const refreshToken = await AsyncStorage.getItem('refreshToken');
    if(refreshToken===null) return false;
    console.log(`${refreshToken}`)
    const response = await fetchWithTimeout(`http://${SERVER_URL}/auth/v1/refreshToken`,{
    method: 'POST',
    headers:{
      Accept: 'application/json',
        'Content-Type': 'application/json',
        'X-Requested-With': 'XMLHttpRequest'
      },
      body: JSON.stringify({
        token: refreshToken,
      })
     
  },5000)
  if (response.ok) {
      const data = await response.json();
      await AsyncStorage.setItem('refreshToken', data['token']);
      await AsyncStorage.setItem('accessToken', data['accessToken']);
     
    }
    return response.ok;
  }catch(err){
    console.log("error occured in refreshToken")
  }
}

useEffect(() => {
  const handleLogin =  async() => {
    const loggedIn2 = await IsloggedIn();
    setLoggedIn(loggedIn2??false)
    if(loggedIn){
        navigation.replace('LoggedInPages', {name: 'LoggedInPages'});
    }else{
      const refreshed =await refreshToken()
        if(refreshed){
           navigation.replace('LoggedInPages', {name: 'LoggedInPages'});
        }
    }
  }
  handleLogin().then(() => RNBootSplash.hide({fade: true}));
},[]);


  return (
    <ImageBackground
          source={require('../assets/background.png')} // Update this path as needed
          style={styles.background}
          resizeMode="cover"
        >
    <View style={styles.container}>
       <View style={styles.card}>
         <Text style={styles.loginText}>Log in</Text>

         <View style={styles.inputContainer}>
           <Icon name="person-circle-outline" size={26} color="#000" style={styles.icon} />
           <TextInput
            style={styles.input}
            placeholder="Username"
            placeholderTextColor="#888"
            keyboardType="email-address"
            value={userName}
            onChangeText={setUserName}
            returnKeyType='next'
            onSubmitEditing={() => input2Ref.current.focus()}
          />
        </View>

        <View style={styles.inputContainer}>
          <Icon name="lock-closed-outline" size={20} color="#555" style={styles.icon} />
          <TextInput
            ref={input2Ref}
            style={styles.input}
            placeholder="Password"
            placeholderTextColor="#888"
            secureTextEntry={!showPassword}
            value={password}
            onChangeText={setPassword}
            returnKeyType='done'

          />
          <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
            <Icon
              name={showPassword ? 'eye-off-outline' : 'eye-outline'}
              size={20}
              color="#555"
            />
          </TouchableOpacity>
        </View>

        <View style={styles.row}>
          <View style={styles.checkboxContainer}>
            <CheckBox value={rememberMe} onValueChange={setRememberMe} />
            <Text style={styles.checkboxLabel}>Remember me</Text>
          </View>
          <TouchableOpacity>
            <Text style={styles.linkText}>Forget your password</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={[styles.loginButton,isRequesting && styles.loggingInButton]} disabled={isRequesting? true : false} onPress={() => {
          if(isEmptyField){ToastAndroid.show("Fields Cannot be Empty",ToastAndroid.SHORT)}//Empty field check
          else{isRequesting? {} : goToHomePageWithLogin()}
          }}>
          <Text style={styles.loginButtonText}>{isRequesting? "Processing...":"Log in"}</Text>
        </TouchableOpacity>

        <Text style={styles.footerText}>
          Don’t have an account? <Text style={styles.registerText} onPress={()=>{navigation.replace('SignUp')}}>Register here!</Text>
        </Text>
      </View>
    </View>
    </ImageBackground>
  )
}

export default Login

const styles = StyleSheet.create({
  background: {
    flex: 1,
    height:'100%',
    width:'100%'
  },
  container: {
    flex: 1,
   // backgroundColor: '#9291ecff', // light blue
    justifyContent: 'center',
    alignItems: 'center',
    padding:20
    
  },
  card: {
    backgroundColor: '#a9a7ecff',
    borderRadius: 20,
    padding: 25,
    width: '100%',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  loginText: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#6260eaff',
    textAlign: 'center',
  },
  
  inputContainer: {
    backgroundColor: '#fff',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 12,
    marginVertical: 10,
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
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 10,
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkboxLabel: {
    marginLeft: 4,
    color: '#444',
  },
  linkText: {
    color: '#0077B6',
    fontSize: 13,
  },
  loginButton: {
    backgroundColor: '#726eecff',
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 10,
  },
  loggingInButton: {
   backgroundColor: '#9a97ecff'
  },
  loginButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  footerText: {
    textAlign: 'center',
    marginTop: 20,
    color: '#444',
  },
  registerText: {
    color: 'rgba(23, 84, 190, 1)de',
    fontWeight: 'bold',
  },
});