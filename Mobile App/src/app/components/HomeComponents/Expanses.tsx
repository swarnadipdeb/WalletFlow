import { View, Text, FlatList, StyleSheet, TextInput, TouchableOpacity, Alert, useColorScheme, ToastAndroid } from 'react-native'
import React, { useRef, useState, useEffect } from 'react'
import Sort from 'react-native-vector-icons/MaterialCommunityIcons';
import Dialog from "react-native-dialog";
import Calendar from "react-native-calendar-range-picker";
import Icon from 'react-native-vector-icons/Ionicons';
import Icon2 from 'react-native-vector-icons/MaterialIcons';
import { ScrollView } from '@gluestack-ui/themed';
import Icon3 from 'react-native-vector-icons/Feather'; 
import { Dropdown } from 'react-native-element-dropdown';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useIsFocused } from '@react-navigation/native';

const currencyData = [
  { label: 'INR', value: 'INR' },
  { label: 'USD', value: 'USD' },
  { label: 'EUR', value: 'EUR' },
];
const dataDropdown = [
  { label: 'Amount', value: 'amount' },
  { label: 'Merchant', value: 'merchant' },
];



const Expanses = ({fromdate,setfromdate,todate,settodate,data,setdata,settongle,tongle,reqWtRefreshToken,SERVER_URL, setIsBuffering, isDataChanged, setIsDataChanged, setIsSessionExpired, userInfo, setNotificationBarBg}) => {

  const [showAlertDialog, setShowAlertDialog] = useState(false)
  const [isVisibleConfirmText,setIsVisibleConfrimText] = useState(false)
  const [newFromDate,setNewFromDate] = useState(null)
  const [newToDate,setNewToDate] = useState(null)
  const [sortDialogOpen, setSortDialogOpen] = useState(false)
  const [addDialogOpen,setAddDialogOpen] = useState(false)
  const [addDialogAmountValue, setAddDialogAmountValue] = useState('')
  const [addDialogMarchantValue, setAddDialogMarchantValue] = useState('')
  const [currency,setCurrency] = useState('INR')
  const [isUpdateExpense,setIsUpdateExpense] = useState(false)
  const [listData,setListData] = useState(null)
  const [sortByValue, setSortByValue] = useState('amount')
  const [serchedData, setSearchedData] = useState(null)
  const [searchInputText, setSearchInputText] = useState('')
  const [dialogChennelValue,setDialogChennelValue] = useState('')
  
 const isFocused = useIsFocused();
 
    useEffect(()=>{
     function changeNotificationBarClr(){
       if(isFocused===true){
         setNotificationBarBg('rgba(242, 242, 242, 1)')
       }
     }
     changeNotificationBarClr()
    },[isFocused])
  

   useEffect(()=>{
    const autoRefresh = () => {
      settongle(!tongle)
      setIsDataChanged(false)
    }
      autoRefresh()
    
   },[isDataChanged])

  const onSearch = (text) => {
    let tempList = data.filter(item => {
      return item[sortByValue]?.toString().toLowerCase().indexOf(text.toLowerCase()) > -1;
    });
    setSearchedData(tempList);
  };



const deleteExpanse = async(external_id) => {
   try{ 
        setIsBuffering(true)
        const accessToken= await AsyncStorage.getItem('accessToken')
        async function request() {
        const response = await fetch(`http://${SERVER_URL}/expense/v1/deleteExpanse?externalId=${encodeURIComponent(external_id)}`,{
        method: 'DELETE',
        headers:{
         Accept: 'application/json',
         'Content-Type': 'application/json',
          Authorization : 'Bearer ' + accessToken,
        'X-Requested-With': 'XMLHttpRequest'
      },
     
  })
  return response
}
  let response = await request()
  setIsDataChanged(true)
 
  
  if(!response.ok){
    if(reqWtRefreshToken()){
      response = await request()
      setIsDataChanged(true)
     //need to navigate to login screen
    }
    else{
      setIsSessionExpired(true)
    }
  }

  return response.ok
}catch(error){
  setIsBuffering(false)
  console.log(`Error while fetching through accessToken ${error}`)
}
} 

const createExpanse = async(addDialogAmountValue,addDialogMarchantValue, dialogChennelValue) => {
   try{
    setIsBuffering(true)
        const accessToken= await AsyncStorage.getItem('accessToken')
        async function request() {
        const response = await fetch(`http://${SERVER_URL}/expense/v1/addExpense`,{
        method: 'POST',
        headers:{
         Accept: 'application/json',
         'Content-Type': 'application/json',
          Authorization : 'Bearer ' + accessToken,
        'X-Requested-With': 'XMLHttpRequest'
      },
      body: JSON.stringify({
        amount: parseFloat(addDialogAmountValue),
        merchant: addDialogMarchantValue,
        chennel: dialogChennelValue,
        currency: userInfo.currency??"INR",
        created_at: (new Date()).toISOString()
      })
     
  })
  return response;
}

  let response = await request()
  setIsDataChanged(true)
 

  if(!response.ok){
    if(reqWtRefreshToken()){
      response = await request()
      setIsDataChanged(true)
     //need to navigate to login screen
    }
    else{
      setIsSessionExpired(true)
    }
    
  }
  return response.ok
}catch(error){
  console.log(`Error while fetching through accessToken ${error}`)
}
} 

const updateExpanse = async(item,addDialogAmountValue,addDialogMarchantValue, dialogChennelValue) => {
   try{
    setIsBuffering(true)
        const accessToken= await AsyncStorage.getItem('accessToken')
        async function request() {
        const response = await fetch(`http://${SERVER_URL}/expense/v1/updateExpanse`,{
        method: 'PUT',
        headers:{
         Accept: 'application/json',
         'Content-Type': 'application/json',
          Authorization : 'Bearer ' + accessToken,
        'X-Requested-With': 'XMLHttpRequest'
      },
      body: JSON.stringify({
        amount: parseFloat(addDialogAmountValue),
        external_id: item.external_id,
        merchant: addDialogMarchantValue,
        chennel: dialogChennelValue,
        currency: item.currency,
        created_at: item.created_at
      })
     
  })
  return response;
}
let response = await request()
  setIsDataChanged(true)
 
  
  if(!response.ok){
    if(await reqWtRefreshToken()){
      response = await request()
      setIsDataChanged(true)
      //need to navigate to login screen
    }
    else{
      setIsSessionExpired(true)
    }
    
  }
  
  return response.ok
}catch(error){
  console.log(`Error while fetching through accessToken ${error}`)
}
} 

useEffect(
  ()=>{
    function inputCleanUp(){
      setSearchedData(null)
    }
    if(searchInputText.length===0){
      inputCleanUp()
    }
  },[searchInputText]
)


  const convertTime = (isoString:string)=>{
      const date = new Date(isoString);

      const day = String(date.getDate()).padStart(2, '0');
      const month = String(date.getMonth() + 1).padStart(2, '0'); 
      const year = date.getFullYear();

     const hours = String(date.getHours()).padStart(2, '0');
     const minutes = String(date.getMinutes()).padStart(2, '0');
     return `${day}/${month}/${year} at ${hours}:${minutes}`
  }

    const renderItem = ({ item }) => {
      return(
     <View style={styles2.itemContainer}>
      <View style={styles2.row}>
        <View style={{marginTop:13,width:"80%"}}>
          <Text style={styles2.amount}>{item.amount} {item.currency}</Text>
          <Text style={styles2.description}>To : {(item.merchant===null ? <Text style={{fontSize:8.5, color:'rgba(206, 6, 6, 1)'}}>unable to fetch the marchant try to set it manually</Text> : <Text>{item.merchant}</Text>)}</Text>
          <Text style={styles2.description}>By : {(item.chennel===null ? <Text style={{fontSize:8.5, color:'rgba(206, 6, 6, 1)'}}>unable to fetch the marchant try to set it manually</Text> : <Text>{item.chennel}</Text>)}</Text>
        </View>
        <View style={styles2.iconsContainer}>
          <TouchableOpacity style={styles2.iconButton} onPress={() => {setAddDialogOpen(true),setIsUpdateExpense(true), setAddDialogAmountValue((item.amount).toString()),setAddDialogMarchantValue(item.merchant),setDialogChennelValue(item.chennel),setListData(item)}}>
            <Icon3 name="edit-2" size={20} color="#fff" />
          </TouchableOpacity>
          <TouchableOpacity style={styles2.iconButton} onPress={()=>(createDeleteButtonAlert(item.external_id))}>
            <Icon3 name="trash-2" size={20} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>
      <Text style={styles2.date}>{convertTime(item.created_at)}</Text>
    </View>
)};

async function handledeletion(eId) {
  const response = await deleteExpanse(eId)
  return response;
  
}


const createDeleteButtonAlert = (ext_id) =>
    Alert.alert('Delete Expense', 'Are you sure you want to delete the expense?', [

      {
        text: 'Cancel',
        onPress: () => { setListData(null)},
        style: 'cancel',
      },
      {text: 'Yes', onPress: () => {
         handledeletion(ext_id)
          }},
    ]);


  return (
    <View
    style={styles.container}
    >
    <View 
    style={styles.reserve}
    >
    <View style={{flex:1}}>
      <ScrollView style={{flex:1}}>
      <View style={{flexDirection:'row', flex:1}}>
          <View style={{flex: 9,flexDirection:'row',height:'90%',alignItems:'center', borderColor: '#ccc',borderWidth: 1,borderRadius: 8,paddingHorizontal: 16,backgroundColor:'white',marginBottom:10}}>
            <Dropdown
        style={{width:90,height:'100%'}}
        containerStyle={{width:110}}
        data={dataDropdown}
        labelField="label"
        valueField="value"
        placeholder="Select"
        value={sortByValue}
        onChange={item => {
          setSortByValue(item.value);
        }}
      />
      <Icon name="search" size={22} color="#888" style={{marginButtom:5}}/>
      <TextInput
        style={{flex:1,fontSize:16}}
        placeholder="Search..."
        placeholderTextColor="#rgb(192, 186, 186)"
        value={searchInputText}
        onChangeText={(text)=>{setSearchInputText(text)
          onSearch(text)}}
      />
    </View>
         <TouchableOpacity
          // style={styles.button}
          style={{flex:1, alignItems:'center',justifyContent:'center',padding:0}}
          onPress={() => (setSortDialogOpen(true))}
        >    <Sort style={{marginBottom: -5}} name="sort" color="#000" size={23}/>
              <Text>sort</Text>
        </TouchableOpacity>

            <Dialog.Container visible={sortDialogOpen} contentStyle={styles2.dialogContainer} onBackdropPress={() => {setSortDialogOpen(false)}}>
        <TouchableOpacity style={styles2.option1} onPress={() => { serchedData===null?  setdata(data.sort((a,b)=>(b.amount-a.amount))) : setSearchedData(serchedData.sort((a,b) => (b.amount-a.amount))),setSortDialogOpen(false)}}>
          <Text style={styles2.optionText}>High to Low Amount</Text>
        </TouchableOpacity>
        <View style={styles2.divider} />

        <TouchableOpacity style={styles2.option} onPress={() => {serchedData===null?  setdata(data.sort((a,b)=>(a.amount-b.amount))) : setSearchedData(serchedData.sort((a,b) => (a.amount-b.amount))), setSortDialogOpen(false)}}>
          <Text style={styles2.optionText}>Low to High Amount</Text>
        </TouchableOpacity>
        <View style={styles2.divider} />

        <TouchableOpacity style={styles2.option} onPress={() => {serchedData===null? setdata(data.sort((a,b)=>(a.merchant>b.merchant ? 1 : -1))) : setSearchedData(serchedData.sort((a,b)=>(a.merchant>b.merchant ? 1 : -1))) , setSortDialogOpen(false)}}>
          <Text style={styles2.optionText}>Sort By Marchant</Text>
        </TouchableOpacity>
      </Dialog.Container>

{/* backgroundColor:'rgba(1, 147, 82, 0.6)' */}
         </View>
      <View style={{flexDirection:'row',flex:1,backgroundColor:'rgba(126, 126, 216, 0.6)',borderRadius:10}}>
            <View style={{flex:3, flexDirection: 'row', alignItems: 'center',marginLeft:10 }}>
        <View style={{alignItems:'center', justifyContent:'center',marginLeft:5}}>
        <Text style={styles.dateTextDispley}>From </Text>
        <Text style={styles.dateDispley}>{fromdate.getDate()}/{fromdate.getMonth() + 1}/{fromdate.getFullYear()}</Text>
        </View>
        <View style={{flex:1}}></View>
        <View style={{alignItems:'center', justifyContent:'center',marginRight:5}}>
         <Text style={styles.dateTextDispley}>To </Text>
        <Text style={styles.dateDispley}>{todate.getDate()}/{(todate.getMonth()) + 1}/{todate.getFullYear()}</Text>
        </View>
      </View>
{/* backgroundColor: 'rgb(0, 96, 53)', */}
      <TouchableOpacity 
      activeOpacity={0.6}
      style={{flex: 1,marginHorizontal:5,backgroundColor:'rgba(126, 126, 216, 0.9)',margin:5,borderRadius:10,padding:'2%',alignItems:'center',justifyContent:'center'}} onPress={()=>{setShowAlertDialog(true)}}> <Text style={{fontSize:25,fontWeight:500,color:'white'}}>Select</Text></TouchableOpacity>
         <Dialog.Container visible={showAlertDialog} contentStyle={{backgroundColor:'white'}}>
        <Dialog.Title><Text style={{color: 'black'}}>Select Dates</Text></Dialog.Title>
        <Dialog.Description>
          <View style={{height:350,width:250}}>
           <Calendar
           style={{container:styles.calender}}
            startDate={fromdate.toDateString()}
            endDate={todate.toDateString()}
            initialNumToRender={1}
          onChange={({ startDate, endDate }) => {setNewFromDate(startDate),setNewToDate(endDate)}}
  />
      <Text style={{fontSize: 11,color:'red'}}>{isVisibleConfirmText ? "Please select the two dates currectly to proceed" : null}</Text>

         </View>
        </Dialog.Description>
        <Dialog.Button label="Cancel" onPress={()=>{setShowAlertDialog(false),setIsVisibleConfrimText(false),setNewFromDate(null),setNewToDate(null)}} />
        <Dialog.Button label="Confirm" onPress={()=>{if(newFromDate !=null && newToDate != null){setfromdate((new Date(newFromDate))),settodate((new Date(newToDate))),setShowAlertDialog(false),setIsVisibleConfrimText(false),setNewFromDate(null),setNewToDate(null)}else{setIsVisibleConfrimText(true)}}} />
      </Dialog.Container>

         </View>
         </ScrollView>
         </View>
    </View>

    <View style={styles.listView}>
      <View style={{flexDirection:'row'}}>
        <Text style={{padding: 15,fontWeight:'600', flex:1}}>Transactions</Text>
         <TouchableOpacity style={{paddingVertical:10,marginRight:10}} onPress={() => {setAddDialogOpen(true)}}>
          <Icon2 name="add" size={22} color="black" style={{}}/>
        </TouchableOpacity>
        <Dialog.Container visible={addDialogOpen}>
          <View style={{width:'100%'}}>
            <View style={{flexDirection:'row',width:'100%'}}>
          <TextInput
         style={styles2.input2}
         placeholder='Amount'
         keyboardType='phone-pad'
         value={addDialogAmountValue}
         onChangeText={text => setAddDialogAmountValue(text)}
        // secureTextEntry={secureTextEntry}
        placeholderTextColor="#999"
      />
      <View
        style={styles2.dropdown}
        ><Text style={{fontSize:23,color:'grey'}}>{userInfo!==null? userInfo.currency : "loading"}</Text>
        </View>
            </View>
      
          </View>
         <View >
      <TextInput
         style={styles2.input}
         placeholder='Marchant Name'
        value={addDialogMarchantValue}
        onChangeText={text => setAddDialogMarchantValue(text)}
        // secureTextEntry={secureTextEntry}
        placeholderTextColor="#999"
      />

      <TextInput
         style={styles2.input}
         placeholder='Chennel(e.g Card, Mb Banking etc)'
        value={dialogChennelValue}
        onChangeText={text => setDialogChennelValue(text)}
        // secureTextEntry={secureTextEntry}
        placeholderTextColor="#999"
      />
          </View>
           <Dialog.Button label="Cancel" onPress={()=>{setAddDialogOpen(false),setAddDialogAmountValue(''),setAddDialogMarchantValue(''),setDialogChennelValue('')}}/>
             <Dialog.Button label="Confirm" onPress={()=>{
              if(!addDialogAmountValue) {ToastAndroid.show("Amount Connot be Empty",ToastAndroid.SHORT)}
              else{
              setAddDialogOpen(false) 
              if(isUpdateExpense){updateExpanse(listData, addDialogAmountValue,addDialogMarchantValue, dialogChennelValue), setIsUpdateExpense(false),setListData(null)} else{createExpanse(addDialogAmountValue,addDialogMarchantValue,dialogChennelValue)}
              setAddDialogAmountValue('')
              setAddDialogMarchantValue('')
              setDialogChennelValue('')
              setCurrency('INR')
              }
              }}/>
        </Dialog.Container>
        <TouchableOpacity style={{paddingVertical:10,marginRight:15}} onPress={()=>settongle(!tongle)}>
          <Icon2 name="refresh" size={22} color="black" style={{}}/>
        </TouchableOpacity>

      </View>
    <FlatList 
    style={styles.list}
    data={searchInputText===''? data : serchedData }
      renderItem={renderItem}
      ListEmptyComponent={
      <Text style={{ textAlign: 'center', marginTop: 20 }}>
          No data available!
        </Text>
        }
        keyExtractor={item=>item.external_id}
    />
    </View>
</View>
  )
}

