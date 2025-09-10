import React, { useState } from 'react';
import { Box, Spinner } from '@gluestack-ui/themed';
import { Pressable, Text, TouchableOpacity, View } from 'react-native';

const SpinnerScreen = ({visible}) => {
  return (
    <>
        {visible && <View style={{flex:1, top:0, bottom: 0, right:0 , left:0, position:'absolute',zIndex:1}}>
    <Box
      flex={1}
      justifyContent="center"
      alignItems="center"
      backgroundColor='#rgba(0, 0, 0, 0.45)' // Optional background color
    >
      <Spinner size="large" color='rgba(1,1,1,1)' />
    </Box>
    </View>
    }
    </>
  );
};

export default SpinnerScreen;
