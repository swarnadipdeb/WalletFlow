import { View, Text, PermissionsAndroid, DeviceEventEmitter, StatusBar } from 'react-native'
import React, { useEffect, useState } from 'react'
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Home from '../components/HomeComponents/Home';
import Profile from '../components/HomeComponents/Profile';
import Expanses from '../components/HomeComponents/Expanses';
import Icon from 'react-native-vector-icons/Feather'; 
import Icon2 from 'react-native-vector-icons/MaterialCommunityIcons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import SpinnerScreen from './SpinnerScreen';
import { SafeAreaView } from 'react-native-safe-area-context';
import BackToLoginScreen from './BackToLoginScreen';






const Tab = createBottomTabNavigator();

const LoggedInPages = ({navigation,SERVER_URL, targetandCurrencyOpen, setTargetandCurrencyOpen}) => {
  const today = new Date();
const currentYear = today.getFullYear();
const currentMonthIndex = today.getMonth();

function getLastDayOfMonth(year, monthIndex) {
  return new Date(year, monthIndex+1, 0).getDate();
}
const currentMonthEndingDates = getLastDayOfMonth(currentYear,currentMonthIndex)
  
    
      const [FromDate, setFromDate] = useState(new Date(currentYear,currentMonthIndex,1));
      const [ToDate, setToDate] = useState(new Date(currentYear,currentMonthIndex,currentMonthEndingDates,23,59,59,999));
      const [DATA,setDATA] = useState([])
      const [mDATA,setmDATA] = useState([])
      const [mdataTongle,setmdataTongle] = useState(false)
      const [Tongle,setTongle] = useState(true)
      const [userInfo,setUserInfo] = useState(null)
      const [prevCacheMap,setPrevCacheMap] = useState(new Map())
      const [isbuffering,setIsbuffering] = useState(false)
      const [isDataChanged,setIsDataChanged] = useState(false) 
      const [isSessionExpired, setIsSessionExpired] = useState(false)
      const [notificationBarBg,setNotificationBarBg] = useState('rgba(203, 203, 246, 0.8)')
      
      


      const dataTranslationLayer = async (jdata, currency) => {
      const cacheMap = prevCacheMap;
  for (const item of jdata) {
    if (item.currency !== currency) {
      if (cacheMap.has(currency)) {
        const rate = cacheMap.get(currency);
        const num =item.amount/rate[item.currency];
        item.amount = Math.round(num*100)/100
      } else {
        try {
          const response = await fetch(`https://v6.exchangerate-api.com/v6/2b544b9eeaa3fa6a71821c4a/latest/${currency}`);
          if (!response.ok) throw new Error('Network response not OK');

          const data = await response.json();
          const rate = data.conversion_rates[item.currency];

          if (rate !== undefined) {
            cacheMap.set(currency, data.conversion_rates);
            const num =item.amount/rate;
            item.amount = Math.round(num*100)/100
          } else {
            console.warn(`Rate for ${item.currency} not found`);
          }
        } catch (err) {
          console.error('Fetch error:', err);
        }
      }
      
      item.currency = currency
    }
  }
  setPrevCacheMap(cacheMap)
  return jdata;
};



      const loadUserInfo = async()=>{
        try{
          const accessToken= await AsyncStorage.getItem('accessToken')
          const respose = await fetch(`http://${SERVER_URL}/user/v1/getUser`, {
        method: 'GET',
        headers:{
         Accept: 'application/json',
         'Content-Type': 'application/json',
          Authorization : 'Bearer ' + accessToken,
        'X-Requested-With': 'XMLHttpRequest'
      }
     
  })
  

  if(respose.ok){
    const jponse = await respose.json();
    setUserInfo(jponse);
    return jponse
  }

  return null;
          

        }catch(err){
          console.log(err +" from loading userInfo")
        }
      }

   const reqWtAccessToken = async()=>{
    try{
      setIsbuffering(true)
        const accessToken= await AsyncStorage.getItem('accessToken')
        const startdate = FromDate.toISOString();
        const enddate = ToDate.toISOString();
        const response1 = await fetch(`http://${SERVER_URL}/expense/v1/getExpanseByDate?startdate=${encodeURIComponent(startdate)}&enddate=${encodeURIComponent(enddate)}`,{
        method: 'GET',
        headers:{
         Accept: 'application/json',
         'Content-Type': 'application/json',
          Authorization : 'Bearer ' + accessToken,
        'X-Requested-With': 'XMLHttpRequest'
      }
     
  })
  const response2 = await loadUserInfo()
  const response = response1.ok && response2 !==null
  if(response){
    const jsonData = await response1.json()
    
  
      const translatedData = await dataTranslationLayer(jsonData, response2.currency)
    setDATA(translatedData)
    
    
  }
  return response
}catch(error){
  setmdataTongle(false)
  console.log(`Error while fetching through accessToken ${error}`)
}finally{
  setIsbuffering(false)
}
}

const reqWtRefreshToken = async() => {
  try{
    setIsbuffering(true)
    const refreshToken = await AsyncStorage.getItem('refreshToken');
    const response = await fetch(`http://${SERVER_URL}/auth/v1/refreshToken`,{
    method: 'POST',
    headers:{
      Accept: 'application/json',
        'Content-Type': 'application/json',
        'X-Requested-With': 'XMLHttpRequest'
      },
      body: JSON.stringify({
        token: refreshToken,
      })
     
  })
  if (response.ok) {
      const data = await response.json();
      await AsyncStorage.setItem('refreshToken', data['token']);
      await AsyncStorage.setItem('accessToken', data['accessToken']);
     
    }
    return response.ok;
  }catch(err){
    setmdataTongle(false)
    console.log("error occured in refreshToken")
  }finally{
    setIsbuffering(false)
  }
}

useEffect(()=>{
  const handlerequest = async() => {
    const res1 = await reqWtAccessToken()
    if(!res1){
       const res2 = await reqWtRefreshToken()
       if(res2){
        const res3 = await reqWtAccessToken()
       }else{
        // need to navigate to login screen
        setIsSessionExpired(true)
       }
    }
    
  }
  handlerequest()
},[FromDate,Tongle])

// useEffect(()=>{
//   const handleGetUserInfo = async() =>{
//     const response = await loadUserInfo()
//     if(!response){
//       const response2 = await reqWtRefreshToken()
//       if(response2){
//         await loadUserInfo()
//       }else{
//         //do logout
//       }
//     }
//   }
//   handleGetUserInfo()
// },[]
// )

const [receiveSmsPermission, setReceiveSmsPermission] = useState('');

  const requestSmsPermission = async () => {
    try {
      const permission = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.RECEIVE_SMS
      );
      setReceiveSmsPermission(permission);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    requestSmsPermission();
  }, []);

  useEffect(() => {
    if (receiveSmsPermission === PermissionsAndroid.RESULTS.GRANTED) {
      const subscriber = DeviceEventEmitter.addListener(
        'onSMSReceived',
        (message) => {
          try {
            const { messageBody, senderPhoneNumber } = JSON.parse(message);
            sendMessageToAPI(messageBody)
            
          } catch (error) {
            console.error('Error processing SMS:', error);
          }
        }
      );

      return () => {
        subscriber.remove();
      };
    }
  }, [receiveSmsPermission]);

  const sendMessageToAPI = async (message: string) => {
    try {
      const SERVER_BASE_URL = {SERVER_URL};
      const accessToken = await AsyncStorage.getItem('accessToken');
      async function  request() {
      const response = await fetch(
        `http://${SERVER_URL}/v1/ds/message`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ message })
        }
      )
    return response;
    }
    let response =  await request()
      if (!response.ok) {
        if(await reqWtRefreshToken()){
           response = await request()
        }else{
          setIsSessionExpired(true)
        }
       response = await response.json();
      }
    } catch (error) {
      console.error('Error sending message to API:', error);
    }
  };

  return(
    <SafeAreaView style={{flex:1, 
      backgroundColor:notificationBarBg
    }} 
    edges={['top', 'left', 'right']}>
       <StatusBar barStyle="dark-content"/>
      <BackToLoginScreen visible={isSessionExpired} navigation={navigation} setIsSessionExpired={setIsSessionExpired}/>
      <SpinnerScreen visible={isbuffering}/>
      <Tab.Navigator
      screenOptions={
        {tabBarActiveTintColor: 'rgba(108, 108, 221, 1)', tabBarHideOnKeyboard: true}
      }
      >
        <Tab.Screen 
        name="Home"
        children={(props) => (
          <Home {...props} Today={today} data={mDATA} SERVER_URL={SERVER_URL} setFromDate={setFromDate} loadUserInfo={loadUserInfo} userInfo={userInfo} setUserInfo={setUserInfo} targetandCurrencyOpen={targetandCurrencyOpen} setTargetandCurrencyOpen={setTargetandCurrencyOpen} isBuffering={isbuffering} setIsBuffering={setIsbuffering} isDataChanged={isDataChanged} setIsDataChanged={setIsDataChanged} reqWtRefreshToken={reqWtRefreshToken} dataTranslationLayer={dataTranslationLayer} setmDATA={setmDATA} setIsbuffering={setIsbuffering} setIsSessionExpired={setIsSessionExpired} setNotificationBarBg={setNotificationBarBg} setIsDataChanged={setIsDataChanged}/>
        )} 
        options={{tabBarIcon:({color})=>(<Icon name="home" color={color} size={25} />), headerShown: false} }/>
        <Tab.Screen 
        name='Expanses' 
        children={(props) => (
          <Expanses {...props} fromdate={FromDate} setfromdate={setFromDate} todate={ToDate} settodate={setToDate} data={DATA} setdata = {setDATA} settongle={setTongle} tongle={Tongle} reqWtRefreshToken={reqWtRefreshToken} SERVER_URL={SERVER_URL} setIsBuffering={setIsbuffering} isDataChanged={isDataChanged} setIsDataChanged={setIsDataChanged} setIsSessionExpired={setIsSessionExpired} userInfo={userInfo} setNotificationBarBg={setNotificationBarBg}/>
        )}  
        options={{tabBarIcon:({color})=>(<Icon name="list" color={color} size={25} />),headerShown: false}}/>
        <Tab.Screen name='Profile' children= {(props)=>(<Profile {...props} userInfo={userInfo} setUserInfo={setUserInfo} reqWtRefreshToken={reqWtRefreshToken} SERVER_URL={SERVER_URL} loadUserInfo={loadUserInfo} isBuffering={isbuffering} setIsBuffering={setIsbuffering} isDataChanged={isDataChanged} setIsDataChanged={setIsDataChanged} mdataTongle={mdataTongle} settongle={setTongle} tongle={Tongle} setIsSessionExpired={setIsSessionExpired} setNotificationBarBg={setNotificationBarBg}/>)} 
        options={{tabBarIcon:({color})=>(<Icon2 name="account-outline" color={color} size={25} />), headerShown: false}}/>
      </Tab.Navigator>
      </SafeAreaView>
  )
}

export default LoggedInPages