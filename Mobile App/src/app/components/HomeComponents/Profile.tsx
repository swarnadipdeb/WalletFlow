import { View, Text, TextInput, StyleSheet, TouchableOpacity, ToastAndroid} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import React, { useEffect, useState } from 'react'
import { SafeAreaView } from 'react-native-safe-area-context';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useIsFocused } from '@react-navigation/native';
import { Dropdown } from 'react-native-element-dropdown';
import SpinnerScreen from '../../pages/SpinnerScreen';
import { ScrollView } from '@gluestack-ui/themed';
const currencyData = [
  { label: 'INR', value: 'INR' },
  { label: 'USD', value: 'USD' },
  { label: 'EUR', value: 'EUR' },
];

const Profile = ({userInfo, setUserInfo, reqWtRefreshToken, SERVER_URL, loadUserInfo, navigation, isBuffering, setIsBuffering, isDataChanged, setIsDataChanged, mdataTongle, settongle, tongle, setIsSessionExpired, setNotificationBarBg}) => {

const colorScheme = useColorScheme(); // 'light' | 'dark' | null

 const isDarkMode = colorScheme === 'dark';


   const [editingField, setEditingField] = useState(null);
   const [firstName, setFirstName] = useState(userInfo.first_name ?? 'unable to load');
   const [lastName, setLastName] = useState(userInfo.last_name ?? 'unable to load');
   const [email, setEmail] = useState(userInfo.email ?? 'unable to load');
   const [phoneNumber, setPhoneNumber] = useState(userInfo.phone_number ?? 'unable to load');
   const [ImgLink, setImgLink] = useState('');
   const [oldFieldData, setOldFieldData] = useState(null)
   const [targetAmount, setTargetAmount] = useState(userInfo.target ?? 'NaN')
   const [currency,setCurrency] = useState(userInfo.currency ?? 'NaN')
   const [currencyTongle,setCurrencyTongle] = useState(false)

   useEffect(()=>{
       const autoRefresh = () => {
         settongle(!tongle)
         setIsDataChanged(false)
       }
       autoRefresh()
       
      },[isDataChanged])
 


const isFocused = useIsFocused();
 
    useEffect(()=>{
     function changeNotificationBarClr(){
       if(isFocused===true){
         setNotificationBarBg('rgba(178, 178, 234, 0.81)')
       }
     }
     changeNotificationBarClr()
    },[isFocused])

 useEffect(() => {
  if(isFocused && userInfo==null){
       const loadinguserinfo = async() =>{
        await loadUserInfo()
       }
       loadinguserinfo()
  }

},[])

 useEffect(() => {

  if (editingField === null) {
  setFirstName(userInfo.first_name);
  setLastName(userInfo.last_name);
  setEmail(userInfo.email);
  setPhoneNumber(userInfo.phone_number);
  setTargetAmount(userInfo.target)
  setCurrency(userInfo.currency)
  }
}, [userInfo,editingField]);


const updateUserInfo = async() => {
  try{
   const accessToken= await AsyncStorage.getItem('accessToken')
   const response = await fetch(`http://${SERVER_URL}/user/v1/createUpdate`,{
    method: 'POST',
    headers:{
      Accept: 'application/json',
        'Content-Type': 'application/json',
         Authorization : 'Bearer ' + accessToken,
        'X-Requested-With': 'XMLHttpRequest'
      },
      body: JSON.stringify({
        first_name: firstName,
        last_name: lastName,
        phone_number: parseFloat(phoneNumber),
        email: email,
        currency: currency,
        target: parseFloat(targetAmount)
      })
  })
setIsDataChanged(true)

  console.log(response)
  if(response.ok){
    const jsonData = await response.json();
    setUserInfo(jsonData)
  }
  return response.ok;
}catch(err){
  console.log("unable to make the request. cause: " + err)
}
}

const handleUpdateRequest = async() => {
  const res1 = await updateUserInfo()
  if(!res1){
    const res2 = await reqWtRefreshToken()
    if(res2){
      await updateUserInfo()
    }else{
      setIsSessionExpired(true)
    }
  }
  

}

useEffect(()=>{
  if(currencyTongle===true){
    handleUpdateRequest()
    setCurrencyTongle(false)
  }
},[currencyTongle])

  const renderField = (label, value, fieldKey, setter) => {
    const isEditing = editingField === fieldKey;
    value = value.toString()

    return (
      <View>
        <Text style={{
          marginBottom:-5,
          fontWeight: 300
        }}>{label}</Text>
      <View style={styles3.fieldRow}>
        {isEditing ? (
          <TextInput
            style={styles3.input}
            value={value}
            onChangeText={(text) => setter(text)}
            autoFocus
          />
        ) : (
          <Text style={styles3.label}>{value}</Text>
        )}
        {isEditing ? (
          <View style={styles3.editActions}>
            <TouchableOpacity onPress={() => {setter(oldFieldData),setOldFieldData(null),setEditingField(null)}}>
              <Icon name="close" size={20} color="#4CAF50" />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => {
              if(!value){ToastAndroid.show("Field Cannot be Empty",ToastAndroid.SHORT)}
              else{handleUpdateRequest(), setEditingField(null), setOldFieldData(null)}
              }}>
              <Icon name="checkmark" size={20} color="#4CAF50" />
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity
            onPress={() => {setEditingField(fieldKey),setOldFieldData(value)}}
            style={styles3.iconBtn}
          >
            <Icon name="create-outline" size={20} color="rgba(163, 163, 241, 1)" />
          </TouchableOpacity>
        )}
      </View>
      </View>
    );
  };


  return (
    <View style={{flex:1}}>
   <ScrollView>
    <View style={styles3.container}>
      <View style={styles3.header}>
      
      </View>

      <View style={styles3.profileContainer}>
        <View style={styles3.avatar}>
          <Icon name="person" size={50} color="rgba(127, 127, 231, 0.81)" />
          <TouchableOpacity style={styles3.editIcon}>
            <Icon name="create-outline" size={18} color="rgba(163, 163, 241, 1)" />
          </TouchableOpacity>
        </View>

        <View style={styles3.form}>
          {renderField('First Name', firstName, 'firstName', setFirstName)}
          {renderField('Last Name', lastName, 'lastName', setLastName)}
          {renderField('Email', email, 'email', setEmail)}
          {renderField('Phone Number', phoneNumber, 'phoneNumber', setPhoneNumber)}
          <View style={{flexDirection:'row'}}>
            <View  style={{flex:2}}>{renderField('Target Amount(monthly)',targetAmount, 'targetAmount',setTargetAmount)}</View>
            <View style={{flex:1,paddingLeft:10}}>
            <Dropdown
        style={styles3.dropdown}
        placeholderStyle={styles3.placeholderStyle}
        selectedTextStyle={styles3.selectedTextStyle}
        data={currencyData}
        maxHeight={200}
        labelField="label"
        valueField="value"
        placeholder={currency}
         value={currency}
        onChange={item => {
          setCurrency(item.value);
           setCurrencyTongle(true), setEditingField(null), setOldFieldData(null)
        }}
      />

            </View>
          </View>
        </View>

        <TouchableOpacity style={styles3.changePasswordBtn}>
          <Icon name="lock-closed-outline" size={18} color="#fff" />
          <Text style={styles3.changePasswordText}>Change Password</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles3.logoutBtn} onPress={() => {
          AsyncStorage.removeItem('accessToken')
          AsyncStorage.removeItem('refreshToken') 
           navigation.replace('Login',{name:'Login'})
          }}>
          <Icon name="log-out-outline" size={18} color="rgba(163, 163, 241, 1)" />
          <Text style={styles3.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>
    </View>
    </ScrollView>
    </View>
  );
  
}

