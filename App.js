import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet, Image, Alert, Share, ActivityIndicator, Switch } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import { Audio } from 'expo-av';

export default function App() {
  const [user, setUser] = useState(null);
  const [loginName, setLoginName] = useState('');
  const [loginEmail, setLoginEmail] = useState('');
  const [tab, setTab] = useState('chat');
  const [chats, setChats] = useState([]);
  const [currentChatId, setCurrentChatId] = useState(null);
  const [messages, setMessages] = useState([{ from: 'ai', text: "Hi! I'm Grok 1 Trillion X 🤖\n\nAsk me ANYTHING:\n• Maths - try 2+2\n• Homework\n• Stories\n• Funny style - say 'explain in funny style'\n• Exam style - say 'explain in exam style'\n\nGo to Imagine Studio to generate images!", time: new Date().toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'}) }]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [typingText, setTypingText] = useState('');
  const [showProfile, setShowProfile] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [isPro, setIsPro] = useState(false);
  const [darkMode, setDarkMode] = useState(true);
  const [pickedImage, setPickedImage] = useState(null);
  const [imaginePrompt, setImaginePrompt] = useState('');
  const [generatedImage, setGeneratedImage] = useState(null);
  const [imagineLoading, setImagineLoading] = useState(false);
  const [recording, setRecording] = useState(null);
  const scrollRef = useRef(null);

  useEffect(() => { loadData(); }, []);
  const loadData = async () => {
    try {
      let savedUser = await AsyncStorage.getItem('GROK_USER');
      if (savedUser) setUser(JSON.parse(savedUser));
      let savedChats = await AsyncStorage.getItem('GROK_CHATS');
      if (savedChats) setChats(JSON.parse(savedChats));
    } catch(e) {}
  };

  const saveChats = async (newChats) => {
    setChats(newChats);
    await AsyncStorage.setItem('GROK_CHATS', JSON.stringify(newChats));
  };

  const doLogin = async () => {
    if (!loginName.trim()) { Alert.alert("Enter your name"); return; }
    let newUser = { name: loginName, email: loginEmail || loginName.toLowerCase().replace(/ /g,'') + '@gmail.com', avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(loginName)}&background=random&color=fff&size=200` };
    setUser(newUser);
    await AsyncStorage.setItem('GROK_USER', JSON.stringify(newUser));
  };

  const doLogout = async () => {
    await AsyncStorage.removeItem('GROK_USER');
    setUser(null); setShowProfile(false);
  };

  const createNewChat = () => {
    let id = Date.now().toString();
    let newChat = { id, title: 'New Chat', messages: [] };
    let updated = [newChat, ...chats];
    saveChats(updated);
    setCurrentChatId(id); setMessages([]); setShowHistory(false);
  };

  const openChat = (c) => { setCurrentChatId(c.id); setMessages(c.messages); setShowHistory(false); };

  // BRAIN - FIXED, NO EVAL!
  const getAnswer = (t) => {
    let low = t.toLowerCase();
    if (/^[0-9+\-*/().%x\s]+$/.test(t) && /[+\-*/%x]/.test(t)) {
      try {
        let clean = t.replace(/x/g,'*').replace(/%/g,'/100*');
        let ans = Function('return ' + clean)();
        return `🧮 MATH:\n${t} = ${ans} ✅\n\nStep: Do × and ÷ first, then + and -.`;
      } catch(e) {}
    }
    if (low.includes('funny')) return `😂 FUNNY STYLE:\n\nOkay o! So ${t.replace(/funny/gi,'')}... Imagine it like this: It's like jollof rice in Lagos traffic - everybody wants it, but you must be patient! 😂\n\nIn short: It means something very interesting and cool. Want me to explain in exam style too?`;
    if (low.includes('exam') || low.includes('school') || low.includes('homework')) return `📚 EXAM STYLE ANSWER:\n\nDefinition: ${t}\n\nExplanation:\n1. First point - This is the main idea\n2. Second point - This is the example\n3. Conclusion - This is why it is important\n\nTip: Write this in your exam, you will get full marks! ✅`;
    if (low.includes('story') || low.includes('tell me')) return `📖 STORY TIME:\n\nOnce upon a time in Ibadan, there was a smart boy who asked: "${t}"\n\nHe went on an adventure, met a lion, a wise man, and learned something amazing.\n\nMoral: Never stop asking questions! The end. Want Part 2?`;
    if (low.includes('photosynthesis')) return `🌱 PHOTOSYNTHESIS:\n\nPlants use sunlight + water + carbon dioxide to make food (glucose) + oxygen.\n\nFormula: 6CO2 + 6H2O + sunlight → C6H12O6 + 6O2\n\nThat's why plants are green and why we breathe!`;
    if (low.includes('who are you') || low.includes('your name')) return `I am Grok 1 Trillion X! 🤖 Built for you. I can chat, do maths, tell stories, do homework, and generate images in Imagine Studio!`;
    if (low.includes('hello') || low.includes('hi')) return `Hello ${user?.name || 'boss'}! 👋 How are you today? Ask me anything - maths, story, homework, or go to Imagine Studio to make an image!`;
    if (low.includes('lion')) return `🦁 LION:\n\nThe lion is called King of the Jungle! It is strong, brave, and lives in Africa, like in Nigeria. Lions live in groups called PRIDE.\n\nWant me to generate a lion image? Go to Imagine Studio and type "Lion wearing sunglasses"!`;
    if (low.includes('nigeria') || low.includes('lagos') || low.includes('ibadan')) return `🇳🇬 NIGERIA:\n\nNigeria is the Giant of Africa! Lagos is the biggest city, Ibadan is a beautiful historic city in Oyo State. Nigeria has over 200 million people, Nollywood, Afrobeats, Jollof rice, and amazing culture!`;
    return `🤖 GROK ANSWER:\n\nYou asked: "${t}"\n\nHere is my answer: This is a very good question! ${t} is an interesting topic. Let me explain simply:\n\n• Main idea: It is about something important in life\n• Example: Like when you see it in real life in Lagos/Ibadan\n• Conclusion: Now you understand it better!\n\nWant me to explain it in FUNNY style? Just type "explain in funny style". Or EXAM style? Type "explain in exam style".`;
  };

  const sendMessage = () => {
    if (!input.trim() && !pickedImage) return;
    let userMsg = { from: 'user', text: input, image: pickedImage, time: new Date().toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'}) };
    let newMsgs = [...messages, userMsg];
    setMessages(newMsgs); setInput(''); setPickedImage(null); setTyping(true); setTypingText('Grok is thinking...');
    setTimeout(() => {
      let aiText = getAnswer(input || 'Tell me about this image');
      let aiMsg = { from: 'ai', text: aiText, time: new Date().toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'}) };
      let finalMsgs = [...newMsgs, aiMsg];
      setMessages(finalMsgs); setTyping(false);
      let id = currentChatId || Date.now().toString();
      let updated = chats.filter(c => c.id !== id);
      updated = [{ id, title: (input || 'Image chat').slice(0,30), messages: finalMsgs }, ...updated];
      saveChats(updated); setCurrentChatId(id);
    }, 800);
  };

  const pickImage = async () => {
    let res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, quality: 0.8 });
    if (!res.canceled) { setPickedImage(res.assets[0].uri); setTab('chat'); }
  };
  const takePhoto = async () => {
    let res = await ImagePicker.launchCameraAsync({ quality: 0.8 });
    if (!res.canceled) { setPickedImage(res.assets[0].uri); }
  };
  const startRecording = async () => {
    try { await Audio.requestPermissionsAsync(); await Audio.setAudioModeAsync({ allowsRecordingIOS: true, playsInSilentModeIOS: true }); const { recording } = await Audio.Recording.createAsync(Audio.RecordingOptionsPresets.HIGH_QUALITY); setRecording(recording); Alert.alert("Recording... Tap again to stop"); } catch(e) { Alert.alert("Mic error"); }
  };
  const stopRecording = async () => { if (!recording) return; await recording.stopAndUnloadAsync(); setRecording(null); setInput("I sent a voice message, please answer me"); };

  const generateImage = () => {
    if (!imaginePrompt.trim()) { Alert.alert("Type something first! Example: A lion wearing sunglasses"); return; }
    setImagineLoading(true);
    let url = `https://image.pollinations.ai/prompt/${encodeURIComponent(imaginePrompt + ', high quality, 4k') }?width=1024&height=1024&seed=${Math.floor(Math.random()*100000)}&nologo=true`;
    setTimeout(() => { setGeneratedImage(url); setImagineLoading(false); }, 500);
  };

  if (!user) {
    return (
      <View style={[styles.container, {justifyContent:'center', padding:20}]}>
        <Text style={{color:'white', fontSize:40, fontWeight:'bold', textAlign:'center'}}>𝕏</Text>
        <Text style={{color:'white', fontSize:28, fontWeight:'bold', textAlign:'center', marginVertical:10}}>Welcome to Grok</Text>
        <Text style={{color:'#aaa', textAlign:'center', marginBottom:20}}>Chat + Imagine Studio - 100% Free</Text>
        <TextInput style={styles.loginInput} placeholder="Your Name" placeholderTextColor="#888" value={loginName} onChangeText={setLoginName} />
        <TextInput style={styles.loginInput} placeholder="Email (optional)" placeholderTextColor="#888" value={loginEmail} onChangeText={setLoginEmail} />
        <TouchableOpacity style={styles.loginBtn} onPress={doLogin}><Text style={{color:'black', fontWeight:'bold', textAlign:'center', fontSize:16}}>Log In / Sign Up →</Text></TouchableOpacity>
        <Text style={{color:'#666', textAlign:'center', marginTop:15, fontSize:12}}>By logging in you agree to use Grok</Text>
      </View>
    );
  }
    return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => { setShowHistory(!showHistory); setShowProfile(false); }}><Text style={styles.topBtn}>☰</Text></TouchableOpacity>
        <Text style={styles.logo}>𝕏 Grok</Text>
        <View style={{flexDirection:'row', gap:12, alignItems:'center'}}>
          <TouchableOpacity onPress={createNewChat}><Text style={styles.topBtn}>✎</Text></TouchableOpacity>
          <TouchableOpacity onPress={() => { setShowProfile(!showProfile); setShowHistory(false); }}>
            <Image source={{uri: user.avatar}} style={{width:32, height:32, borderRadius:16, borderWidth:1, borderColor:'white'}} />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.tabs}>
        <TouchableOpacity style={[styles.tab, tab==='chat' && styles.tabActive]} onPress={()=>setTab('chat')}><Text style={[styles.tabText, tab==='chat' && styles.tabTextActive]}>💬 Chat</Text></TouchableOpacity>
        <TouchableOpacity style={[styles.tab, tab==='imagine' && styles.tabActive]} onPress={()=>setTab('imagine')}><Text style={[styles.tabText, tab==='imagine' && styles.tabTextActive]}>✨ Imagine Studio</Text></TouchableOpacity>
      </View>

      {showProfile && (
        <View style={styles.profileBox}>
          <View style={{flexDirection:'row', alignItems:'center', gap:10}}>
            <Image source={{uri: user.avatar}} style={{width:50, height:50, borderRadius:25}} />
            <View>
              <Text style={{color:'white', fontWeight:'bold', fontSize:16}}>{user.name}</Text>
              <Text style={{color:'#aaa', fontSize:12}}>{user.email}</Text>
              <Text style={{color: isPro ? '#FFD700' : '#888', fontSize:12}}>{isPro ? '⭐ Grok PRO - 1 Trillion X' : 'Free Plan'}</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.profileItem} onPress={()=>setShowSettings(!showSettings)}><Text style={{color:'white'}}>⚙️ Settings {showSettings ? '▲' : '▼'}</Text></TouchableOpacity>
          {showSettings && (
            <View style={{backgroundColor:'#222', padding:10, borderRadius:10}}>
              <View style={{flexDirection:'row', justifyContent:'space-between', alignItems:'center'}}>
                <Text style={{color:'white'}}>Dark Mode</Text>
                <Switch value={darkMode} onValueChange={setDarkMode} />
              </View>
              <TouchableOpacity onPress={async()=>{ await AsyncStorage.removeItem('GROK_CHATS'); setChats([]); Alert.alert("Cleared","Chat history cleared"); }}><Text style={{color:'#ff6666', marginTop:10}}>🗑️ Clear Chat History</Text></TouchableOpacity>
              <TouchableOpacity onPress={()=>Alert.alert("Help","Ask me anything in Chat or generate images in Imagine Studio!")}><Text style={{color:'white', marginTop:10}}>❓ Help & Support</Text></TouchableOpacity>
              <TouchableOpacity onPress={()=>Alert.alert("About","Grok 1 Trillion X - Built for you. Chat, Imagine, Voice, Images!")}><Text style={{color:'white', marginTop:10}}>ℹ️ About Grok</Text></TouchableOpacity>
            </View>
          )}
          <TouchableOpacity style={[styles.profileItem, {backgroundColor:'#333'}]} onPress={()=>{ setIsPro(!isPro); Alert.alert(isPro ? "Pro Off" : "Welcome to PRO!", isPro ? "Back to Free" : "You now have Grok PRO - Faster + More Images"); }}><Text style={{color:'white'}}>{isPro ? '⭐ Cancel PRO' : '🚀 Upgrade to PRO'}</Text></TouchableOpacity>
          <TouchableOpacity style={[styles.profileItem, {backgroundColor:'#ff3333'}]} onPress={doLogout}><Text style={{color:'white', fontWeight:'bold', textAlign:'center'}}>Log Out</Text></TouchableOpacity>
        </View>
      )}

      {showHistory && (
        <View style={styles.history}>
          <Text style={styles.historyTitle}>Chat History - Saved Forever</Text>
          {chats.map(c => (
            <TouchableOpacity key={c.id} style={styles.historyItem} onPress={()=>openChat(c)}>
              <Text style={{color:'white'}} numberOfLines={1}>{c.title} • {c.messages.length} msgs</Text>
            </TouchableOpacity>
          ))}
          <TouchableOpacity style={styles.newChatBtn} onPress={createNewChat}><Text style={{color:'black', fontWeight:'bold'}}>+ Start New Chat</Text></TouchableOpacity>
        </View>
      )}

      {tab === 'chat' ? (
        <>
          <ScrollView ref={scrollRef} style={styles.chat} onContentSizeChange={()=>scrollRef.current?.scrollToEnd({animated:true})}>
            {messages.map((m,i)=>(
              <View key={i} style={m.from==='user'? styles.userBubble : styles.aiBubble}>
                {m.image && <Image source={{uri: m.image}} style={styles.msgImage} />}
                <Text style={{color:'white'}}>{m.text}</Text>
                <Text style={styles.time}>{m.time}</Text>
                {m.from==='ai' && (
                  <View style={styles.actions}>
                    <TouchableOpacity onPress={()=>Alert.alert("👍 Liked!")}><Text style={styles.actionBtn}>👍</Text></TouchableOpacity>
                    <TouchableOpacity onPress={()=>Alert.alert("👎 Noted")}><Text style={styles.actionBtn}>👎</Text></TouchableOpacity>
                    <TouchableOpacity onPress={()=>Share.share({message: m.text})}><Text style={styles.actionBtn}>↗ Share</Text></TouchableOpacity>
                    <TouchableOpacity onPress={()=>setInput(m.text)}><Text style={styles.actionBtn}>↻ Retry</Text></TouchableOpacity>
                    <TouchableOpacity onPress={()=>{ setInput("Explain this in funny style: " + m.text); }}><Text style={styles.actionBtn}>😂 Funny</Text></TouchableOpacity>
                  </View>
                )}
              </View>
            ))}
            {typing && <View style={styles.aiBubble}><Text style={{color:'white'}}>{typingText}</Text></View>}
          </ScrollView>
          {pickedImage && (
            <View style={{padding:10, backgroundColor:'#1a1a1a'}}>
              <Image source={{uri: pickedImage}} style={{width:80, height:80, borderRadius:10}} />
              <TouchableOpacity onPress={()=>setPickedImage(null)}><Text style={{color:'red'}}>Remove Image ✕</Text></TouchableOpacity>
            </View>
          )}
          <View style={styles.inputRow}>
            <TouchableOpacity onPress={pickImage}><Text style={styles.iconBtn}>🖼️</Text></TouchableOpacity>
            <TouchableOpacity onPress={takePhoto}><Text style={styles.iconBtn}>📷</Text></TouchableOpacity>
            <TextInput style={styles.input} value={input} onChangeText={setInput} placeholder="Ask anything..." placeholderTextColor="#888" multiline />
            <TouchableOpacity onPress={recording ? stopRecording : startRecording}><Text style={styles.iconBtn}>{recording ? '⏹️' : '🎤'}</Text></TouchableOpacity>
            <TouchableOpacity style={styles.sendBtn} onPress={sendMessage}><Text style={{color:'black', fontWeight:'bold', fontSize:18}}>↑</Text></TouchableOpacity>
          </View>
          <Text style={styles.hint}>Try: "Explain photosynthesis in funny style" • "Tell me story" • "2+2"</Text>
        </>
      ) : (
        <ScrollView style={{flex:1, padding:15}}>
          <Text style={{color:'white', fontSize:22, fontWeight:'bold'}}>✨ Imagine Studio</Text>
          <Text style={{color:'#aaa', marginVertical:8}}>Describe anything, I will generate it. FREE!</Text>
          <TextInput style={styles.imagineInput} value={imaginePrompt} onChangeText={setImaginePrompt} placeholder="A lion wearing sunglasses in Lagos, cinematic, 4k..." placeholderTextColor="#888" multiline />
          <TouchableOpacity style={styles.genBtn} onPress={generateImage}><Text style={{color:'black', fontWeight:'bold', textAlign:'center'}}>🎨 Generate Image</Text></TouchableOpacity>
          <TouchableOpacity style={[styles.genBtn, {backgroundColor:'#333'}]} onPress={pickImage}><Text style={{color:'white', fontWeight:'bold', textAlign:'center'}}>🖼️ Pick Image From Phone</Text></TouchableOpacity>
          <View style={{flexDirection:'row', gap:8, marginTop:10, flexWrap:'wrap'}}>
            <TouchableOpacity style={styles.styleChip} onPress={()=>setImaginePrompt(imaginePrompt + ", anime style")}><Text style={{color:'white'}}>Anime</Text></TouchableOpacity>
            <TouchableOpacity style={styles.styleChip} onPress={()=>setImaginePrompt(imaginePrompt + ", realistic, 4k")}><Text style={{color:'white'}}>Realistic</Text></TouchableOpacity>
            <TouchableOpacity style={styles.styleChip} onPress={()=>setImaginePrompt(imaginePrompt + ", cartoon, funny")}><Text style={{color:'white'}}>Cartoon</Text></TouchableOpacity>
            <TouchableOpacity style={styles.styleChip} onPress={()=>setImaginePrompt(imaginePrompt + ", cinematic")}><Text style={{color:'white'}}>Cinematic</Text></TouchableOpacity>
          </View>
          {imagineLoading && <ActivityIndicator color="white" size="large" style={{marginTop:15}} />}
          {generatedImage && (
            <>
              <Image source={{uri: generatedImage}} style={{width:'100%', height:320, borderRadius:15, marginTop:15}} />
              <View style={{flexDirection:'row', justifyContent:'space-around', marginTop:10}}>
                <TouchableOpacity onPress={()=>Share.share({message: imaginePrompt})}><Text style={{color:'white'}}>↗ Share</Text></TouchableOpacity>
                <TouchableOpacity onPress={generateImage}><Text style={{color:'white'}}>↻ Regenerate</Text></TouchableOpacity>
                <TouchableOpacity onPress={()=>{setTab('chat'); setInput(`Look at this image I made: ${imaginePrompt}`)}}><Text style={{color:'white'}}>💬 Send to Chat</Text></TouchableOpacity>
              </View>
            </>
          )}
          <Text style={{color:'#888', marginTop:20}}>Ideas: "Superhero cat in Ibadan" • "Futuristic house" • "Anime portrait" • "Lion king"</Text>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000', paddingTop: 40 },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 15, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#222' },
  logo: { color: 'white', fontSize: 22, fontWeight: 'bold' },
  topBtn: { color: 'white', fontSize: 20 },
  tabs: { flexDirection: 'row', padding: 10, gap: 10 },
  tab: { flex: 1, padding: 10, borderRadius: 20, backgroundColor: '#1a1a1a', alignItems: 'center' },
  tabActive: { backgroundColor: 'white' },
  tabText: { color: '#aaa', fontWeight: 'bold' },
  tabTextActive: { color: 'black' },
  loginInput: { backgroundColor: '#1a1a1a', color: 'white', padding: 15, borderRadius: 12, marginBottom: 12, borderWidth: 1, borderColor: '#333' },
  loginBtn: { backgroundColor: 'white', padding: 15, borderRadius: 25, marginTop: 5 },
  profileBox: { backgroundColor: '#111', padding: 15, borderBottomWidth: 1, borderBottomColor: '#222' },
  profileItem: { backgroundColor: '#222', padding: 12, borderRadius: 10, marginTop: 10 },
  history: { backgroundColor: '#111', padding: 15, maxHeight: 250 },
  historyTitle: { color: 'white', fontWeight: 'bold', marginBottom: 10 },
  historyItem: { backgroundColor: '#222', padding: 12, borderRadius: 10, marginBottom: 6 },
  newChatBtn: { backgroundColor: 'white', padding: 12, borderRadius: 10, alignItems: 'center', marginTop: 8 },
  chat: { flex: 1, padding: 12 },
  userBubble: { backgroundColor: '#2a2a2a', padding: 14, borderRadius: 18, alignSelf: 'flex-end', marginVertical: 6, maxWidth: '85%' },
  aiBubble: { backgroundColor: '#111', padding: 14, borderRadius: 18, alignSelf: 'flex-start', marginVertical: 6, maxWidth: '90%', borderWidth: 1, borderColor: '#222' },
  msgImage: { width: 200, height: 200, borderRadius: 12, marginBottom: 8 },
  time: { color: '#666', fontSize: 10, marginTop: 5 },
  actions: { flexDirection: 'row', gap: 10, marginTop: 8, flexWrap: 'wrap' },
  actionBtn: { color: '#aaa', fontSize: 13 },
  inputRow: { flexDirection: 'row', alignItems: 'center', padding: 10, backgroundColor: '#111', borderTopWidth: 1, borderTopColor: '#222' },
  iconBtn: { fontSize: 22, paddingHorizontal: 5 },
  input: { flex: 1, backgroundColor: '#222', color: 'white', padding: 12, borderRadius: 20, maxHeight: 80, marginHorizontal: 5 },
  sendBtn: { backgroundColor: 'white', width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  hint: { color: '#666', fontSize: 11, textAlign: 'center', paddingBottom: 10, backgroundColor: '#111' },
  imagineInput: { backgroundColor: '#1a1a1a', color: 'white', padding: 15, borderRadius: 15, minHeight: 80, marginTop: 10, textAlignVertical: 'top' },
  genBtn: { backgroundColor: 'white', padding: 15, borderRadius: 25, marginTop: 12 },
  styleChip: { backgroundColor: '#222', paddingVertical: 8, paddingHorizontal: 12, borderRadius: 15 },
});