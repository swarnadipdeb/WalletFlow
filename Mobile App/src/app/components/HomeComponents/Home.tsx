import { View, Text, StyleSheet, Button,FlatList, ScrollView, Dimensions, TouchableOpacity, TextInput, useWindowDimensions } from 'react-native'
import React, { useEffect, useState } from 'react'
import { BarChart, LineChart } from 'react-native-gifted-charts';
import * as Progress from 'react-native-progress';
import Dialog from "react-native-dialog";
import Icon from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Dropdown } from 'react-native-element-dropdown';
import Popover, { PopoverPlacement } from 'react-native-popover-view';
import { useIsFocused } from '@react-navigation/native';


const currencyData = [
  { label: 'INR', value: 'INR' },
  { label: 'USD', value: 'USD' },
  { label: 'EUR', value: 'EUR' },
];

const Home = ({Today,data,SERVER_URL,loadUserInfo,userInfo,navigation,targetandCurrencyOpen, setTargetandCurrencyOpen, isDataChanged, reqWtRefreshToken, dataTranslationLayer, setmDATA, setIsbuffering, setIsSessionExpired, setNotificationBarBg, setIsDataChanged}) => {

const [Gdata,setGdata] = useState([

     { value: 0, label: 'NaN' },
    { value: 0, label: 'NaN' },
     { value: 0, label: 'NaN' },
    { value: 0, label: 'NaN' },
     { value: 0, label: 'NaN' },
      
  ]);
  const [cGdata,setcGdata] = useState(
    [
     { value: 0, label: 'NaN' },

    ]
  )
const [dummydata,setDummydata] = useState([
    // { value: 15, label: 'JAN' },
    //  { value: 30, label: 'FEB' },
    // { value: 10, label: 'W', }, // highlighted point
    // { value: 48, label: 'T',  },
    //  { value: 18, label: 'F',  },
      // { value: 63, label: 'S',  },
      // { value: 89, label: 'S',  },
    //     { value: 10, label: 'W', }, // highlighted point
    // { value: 48, label: 'T',  },
    //  { value: 18, label: 'F',  },
    //   { value: 63, label: 'S',  },
    //   { value: 89, label: 'S',  },
    //   { value: 89, label: 'S',  },
      
  // { value: null, label: '',  },
  ]);

  const currencyData = [
  { label: 'INR', symbol: '₹' }, 
  { label: 'USD', symbol: '$' }, 
  { label: 'EUR', symbol: '€' }
];



const currencyMap = Object.fromEntries(currencyData.map(c => [c.label, c.symbol]));


   const [size, setSize] = useState({ width: 0, height: 0 });
   const [gphspacing,setGphspacing] = useState(45);
   const [monthlyExpanse,setMonthlyExpanse] = useState(0)
   const [fiveDataPreview,setFiveDataPreview] = useState(null)
   const [target,setTarget] = useState('1');
   const [currency,setCurrency] = useState('INR')
   const [sumSuffix,setSumSuffix] = useState('')
   const [gDataCpy,setGDataCpy] = useState(null)
   const [visibleTgT, setVisibleTgT] = useState(false);
   const [visibleSgT, setVisibleSgT] = useState(false);
   


   const isFocused = useIsFocused();

   useEffect(()=>{
    function changeNotificationBarClr(){
      if(isFocused===true){
        setNotificationBarBg('rgba(203, 203, 246, 0.8)')
      }
    }
    changeNotificationBarClr()
   },[isFocused])

 const {height, width} = useWindowDimensions()

 const isRotated = width >= height
 const [adjustHeight, setAdjustHeight] = useState(isRotated ? height * 0.15 : height * 0.35);


 useEffect(()=>{
  if(isRotated){
    setAdjustHeight(height * 0.55)
  }else{
    setAdjustHeight(height*0.15)
  }
 },[isRotated])

 useEffect(()=>{
  function maxdataval(){
    let cal = 0;
    if(Gdata!==null){
      Gdata.forEach(item => {
          if(cal<item.value){
            cal =  item.value
          }
      })
      let dv = 1
      if(cal<1000){
        setSumSuffix('')
      }
      if(cal>=1000 && cal<1000000){
        dv = 1000
        setSumSuffix('K')
      }
      if(cal>=1000000 && cal<100000000){
        dv = 1000000
        setSumSuffix('M')
      }
      if(cal>100000000){
        dv = 100000000
        setSumSuffix('B')
      }
      const tempList = [];
      Gdata.forEach(item => {
          tempList.push({value: (Math.trunc(item.value/dv)), label: item.label})
      })
      setGdata(tempList)
    }
  }

  maxdataval()

 },[gDataCpy])


 const reqWtAccessToken = async()=>{
    try{
      setIsbuffering(true)
        const accessToken= await AsyncStorage.getItem('accessToken')
        const startdate = new Date(currentYear, currentMonthIndex, 1).toISOString()
        const enddate = new Date(currentYear, currentMonthIndex, getLastDayOfMonth(currentYear,currentMonthIndex),23,59,59,999).toISOString()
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
        setmDATA(translatedData)
  }
  return response
}catch(error){
  console.log(`Error while fetching through accessToken ${error}`)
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
},[isDataChanged])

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
        first_name: userInfo.first_name,
        last_name: userInfo.last_name,
        phone_number: userInfo.phone_number,
        email: userInfo.email,
        currency: currency,
        target: parseFloat(target)
      })
  })
  setIsDataChanged(true)
  if(response.ok){
    const jsonData = await response.json();
    setUserInfo(jsonData)
  }
  return response.ok;
}catch(err){
  console.log(err)
}
}

