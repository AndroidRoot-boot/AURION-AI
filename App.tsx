import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator, FlatList, KeyboardAvoidingView, Platform, Pressable,
  ScrollView, StatusBar, StyleSheet, Text, TextInput, View,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

type Message = { id: string; role: "user" | "assistant"; text: string; time: number };
type Chat = { id: string; title: string; messages: Message[]; updatedAt: number };
type Tab = "chat" | "history" | "tools" | "settings";

const STORAGE_KEY = "aurion-ai-v1.0.1";
const isRussian = Intl.DateTimeFormat().resolvedOptions().locale.toLowerCase().startsWith("ru");
const t = isRussian ? {
  subtitle:"ТВОЙ ИИ-ПОМОЩНИК", chat:"Чат", history:"История", tools:"Инструменты", settings:"Настройки",
  greeting:"Привет! Я AURION AI.", intro:"Версия 1.0.1 работает автономно. Сейчас ответы демонстрационные — подключение API планируется в версии 1.0.2.",
  placeholder:"Напиши сообщение…", newChat:"Новый чат", empty:"Пока нет сохранённых чатов", demo:"ДЕМО · БЕЗ API",
  offline:"Автономный режим", theme:"Тема оформления", dark:"Тёмная", light:"Светлая", language:"Язык интерфейса",
  auto:"Автоматически", version:"Версия приложения", toolsTitle:"Инструменты AURION",
  display:"AURION Display Auto, Code", displayDesc:"Внутренний инструмент для отображения и работы с кодом. В разработке.",
  github:"AURION AI Code, GitHub", githubDesc:"Подключение GitHub для работы с репозиториями. В разработке.",
  soon:"СКОРО", about:"О приложении", aboutDesc:"AURION AI — персональный ИИ-помощник. Версия 1.0.1 не отправляет сообщения в интернет.",
  clear:"Очистить историю", you:"Вы", assistant:"AURION AI", historyTitle:"Твои чаты",
  toolsNote:"Эти инструменты пока являются будущими возможностями и ещё не подключены.",
  demoReply:"Это демонстрационный ответ AURION AI 1.0.1. В этой версии нет подключения к API, поэтому я показываю пример работы интерфейса. Подключение ИИ-сервиса планируется в версии 1.0.2.",
  codeReply:"Я могу помочь разобраться с кодом. В версии 1.0.1 это демонстрационный режим без выполнения программ и без API.",
  helloReply:"Привет! Рад помочь. Сейчас включён автономный демонстрационный режим AURION AI 1.0.1."
} : {
  subtitle:"YOUR AI ASSISTANT", chat:"Chat", history:"History", tools:"Tools", settings:"Settings",
  greeting:"Hello! I'm AURION AI.", intro:"Version 1.0.1 works offline. Replies are demos for now — API connectivity is planned for version 1.0.2.",
  placeholder:"Write a message…", newChat:"New chat", empty:"No saved chats yet", demo:"DEMO · NO API",
  offline:"Offline mode", theme:"Appearance", dark:"Dark", light:"Light", language:"Interface language",
  auto:"Automatic", version:"App version", toolsTitle:"AURION tools",
  display:"AURION Display Auto, Code", displayDesc:"Internal tool for displaying and working with code. In development.",
  github:"AURION AI Code, GitHub", githubDesc:"GitHub connection for repository workflows. In development.",
  soon:"SOON", about:"About", aboutDesc:"AURION AI is a personal AI assistant. Version 1.0.1 does not send messages over the internet.",
  clear:"Clear history", you:"You", assistant:"AURION AI", historyTitle:"Your chats",
  toolsNote:"These tools are planned features and are not connected yet.",
  demoReply:"This is a demo reply from AURION AI 1.0.1. This version has no API connection, so I can only demonstrate the interface. An AI service connection is planned for version 1.0.2.",
  codeReply:"I can help explain code. In version 1.0.1 this is demo mode with no code execution and no API.",
  helloReply:"Hello! Happy to help. AURION AI 1.0.1 is currently in offline demo mode."
};

