import { View, Text, PermissionsAndroid, DeviceEventEmitter } from 'react-native'
import React, { useEffect, useState } from 'react'
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context'
import { GluestackUIProvider } from '@gluestack-ui/themed'
import { NavigationContainer } from '@react-navigation/native'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import Login from './src/app/pages/Login'
import SignUp from './src/app/pages/SignUp'
import LoggedInPages from './src/app/pages/LoggedInPages'

const Stack = createNativeStackNavigator()

const App = () => {
  const [SERVER_URL, setSERVER_URL] = useState('210.79.128.130:8000')
  const [targetandCurrencyOpen, setTargetandCurrencyOpen ] = useState(false)
  
  return (
    <SafeAreaProvider>
      <GluestackUIProvider>
        <NavigationContainer>
          <Stack.Navigator>
            <Stack.Screen name='Login' 
              children={(props)=>
              (<Login {...props} SERVER_URL={SERVER_URL} setSERVER_URL={setSERVER_URL}/>)
              }
              options={{ headerShown: false }}
            />

            <Stack.Screen name='LoggedInPages' 
            children={(props)=>(
              <LoggedInPages {...props} SERVER_URL={SERVER_URL} targetandCurrencyOpen={targetandCurrencyOpen}  setTargetandCurrencyOpen={setTargetandCurrencyOpen} />)
            } options={{ headerShown: false }}/>
            
            <Stack.Screen name='SignUp' 
            children={(props) => (
              <SignUp {...props} SERVER_URL={SERVER_URL} targetandCurrencyOpen={setTargetandCurrencyOpen}/>
            )}
            options={{ headerShown: false }}
            />
          </Stack.Navigator>
        </NavigationContainer>
      </GluestackUIProvider>
    </SafeAreaProvider>
  )
}

export default App