export default Profile


const styles3 = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'rgba(178, 178, 234, 0.81)',
  },
  header: {
    //marginBottom: 50,
    paddingBottom: 150,
    marginLeft: 20,
  },
  profileContainer: {
    flex: 1,
    backgroundColor: '#fff',
    marginTop: -30,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    alignItems: 'center',
    padding: 20,
  },
  avatar: {
    marginTop: -40,
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(213, 213, 246, 1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  editIcon: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 4,
    borderWidth: 1,
    borderColor: 'rgba(178, 178, 234, 0.81)',
  },
  form: {
    width: '100%',
    marginTop: 20,
    
  },
  fieldRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
    justifyContent: 'space-between',
    marginVertical: 10,
  },
  label: {
    fontSize: 16,
    color: '#333',
    flex: 1,
    marginBottom:15
  },
  input: {
    flex: 1,
    borderBottomWidth: 0,
    fontSize: 16,
    paddingVertical: 5,
  },
  iconBtn: {
    marginLeft: 10,
    marginBottom: 15
  },
  editActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
    paddingBottom: 5,
  },
  changePasswordBtn: {
    flexDirection: 'row',
    backgroundColor: 'rgba(109, 109, 236, 0.81)',
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 30,
    alignItems: 'center',
    marginTop: 30,
  },
  changePasswordText: {
    color: '#fff',
    marginLeft: 8,
    fontSize: 16,
  },
  logoutBtn: {
    flexDirection: 'row',
    marginTop: 20,
    alignItems: 'center',
  },
  logoutText: {
    color: 'rgba(167, 167, 234, 1)',
    fontSize: 16,
    marginLeft: 5,
  },
    dropdown: {
  
    // borderColor: 'gray',
    // borderWidth: 0.5,
    // borderRadius: 8,
    // paddingHorizontal: 8,
  
    
    marginTop:23,
    borderBottomWidth:1,
    paddingBottom:16,
    borderBottomColor: '#ccc'
    
  },
  placeholderStyle: {
    fontSize: 16,
    color: 'gray',
  },
  selectedTextStyle: {
    fontSize: 16,
    color: 'black',
  }
});