const makeId = () => Math.random().toString(36).slice(2, 10);
function makeChat(): Chat {
  const now = Date.now();
  return { id:makeId(), title:isRussian ? "Новый чат" : "New chat",
    messages:[{ id:makeId(), role:"assistant", text:t.greeting + "\n\n" + t.intro, time:now }], updatedAt:now };
}
function getDemoReply(input: string) {
  const value = input.toLowerCase();
  if (/привет|здравств|hello|hi\b/.test(value)) return t.helloReply;
  if (/код|code|программ|python|javascript/.test(value)) return t.codeReply;
  return t.demoReply;
}

export default function App() {
  const [dark, setDark] = useState(true);
  const [tab, setTab] = useState<Tab>("chat");
  const [chats, setChats] = useState<Chat[]>([]);
  const [activeId, setActiveId] = useState("");
  const [draft, setDraft] = useState("");
  const [loaded, setLoaded] = useState(false);

  const palette = useMemo(() => ({
    bg:dark ? "#090711" : "#F5F3FA", panel:dark ? "#15111F" : "#FFFFFF",
    panel2:dark ? "#201A2D" : "#EEEAF6", text:dark ? "#F7F3FF" : "#20172D",
    muted:dark ? "#A69BB8" : "#756B84", border:dark ? "#30263F" : "#DED7E9",
    accent:"#A66BFF", accent2:"#D4B5FF", userBubble:dark ? "#39235B" : "#E8D9FF"
  }), [dark]);

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) {
          const saved = JSON.parse(raw) as { chats?:Chat[]; activeId?:string; dark?:boolean };
          if (Array.isArray(saved.chats) && saved.chats.length) {
            setChats(saved.chats); setActiveId(saved.activeId || saved.chats[0].id);
          } else {
            const first = makeChat(); setChats([first]); setActiveId(first.id);
          }
          if (typeof saved.dark === "boolean") setDark(saved.dark);
        } else {
          const first = makeChat(); setChats([first]); setActiveId(first.id);
        }
      } catch {
        const first = makeChat(); setChats([first]); setActiveId(first.id);
      } finally { setLoaded(true); }
    })();
  }, []);

  useEffect(() => {
    if (loaded) AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({ chats, activeId, dark })).catch(() => {});
  }, [chats, activeId, dark, loaded]);

  const activeChat = chats.find(c => c.id === activeId) || chats[0];
  const styles = createStyles(palette);

  const createChat = () => {
    const next = makeChat();
    setChats(old => [next, ...old]); setActiveId(next.id); setDraft(""); setTab("chat");
  };

  const send = () => {
    const text = draft.trim();
    if (!text || !activeChat) return;
    const now = Date.now();
    const userMessage:Message = { id:makeId(), role:"user", text, time:now };
    const aiMessage:Message = { id:makeId(), role:"assistant", text:getDemoReply(text), time:now + 1 };
    setChats(old => old.map(c => c.id === activeChat.id
      ? { ...c, title:c.messages.length <= 1 ? text.slice(0, 30) : c.title, messages:[...c.messages, userMessage, aiMessage], updatedAt:now }
      : c));
    setDraft("");
  };

  const clearHistory = async () => {
    const next = makeChat();
    setChats([next]); setActiveId(next.id);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({ chats:[next], activeId:next.id, dark }));
  };

  if (!loaded) return <View style={[styles.loading,{backgroundColor:palette.bg}]}><ActivityIndicator color={palette.accent} size="large" /></View>;

  return (
    <View style={[styles.root,{backgroundColor:palette.bg}]}>
      <StatusBar barStyle={dark ? "light-content" : "dark-content"} />
      <View style={styles.header}>
        <View style={styles.logo}><Text style={styles.logoText}>A</Text></View>
        <View style={{flex:1}}>
          <Text style={[styles.brand,{color:palette.text}]}>AURION <Text style={{color:palette.accent}}>AI</Text></Text>
          <Text style={[styles.subtitle,{color:palette.muted}]}>{t.subtitle}</Text>
        </View>
        <View style={styles.demoBadge}><View style={styles.dot}/><Text style={styles.demoText}>{t.demo}</Text></View>
      </View>

      <View style={styles.content}>
        {tab === "chat" && (
          <KeyboardAvoidingView style={{flex:1}} behavior={Platform.OS === "ios" ? "padding" : undefined}>
            <View style={styles.chatTop}>
              <View><Text style={[styles.screenTitle,{color:palette.text}]}>{t.chat}</Text><Text style={[styles.smallMuted,{color:palette.muted}]}>{t.offline}</Text></View>
              <Pressable onPress={createChat} style={styles.newButton} accessibilityRole="button"><Text style={styles.newButtonText}>＋ {t.newChat}</Text></Pressable>
            </View>
            <FlatList
              style={{flex:1}} contentContainerStyle={{paddingVertical:12,gap:12}}
              data={activeChat?.messages || []} keyExtractor={item => item.id}
              renderItem={({item}) => (
                <View style={[styles.messageRow,item.role === "user" && {justifyContent:"flex-end"}]}>
                  {item.role === "assistant" && <View style={styles.avatar}><Text style={styles.avatarText}>A</Text></View>}
                  <View style={[styles.bubble,item.role === "user"
                    ? {backgroundColor:palette.userBubble,borderBottomRightRadius:5}
                    : {backgroundColor:palette.panel,borderColor:palette.border,borderWidth:1,borderBottomLeftRadius:5}]}>
                    <Text style={[styles.messageText,{color:palette.text}]}>{item.text}</Text>
                    <Text style={[styles.messageTime,{color:palette.muted}]}>{new Date(item.time).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})}</Text>
                  </View>
                </View>
              )}
            />
            <View style={[styles.composer,{backgroundColor:palette.panel,borderColor:palette.border}]}>
              <TextInput value={draft} onChangeText={setDraft} placeholder={t.placeholder}
                placeholderTextColor={palette.muted} style={[styles.input,{color:palette.text}]}
                multiline maxLength={2000} accessibilityLabel={t.placeholder} />
              <Pressable onPress={send} style={[styles.sendButton,!draft.trim() && {opacity:0.45}]}
                accessibilityRole="button" accessibilityLabel={isRussian ? "Отправить" : "Send"}>
                <Text style={styles.sendArrow}>↑</Text>
              </Pressable>
            </View>
          </KeyboardAvoidingView>
        )}

        {tab === "history" && (
          <View style={{flex:1}}>
            <View style={styles.sectionHeading}><Text style={[styles.screenTitle,{color:palette.text}]}>{t.historyTitle}</Text><Pressable onPress={createChat}><Text style={styles.linkText}>＋ {t.newChat}</Text></Pressable></View>
            {chats.length === 0 ? <Text style={[styles.emptyText,{color:palette.muted}]}>{t.empty}</Text> : (
              <FlatList data={chats} keyExtractor={item => item.id} contentContainerStyle={{gap:10,paddingBottom:24}}
                renderItem={({item}) => (
                  <Pressable onPress={() => {setActiveId(item.id);setTab("chat");}} style={[styles.chatCard,{backgroundColor:palette.panel,borderColor:palette.border}]}>
                    <View style={styles.historyIcon}><Text style={{color:palette.accent,fontSize:18}}>✦</Text></View>
                    <View style={{flex:1}}><Text numberOfLines={1} style={[styles.cardTitle,{color:palette.text}]}>{item.title}</Text><Text numberOfLines={1} style={[styles.cardDesc,{color:palette.muted}]}>{item.messages[item.messages.length-1]?.text || ""}</Text></View>
                    <Text style={[styles.cardDesc,{color:palette.muted}]}>{item.messages.length}</Text>
                  </Pressable>
                )}/>
            )}
          </View>
        )}

        {tab === "tools" && (
          <ScrollView contentContainerStyle={{gap:14,paddingBottom:24}}>
            <Text style={[styles.screenTitle,{color:palette.text}]}>{t.toolsTitle}</Text>
            <ToolCard title={t.display} description={t.displayDesc} soon={t.soon} palette={palette}/>
            <ToolCard title={t.github} description={t.githubDesc} soon={t.soon} palette={palette}/>
            <Text style={[styles.note,{color:palette.muted}]}>{t.toolsNote}</Text>
          </ScrollView>
        )}

        {tab === "settings" && (
          <ScrollView contentContainerStyle={{gap:16,paddingBottom:24}}>
            <Text style={[styles.screenTitle,{color:palette.text}]}>{t.settings}</Text>
            <View style={[styles.settingCard,{backgroundColor:palette.panel,borderColor:palette.border}]}>
              <Text style={[styles.settingTitle,{color:palette.text}]}>{t.theme}</Text>
              <View style={styles.toggleRow}>
                <Pressable onPress={() => setDark(true)} style={[styles.toggle,dark && styles.toggleActive]}><Text style={{color:dark ? "#FFFFFF" : palette.muted,fontSize:12,fontWeight:"800"}}>{t.dark}</Text></Pressable>
                <Pressable onPress={() => setDark(false)} style={[styles.toggle,!dark && styles.toggleActive]}><Text style={{color:!dark ? "#FFFFFF" : palette.muted,fontSize:12,fontWeight:"800"}}>{t.light}</Text></Pressable>
              </View>
            </View>
            <View style={[styles.settingCard,{backgroundColor:palette.panel,borderColor:palette.border}]}><Text style={[styles.settingTitle,{color:palette.text}]}>{t.language}</Text><Text style={[styles.settingValue,{color:palette.muted}]}>{t.auto} · {isRussian ? "Русский" : "English"}</Text></View>
            <View style={[styles.settingCard,{backgroundColor:palette.panel,borderColor:palette.border}]}><Text style={[styles.settingTitle,{color:palette.text}]}>{t.version}</Text><Text style={[styles.settingValue,{color:palette.muted}]}>AURION AI 1.0.1</Text></View>
            <View style={[styles.settingCard,{backgroundColor:palette.panel,borderColor:palette.border}]}><Text style={[styles.settingTitle,{color:palette.text}]}>{t.about}</Text><Text style={[styles.settingValue,{color:palette.muted}]}>{t.aboutDesc}</Text></View>
            <Pressable onPress={clearHistory} style={[styles.clearButton,{borderColor:palette.border}]}><Text style={{color:palette.accent2,fontWeight:"700"}}>{t.clear}</Text></Pressable>
          </ScrollView>
        )}
      </View>

      <View style={[styles.tabBar,{backgroundColor:palette.panel,borderColor:palette.border}]}>
        <TabButton label={t.chat} icon="◈" active={tab==="chat"} onPress={()=>setTab("chat")} palette={palette}/>
        <TabButton label={t.history} icon="◷" active={tab==="history"} onPress={()=>setTab("history")} palette={palette}/>
        <TabButton label={t.tools} icon="✧" active={tab==="tools"} onPress={()=>setTab("tools")} palette={palette}/>
        <TabButton label={t.settings} icon="⚙" active={tab==="settings"} onPress={()=>setTab("settings")} palette={palette}/>
      </View>
      <Text style={[styles.footer,{color:palette.muted}]}>AURION AI · 1.0.1</Text>
    </View>
  );
}