function mexpanses(mdata){
  let cal = 0
  for(let i = 0;i<mdata.length;i++){
     cal += mdata[i].value
  }
  setMonthlyExpanse(cal)
}

useEffect(()=>{
  if(gDataCpy!==null){
  mexpanses(gDataCpy)
 }
  const sortData = (data) => {data.sort((a,b) => ((new Date(b.created_at)>new Date(a.created_at))?1: -1))}
      if(data!==null) {
        sortData(data)
        setFiveDataPreview(data.slice(0,5))
    }

},[Gdata]

)



   const today = new Date();
const currentYear = today.getFullYear();
const currentMonthIndex = today.getMonth();

function getLastDayOfMonth(year, monthIndex) {
  return new Date(year, monthIndex+1, 0).getDate();
}

  function getWeeksInMonth(year, month) {
  // month is 0-based: 0 = Jan, 11 = Dec
  const weeks = [];

  // First day of month
  const firstDayOfMonth = new Date(year, month, 1);
  // Last day of month
  const lastDayOfMonth = new Date(year, month + 1, 0);

  // Start with first Monday on or before the first day
  const firstWeekStart = new Date(firstDayOfMonth);
  const dayOfWeek = firstWeekStart.getDay() ; // Sunday=7
  if (dayOfWeek !== 1) {
    // If not Monday, move back to previous Monday
    firstWeekStart.setDate(firstWeekStart.getDate() - (dayOfWeek - 1));
  }

  let currentWeekStart = new Date(firstWeekStart);

  while (currentWeekStart <= lastDayOfMonth) {
    const currentWeekEnd = new Date(currentWeekStart);
    currentWeekEnd.setDate(currentWeekStart.getDate() + 6);

    // Make sure weekEnd doesn't go past last day of month
    const weekStart = new Date(Math.max(currentWeekStart, firstDayOfMonth));
    const weekEnd = new Date(Math.min(currentWeekEnd, lastDayOfMonth));

    weeks.push({
      start: weekStart,
      end: weekEnd
    });

    // Next week
    currentWeekStart.setDate(currentWeekStart.getDate() + 7);
  }

  return weeks;
}

   useEffect(()=>{
    const spacing = () =>{
      setGphspacing(((42*7)/(dummydata.length+1))+10)
    }
    spacing()
   },[dummydata.length])

   useEffect(() => {
    const tdata = []
    const handlegraphcal = () => {
      const weeks = getWeeksInMonth(Today.getFullYear(),Today.getMonth());
     weeks.forEach((week, index) => {
      const sdate = week.start.getDate()
      const edate = week.end.getDate()
      let cal = 0
    for (let i = 0; i < data.length; i++) {
    const ddate= parseInt(data[i].created_at.split('T')[0].split('-')[2],10)
    if(ddate>=sdate && ddate<=edate){
      cal += parseFloat(data[i].amount)
    }
}
cal = Math.round(cal)
if((parseInt(Today.getDate(),10)>=sdate)){
 tdata.push({value: cal, label: `W${index+1}`})
}else{
  tdata.push({value: 0, label: `W${index+1}`})
}

});

    }
    
    handlegraphcal()

    setGdata(tdata)
    setGDataCpy(tdata)
    
   },[data])

   
       const renderItem = ({ item }) => (
        <View style={style.itemContainer}>
         <View style={style.row}>
           <View style={{marginTop:13}}>
             <Text style={style.amount}>{item.amount} {item.currency}</Text>
             <Text style={style.description}>To {item.merchant}</Text>
           </View>
           <View style={style.iconsContainer}>
             <TouchableOpacity style={style.iconButton} onPress={() => {navigation.navigate('Expanses', {name:'Expanses'})}}>
               <Icon name="arrow-forward-ios" size={20} color="#424242ff" />
             </TouchableOpacity>
           </View>
         </View>
         <Text style={style.date}>{convertTime(item.created_at)}</Text>
       </View>
     );
   