export default Expanses

const styles = StyleSheet.create({
  container: {
    flex: 1,
     backgroundColor: 'rgba(242, 242, 242, 1)'
  },
  listView: {
    flex:5,
    borderRadius: 10,
   // backgroundColor: 'rgba(154, 240, 181, 0.47)',
   backgroundColor:'rgba(186, 186, 236, 0.59)',
    margin: 10,               
  },
  list: {
  //   backgroundColor: 'rgba(230, 93, 237, 1)', 
  //   borderBottomLeftRadius:10,
  // borderBottomRightRadius:10,
    height: '100%',
    width: '100%',
    paddingBottom: 10,
    // elevation: 10
              
  },
  reserve: {
    flex: 1,
    padding: 10,
    borderBottomWidth: 1,
    borderColor: '#ccc',
    //backgroundColor: 'rgba(5, 198, 111, 0.6)',
    backgroundColor: 'rgba(178, 178, 234, 0.81)',
    margin: 10,
    borderRadius: 10
  },
  card: {
    flex:1,
    marginHorizontal: 10,
    marginBottom: 15,
    padding: 30,
    backgroundColor: 'green',
    borderRadius: 10
  },
  dateDispley: {
    fontSize:15,
    fontFamily: 'serif',
    fontWeight : 'bold',
    flexWrap: 'wrap',
    flexShrink: 1
  },
  dateTextDispley: {
    fontSize:15,
    fontFamily: 'serif',
    fontWeight : 'bold',
    flexWrap: 'wrap',
    flexShrink: 1,
    textDecorationLine: 'underline'
  },
  
  calender: {flex:1}
});

