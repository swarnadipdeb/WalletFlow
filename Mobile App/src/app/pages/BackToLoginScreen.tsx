import { View, Text } from 'react-native'
import React from 'react'
import { Box } from '@gluestack-ui/themed';
import Dialog from "react-native-dialog";

const BackToLoginScreen = ({visible, navigation, setIsSessionExpired}) => {
  return (
      <>
          {visible && <View style={{flex:1, top:0, bottom: 0, right:0 , left:0, position:'absolute',zIndex:3}}>
      <Box
        flex={1}
        justifyContent="center"
        alignItems="center"
        backgroundColor='#rgba(0, 0, 0, 0.45)' // Optional background color
      >
      <View>
        <Dialog.Container visible={visible}>
        <Dialog.Title>Session Expired</Dialog.Title>
        <Dialog.Description>Go to Login page and Try again</Dialog.Description>
        <Dialog.Button label='Login again' onPress={()=>{
            navigation.replace('Login', {name: 'Login'})
            setIsSessionExpired(false)
        }}/>
        </Dialog.Container>
        </View>
      </Box>
      </View>
      }
      </>
    );
}

export default BackToLoginScreen