const convertTime = (isoString:string)=>{
      const date = new Date(isoString);

      const day = String(date.getDate()).padStart(2, '0');
      const month = String(date.getMonth() + 1).padStart(2, '0'); 
      const year = date.getFullYear();

     const hours = String(date.getHours()).padStart(2, '0');
     const minutes = String(date.getMinutes()).padStart(2, '0');
     return `${day}/${month}/${year} at ${hours}:${minutes}`
  }
  

  return (
    <View style ={style.container}>
      <Dialog.Container visible={targetandCurrencyOpen} >
        <Dialog.Title>Set Your Spending Target Amount</Dialog.Title>
      <View style={{width:'100%'}}>
            <Text style={{width:300,marginBottom:5,fontSize:15}}>Amount</Text>
            <View style={{flexDirection:'row',width:'100%'}}>
          <TextInput
         style={style.input2}
         placeholder='Amount'
         value = {target}
         onChangeText={text => setTarget(text)}
        // secureTextEntry={secureTextEntry}
        placeholderTextColor="#999"
      />
      <Dropdown
        style={style.dropdown}
        placeholderStyle={style.placeholderStyle}
        selectedTextStyle={style.selectedTextStyle}
        data={currencyData}
        maxHeight={200}
        labelField="label"
        valueField="value"
        placeholder={currency}
         value={currency}
        onChange={item => {
          setCurrency(item.value);
        }}
      />
            </View>
          </View>

          <Dialog.Button label='Set Later(default)'onPress={() => setTargetandCurrencyOpen(false)}/>
          <Dialog.Button label='Done' onPress={() => {
            if(userInfo!==null){
              updateUserInfo()
            }
            setTargetandCurrencyOpen(false)
            }}/>
          
          </Dialog.Container>
      <LinearGradient colors={['rgba(203, 203, 246, 0.8)','#fff']} style={style.safecontainer} start={{x:0,y:0}} end={{x:1,y:1}}>
        <View style={{flex:4}}>
        <ScrollView style={{flex:1}}>
    <View style={style.header}>
      <View style={style.headerName}><Text style={{paddingLeft:10,fontWeight:500,fontSize:30}}>Home</Text></View>
      <View style={style.headerProfileIcon}>
        <Icon name="person" size={50} color="#abadabff" />
      </View>
      </View>
    <View style={style.dashboard}>
      <View style={{padding:5 , flexDirection:'row', justifyContent:'space-between', marginBottom: 5}}>
        {/* <Text style={{fontSize: 13.5, fontWeight:500}}>This Month (Target: <Text style={{textDecorationLine:'underline', color:"rgba(4, 63, 108, 1)"}}>{userInfo==null ? "N/A" : userInfo.target>=100000 ? userInfo.target.toString().slice(0,5)+".." : userInfo.target} {userInfo==null ? "N/A" : currencyMap[userInfo.currency]}</Text>)</Text> */}
        <View style={{flexDirection:'row'}}>
        <Text style={{ fontSize: 13.5, fontWeight: 500}}>
       This Month(Target :
      </Text>

  <Popover
    isVisible={visibleTgT}
    onRequestClose={() => setVisibleTgT(false)}
    backgroundStyle={{ backgroundColor: "transparent" }}
    placement={PopoverPlacement.TOP}
    from={(
      <TouchableOpacity onPress={() => setVisibleTgT(true)}>
        <Text style={{textDecorationLine:'underline', color:"rgba(4, 63, 108, 1)"}}>{userInfo==null ? "N/A" : userInfo.target>=100000 ? userInfo.target.toString().slice(0,5)+".." : userInfo.target} {userInfo==null ? "N/A" : currencyMap[userInfo.currency]}</Text>
      </TouchableOpacity>
    )}
  >
    <Text>
      {userInfo==null ? "N/A" : userInfo.target} {userInfo == null ? "N/A" : currencyMap[userInfo.currency]}
    </Text>
  </Popover>
  <Text style={{ fontSize: 13.5, fontWeight: 500}}>
       )
  </Text>
  </View>
<View style={{flexDirection:'row'}}>
        <Text style={{ fontSize: 13.5}}>
       Spending:
      </Text>

  <Popover
    isVisible={visibleSgT}
    onRequestClose={() => setVisibleSgT(false)}
    backgroundStyle={{ backgroundColor: "transparent" }}
    placement={PopoverPlacement.TOP}
    from={(
      <TouchableOpacity onPress={() => setVisibleSgT(true)}>
        <Text style={{ textDecorationLine: "underline", color: "rgba(4, 63, 108, 1)" }}> {monthlyExpanse >= 100000 ? monthlyExpanse.toString().slice(0, 5) + ".." : monthlyExpanse} {userInfo == null ? "N/A" : currencyMap[userInfo.currency]}</Text>
      </TouchableOpacity>
    )}
  >
    <Text>
      {monthlyExpanse} {userInfo == null ? "N/A" : currencyMap[userInfo.currency]}
    </Text>
  </Popover>
  </View>
      </View>
      <ScrollView style={{borderRadius:10,padding:10,backgroundColor:'white'}} horizontal={true}>
        {/* <View style={{padding:50,backgroundColor:'pink'}}> </View> */}
       <View style={{height:adjustHeight,width: width}}> {/*per 10 data increment add dynamic width range*/}
   <View style={{ position: 'relative',flex:1,zIndex:-1}} onLayout={(event) => {
        const { width, height } = event.nativeEvent.layout;
        setSize({ width, height });
      }} >
      
  <View style={{ position: 'absolute', top: 0, left: 0, right: 0,zIndex:1}}>
      {/* <LineChart
       height={size.height}
       width={size.width}
       spacing={gphspacing}
        areaChart
        curved={false}
        data={Gdata}
        isAnimated
        animateOnDataChange
        thickness={2}
        color="rgba(126, 126, 240, 1)"
        startFillColor="rgba(134, 134, 240, 1)"
        endFillColor="#ffffff"
        startOpacity={0.3}
        endOpacity={0}
        hideRules
        yAxisColor="transparent"
        xAxisColor="transparent"
        yAxisTextStyle={{ color: 'rgba(126, 126, 240, 1)' }}
        xAxisLabelTextStyle={{ color: '#333', fontSize: 12 }}
        showVerticalLines={false}
        dataPointsColor="rgba(126, 126, 240, 1)"
        dataPointsRadius={5}
        hideYAxisText={false}
        yAxisLabelPrefix='₹'
        yAxisLabelSuffix=''
        noOfSections={5}
        yAxisLabelWidth={45}
        renderDataPointsAfterAnimationEnds={true}
        hideOrigin={true}
        yAxisTextNumberOfLines={5}
      /> */}

       <BarChart
       height={isRotated? size.height-25 : size.height-20}
       width={size.width}
        data={Gdata}
        barWidth={isRotated? 80 : 35 }
        cappedBars
        capColor={'rgba(78, 0, 142)'}
        capThickness={4}
        noOfSections={isRotated? 5 : 3}
        disablePress
        hideOrigin
        yAxisLabelPrefix={userInfo===null? "" : currencyMap[userInfo.currency]}
        yAxisLabelSuffix={sumSuffix}
        yAxisLabelWidth={45}
        showGradient
        spacing={isRotated? 50 : 20}
        gradientColor={'rgba(126, 126, 240, 1)'}
        frontColor={'#fff'}
         yAxisColor="transparent"
        xAxisColor="transparent"
        />

    </View>
  </View>
   </View>
      </ScrollView>
          <View style={{paddingTop:10, flexDirection:'row', justifyContent:'space-between' }}>
        <Progress.Bar progress={userInfo===null? 0 : (monthlyExpanse/userInfo.target)} width={isRotated ? width*0.85 : width*0.8} height={20}  borderColor='rgba(78, 78, 143, 1)' style={{borderRadius:20}} color='rgba(126, 126, 240, 1)' />
        <Text>{userInfo===null? "loading..." : `${(Math.round((monthlyExpanse/userInfo.target)*100)<=100? Math.round((monthlyExpanse/userInfo.target)*100) : 100)}%`}</Text>
      </View>
        </View>
        </ScrollView>
        </View>
    <View style={style.expansePreview}>
      <View style={{flexDirection: 'row', justifyContent:'space-between'}}>
      <Text style={{marginLeft:15,marginTop:5, fontWeight:500}}>Recent Transactions</Text>
      <Text style={{textDecorationLine:'underline', marginTop:5,marginRight:15, color:'rgba(32, 32, 143, 1)'}} onPress={()=>{navigation.navigate('Expanses',{name:'Expanses'})}}>View all</Text>
      </View>
      <FlatList 
          style={style.list}
          data={fiveDataPreview}
            renderItem={renderItem}
            ListEmptyComponent={
            <Text style={{ textAlign: 'center', marginTop: 20 }}>
                No data available!
              </Text>
              }
              keyExtractor={item=>item.external_id}
          />
    </View>
    </LinearGradient>
    </View>
  )
}