const styles2 = StyleSheet.create({
  listContainer: {
    padding: 16,
  },
  itemContainer: {
    //backgroundColor: 'rgba(243, 232, 27, 0.84)',
    backgroundColor: 'rgba(126, 126, 216, 1)',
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
    color: '#e2e6e4',
    
  },
  description: {
    fontSize: 14,
    color: '#e2e6e4',
    marginTop: 4,
    marginBottom:-6,
  },
  iconsContainer: {
    flexDirection: 'row',
  },
  iconButton: {
    marginLeft: 12,

  },
  date: {
    fontSize: 12,
    color: '#e2e6e4',
    marginTop: 8,
    alignSelf: 'flex-end',
  },
   dialogContainer: {
    borderRadius: 10,
    padding: 0,
    backgroundColor: 'white'
  },
  option: {
    padding: 10,
    paddingLeft:10
    //alignItems: 'flex-start',
  },
   option1: {
    padding: 0,
    paddingBottom:10,
    paddingLeft:10
    //alignItems: 'flex-start',
  },
  optionText: {
    fontSize: 21,
    color: '#333',
  },
  divider: {
    height: 1,
    marginTop:5,
    backgroundColor: '#ccc',
    marginHorizontal: 0,
  },
  label: {
    marginBottom: 5,
    color: '#333',
    fontSize: 16,
  },
  input: {
    padding:10,
    height: 50,
    backgroundColor:'white',
    borderColor: '#ccc',
    marginBottom: 10,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 15,
    fontSize: 16,
    // flex:2,
    color: '#000',
  },
   input2: {
    padding:10,
    height: 50,
    marginBottom: 10,
    marginRight:10,
    backgroundColor:'white',
    borderColor: '#ccc',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 15,
    fontSize: 16,
     flex:7,
    color: '#000',
  },
   dropdown: {
    height: 50,
    //borderColor: 'gray',
    //borderWidth: 0.5,
    borderRadius: 8,
    paddingHorizontal: 8,
    alignItems:'center',
    justifyContent:'center',
    flex:2
  },
  placeholderStyle: {
    fontSize: 16,
    color: 'gray',
  },
  selectedTextStyle: {
    fontSize: 16,
    color: 'black',
  },
});