function TabButton({label,icon,active,onPress,palette}:{label:string;icon:string;active:boolean;onPress:()=>void;palette:any}) {
  return <Pressable onPress={onPress} style={tabStyles.item} accessibilityRole="button"><Text style={{color:active?palette.accent:palette.muted,fontSize:19}}>{icon}</Text><Text style={{color:active?palette.accent:palette.muted,fontSize:10,fontWeight:active?"800":"600"}}>{label}</Text></Pressable>;
}
function ToolCard({title,description,soon,palette}:{title:string;description:string;soon:string;palette:any}) {
  return <View style={[toolStyles.card,{backgroundColor:palette.panel,borderColor:palette.border}]}><View style={{flex:1,gap:7}}><Text style={{color:palette.text,fontSize:15,fontWeight:"800"}}>{title}</Text><Text style={{color:palette.muted,fontSize:12,lineHeight:18}}>{description}</Text></View><View style={toolStyles.badge}><Text style={toolStyles.badgeText}>{soon}</Text></View></View>;
}
const tabStyles = StyleSheet.create({item:{flex:1,alignItems:"center",justifyContent:"center",gap:3,minHeight:52}});
const toolStyles = StyleSheet.create({
  card:{borderWidth:1,borderRadius:18,padding:16,flexDirection:"row",alignItems:"center",gap:12},
  badge:{borderRadius:20,backgroundColor:"#35234D",paddingHorizontal:10,paddingVertical:6},
  badgeText:{color:"#D4B5FF",fontSize:9,fontWeight:"900",letterSpacing:0.7}
});
function createStyles(p:any) {
  return StyleSheet.create({
    root:{flex:1,paddingTop:Platform.OS==="android"?8:44}, loading:{flex:1,alignItems:"center",justifyContent:"center"},
    header:{flexDirection:"row",alignItems:"center",paddingHorizontal:18,paddingVertical:12,gap:11},
    logo:{width:43,height:43,borderRadius:15,backgroundColor:"#241535",borderWidth:1,borderColor:"#7545A7",alignItems:"center",justifyContent:"center"},
    logoText:{color:"#D9B9FF",fontSize:26,fontWeight:"900"}, brand:{fontSize:19,fontWeight:"900",letterSpacing:1.4},
    subtitle:{fontSize:8,fontWeight:"800",letterSpacing:2,marginTop:2},
    demoBadge:{backgroundColor:"#241735",borderRadius:20,paddingHorizontal:9,paddingVertical:7,flexDirection:"row",alignItems:"center",gap:5},
    dot:{width:6,height:6,borderRadius:3,backgroundColor:"#C38AFF"},demoText:{color:"#D8B9FF",fontSize:8,fontWeight:"900",letterSpacing:0.5},
    content:{flex:1,paddingHorizontal:16,paddingTop:8},chatTop:{flexDirection:"row",justifyContent:"space-between",alignItems:"center",paddingBottom:8},
    screenTitle:{fontSize:23,fontWeight:"900",letterSpacing:0.2},smallMuted:{fontSize:11,marginTop:3},
    newButton:{backgroundColor:"#6E3BB0",borderRadius:12,paddingHorizontal:12,paddingVertical:10},newButtonText:{color:"#FFFFFF",fontSize:11,fontWeight:"800"},
    messageRow:{flexDirection:"row",alignItems:"flex-end",gap:7},avatar:{width:27,height:27,borderRadius:10,backgroundColor:"#35204D",alignItems:"center",justifyContent:"center"},
    avatarText:{color:"#D9B9FF",fontWeight:"900"},bubble:{maxWidth:"84%",borderRadius:17,paddingHorizontal:13,paddingTop:11,paddingBottom:7},
    messageText:{fontSize:14,lineHeight:21},messageTime:{fontSize:9,textAlign:"right",marginTop:6},
    composer:{flexDirection:"row",alignItems:"center",borderWidth:1,borderRadius:17,paddingLeft:14,paddingRight:7,paddingVertical:6,marginBottom:10},
    input:{flex:1,minHeight:40,maxHeight:100,fontSize:14,paddingTop:9,paddingBottom:7},sendButton:{width:39,height:39,borderRadius:13,backgroundColor:"#8C50D4",alignItems:"center",justifyContent:"center"},
    sendArrow:{color:"#FFFFFF",fontSize:22,fontWeight:"900",marginTop:-2},sectionHeading:{flexDirection:"row",alignItems:"center",justifyContent:"space-between",marginBottom:18},
    linkText:{color:"#A66BFF",fontWeight:"800",fontSize:12},emptyText:{textAlign:"center",marginTop:60,fontSize:13},
    chatCard:{borderWidth:1,borderRadius:16,padding:13,flexDirection:"row",alignItems:"center",gap:11},historyIcon:{width:38,height:38,borderRadius:13,backgroundColor:"#2B1D3E",alignItems:"center",justifyContent:"center"},
    cardTitle:{fontSize:13,fontWeight:"800"},cardDesc:{fontSize:10,marginTop:4},note:{fontSize:12,lineHeight:18,paddingHorizontal:2},
    settingCard:{borderWidth:1,borderRadius:17,padding:15,gap:10},settingTitle:{fontSize:14,fontWeight:"800"},settingValue:{fontSize:12,lineHeight:18},
    toggleRow:{flexDirection:"row",gap:8},toggle:{borderRadius:11,paddingHorizontal:18,paddingVertical:10,backgroundColor:p.panel2,minWidth:92,alignItems:"center"},
    toggleActive:{backgroundColor:"#7540B5"},clearButton:{borderWidth:1,borderRadius:13,alignItems:"center",padding:14},
    tabBar:{flexDirection:"row",borderTopWidth:1,paddingHorizontal:8,paddingTop:5,paddingBottom:3,marginTop:5},
    footer:{textAlign:"center",fontSize:8,letterSpacing:1.2,paddingBottom:Platform.OS==="android"?7:12,paddingTop:2}
  });
}