export default Home

const style = StyleSheet.create({
    container: {
    flex: 1,
  },
  safecontainer:{
flex:1,

  },
  header:{
    flex:1,
    flexDirection:'row',
    borderRadius: 15,
    justifyContent:'space-between',
    margin: 5
  },
  dashboard:{
    flex:3,
    backgroundColor:'rgba(192, 192, 243, 0.82)',
    borderRadius: 15,
    margin: 5,
    padding:10
},
  expansePreview:{
    flex:5,
    backgroundColor:"rgba(165, 165, 220, 0.68)",
    borderRadius: 15,
    margin: 5
},

headerProfileIcon:{
  height:50,
  width:50,
  backgroundColor:'white',
  borderRadius:50,
  margin:13
},

headerName:{
  flex: 5,
  borderRadius:50,
  margin:13,
  justifyContent:'center',
},
list: {
  //   backgroundColor: 'rgba(230, 93, 237, 1)', 
  //   borderBottomLeftRadius:10,
  // borderBottomRightRadius:10,
    height: '100%',
    width: '100%',
    paddingBottom: 10,
    marginTop:10
    // elevation: 10
              
  },
  itemContainer: {
    backgroundColor: 'rgba(234, 234, 240, 1)',
    borderRadius: 10,
    padding: 16,
    marginBottom: 12,
    marginHorizontal:10
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  amount: {
    fontWeight: 'bold',
    fontSize: 18,
    color: '#000',
  },
  description: {
    fontSize: 14,
    color: '#000',
    marginTop: 4,
  },
  iconsContainer: {
    flexDirection: 'row',
  },
  iconButton: {
    marginLeft: 12,
  },
  date: {
    fontSize: 12,
    color: '#000',
    marginTop: 8,
    alignSelf: 'flex-end',
  },
   input2: {
    padding:10,
    height: 50,
    marginRight:10,
    borderColor: '#ccc',
    backgroundColor:'white',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 15,
    fontSize: 16,
     flex:7,
    color: '#000',
  },
   dropdown: {
    height: 50,
    borderColor: 'gray',
    backgroundColor:'white',
    borderWidth: 0.5,
    borderRadius: 8,
    paddingHorizontal: 8,
    flex:6
  },
  placeholderStyle: {
    fontSize: 16,
    color: 'gray',
  },
  selectedTextStyle: {
    fontSize: 16,
    color: 'black',
  },
})