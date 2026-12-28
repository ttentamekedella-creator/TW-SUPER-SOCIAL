import React,{useState,useEffect} from "react";

import {
View,Text,TextInput,TouchableOpacity,
ScrollView,Share,Alert,StyleSheet,Image,
StatusBar,ActivityIndicator
} from "react-native";

import {
SafeAreaProvider,useSafeAreaInsets
} from "react-native-safe-area-context";

import {useVideoPlayer,VideoView} from "expo-video";

import * as ImagePicker from "expo-image-picker";

import {
onAuthStateChanged,
createUserWithEmailAndPassword,
signInWithEmailAndPassword,
signOut
} from "firebase/auth";

import {
ref,push,set,remove,onValue
} from "firebase/database";

import {
getStorage,
ref as storageRef,
uploadBytes,
getDownloadURL
} from "firebase/storage";

import {auth,database} from "./firebase";

const BLUE="#0756A8";
const LIGHT="#EAF3FF";
const ROOT="social";

const storage=getStorage(auth.app);

const FEATURES=[
["💾","Save","የተቀመጡ ልጥፎች"],
["💬","Comments","አስተያየቶች"],
["📤","Share","ማጋራት"],
["👥","Follow","ተከታዮች"],
["🔎","Explore","ይዘት ፈልግ"],
["🛍️","Digital Shop","ዲጂታል ገበያ"],
["📄","CV Builder","የሥራ ማመልከቻ"],
["⏳","Time Bank","ክህሎት መለዋወጥ"],
["🌍","Community","ማህበረሰብ"],
["🛡️","Safety","ደህንነት"],
["📊","Creator Dashboard","ስታቲስቲክስ"],
["🤖","AI Assistant","የAI ረዳት"],
["📍","TW Nearby","የአካባቢ አገልግሎት"],
["💼","Job Finder","የሥራ ዕድሎች"],
["🔴","TW Live","ቀጥታ ስርጭት"],
["🎙️","Voice Posts","የድምፅ ልጥፎች"],
["📊","Polls","ድምፅ መስጫ"],
["💳","Digital Wallet","የገቢና ወጪ ታሪክ"],
["🏪","Business Page","የንግድ ገጽ"],
["🌐","Smart Translation","ትርጉም"],
["📚","Learning Center","ትምህርት"],
["⭐","Talent Discovery","ተሰጥኦ"],
["🚨","Emergency Help","አስቸኳይ እርዳታ"],
["📴","Offline Reading","ያለ ኢንተርኔት ንባብ"],
["📶","Data Saver","ዳታ መቆጠቢያ"],
["🎓","TW Opportunities","ዕድሎች"],
["🤝","Creator Collaboration","የጋራ ሥራ"],
["🇪🇹","Local Language Hub","ቋንቋዎች"],
["✔️","Verified Profiles","የተረጋገጡ መገለጫዎች"],
["❤️","Community Fundraising","የማህበረሰብ ድጋፍ"]
];

const MENU=[
["Home","🏠"],
["Explore","🔎"],
["Create","＋"],
["Chat","💬"],
["Profile","👤"]
];

const EFFECTS=[
"Original","Cinema","Vintage","Cool",
"Warm","Black & White","Slow","Fast","Zoom"
];

const TYPES=[
"Social","Business","Job","Learning",
"Talent","Polls","Voice","Opportunity"
];

const list=v=>Object.entries(v||{})
.map(([id,item])=>({id,...item}))
.sort((a,b)=>(b.createdAt||0)-(a.createdAt||0));

function Button({title,onPress,secondary}){

return(

<TouchableOpacity
style={[
styles.button,
secondary&&styles.secondary
]}
onPress={onPress}>

<Text style={{
color:secondary?BLUE:"white",
fontWeight:"bold"
}}>

{title}

</Text>

</TouchableOpacity>

);

}

function Input(props){

return(

<TextInput
{...props}
placeholderTextColor="#8996A5"
style={[
styles.input,
props.multiline&&{minHeight:90}
]}
/>

);

}

function VideoPlayer({uri,dataSaver}){

const player=useVideoPlayer(uri,p=>{
p.loop=true;
});

const [playing,setPlaying]=useState(false);

function toggle(){

if(playing)player.pause();
else player.play();

setPlaying(!playing);

}

return(

<View>

<VideoView
style={styles.video}
player={player}
nativeControls
contentFit="contain"
/>

<Button
title={playing?"⏸ Pause":"▶ Play"}
onPress={toggle}
/>

{dataSaver&&(

<Text style={styles.muted}>

Data Saver: ቪዲዮው በራሱ አይጫወትም።

</Text>

)}

</View>

);

}

function PostCard({
post,users,uid,profile,saved,following,
commentText,setCommentText,toggleOwn,
addComment,vote,sharePost,deletePost
}){

const [showComments,setShowComments]=useState(false);

const allUsers=Object.values(users);

const likes=allUsers.filter(
u=>u.likes?.[post.id]
).length;

const comments=allUsers.flatMap(u=>
Object.values(u.comments||{})
.filter(c=>c.postId===post.id)
).sort((a,b)=>(a.createdAt||0)-(b.createdAt||0));

const yes=allUsers.filter(
u=>u.votes?.[post.id]==="Yes"
).length;

const no=allUsers.filter(
u=>u.votes?.[post.id]==="No"
).length;

return(

<View style={styles.card}>

<View style={styles.row}>

<View style={styles.avatar}>

<Text style={styles.avatarText}>S</Text>

</View>

<View style={{flex:1}}>

<Text style={styles.author}>

{post.author}

</Text>

<Text style={styles.muted}>

{post.type} • {post.effect}

</Text>

</View>

{post.authorId!==uid&&(

<Button
secondary
title={following[post.authorId]?"Following":"Follow"}
onPress={()=>toggleOwn(
"following",post.authorId,
following[post.authorId]
)}
/>

)}

</View>

{!!post.content&&(

<Text style={styles.postText}>

{post.content}

</Text>

)}

{!!post.imageUrl&&(

<Image
source={{uri:post.imageUrl}}
style={styles.media}
resizeMode="contain"
/>

)}

{!!post.videoUrl&&(

<VideoPlayer
uri={post.videoUrl}
dataSaver={profile.dataSaver}
/>

)}

{post.type==="Polls"&&(

<View>

<Button
title={`👍 አዎ (${yes})`}
onPress={()=>vote(post.id,"Yes")}
/>

<Button
secondary
title={`👎 አይ (${no})`}
onPress={()=>vote(post.id,"No")}
/>

</View>

)}

<View style={styles.wrap}>

<Button
secondary
title={`${profile.likes?.[post.id]?"❤️":"♡"} ${likes}`}
onPress={()=>toggleOwn(
"likes",post.id,profile.likes?.[post.id]
)}
/>

<Button
secondary
title={`💬 ${comments.length}`}
onPress={()=>setShowComments(!showComments)}
/>

<Button
secondary
title="📤"
onPress={()=>sharePost(post)}
/>

<Button
secondary
title={saved[post.id]?"🔖":"☆"}
onPress={()=>toggleOwn(
"saved",post.id,saved[post.id]
)}
/>

</View>

{showComments&&(

<View>

{comments.map((c,i)=>(

<Text key={i} style={styles.comment}>

{c.author}: {c.text}

</Text>

))}

<Input
placeholder="አስተያየት ጻፍ..."
value={commentText[post.id]||""}
onChangeText={v=>setCommentText(old=>({
...old,[post.id]:v
}))}
/>

<Button
title="ላክ"
onPress={()=>addComment(post.id)}
/>

</View>

)}

{post.authorId===uid&&(

<Button
secondary
title="ልጥፍ ሰርዝ"
onPress={()=>deletePost(post.id)}
/>

)}

</View>

);

}

export default function App(){

return(

<SafeAreaProvider>

<MainApp/>

</SafeAreaProvider>

);

}

function MainApp(){

const insets=useSafeAreaInsets();

const [user,setUser]=useState(null);
const [loading,setLoading]=useState(true);
const [register,setRegister]=useState(false);
const [email,setEmail]=useState("");
const [password,setPassword]=useState("");
const [name,setName]=useState("");

const [tab,setTab]=useState("Home");
const [feature,setFeature]=useState(null);
const [posts,setPosts]=useState([]);
const [users,setUsers]=useState({});
const [messages,setMessages]=useState([]);
const [profile,setProfile]=useState({});
const [content,setContent]=useState("");
const [postType,setPostType]=useState("Social");
const [effect,setEffect]=useState("Original");
const [search,setSearch]=useState("");
const [message,setMessage]=useState("");
const [form,setForm]=useState("");
const [commentText,setCommentText]=useState({});
const [profileName,setProfileName]=useState("");
const [busy,setBusy]=useState(false);

const [imageUrl,setImageUrl]=useState("");
const [videoUrl,setVideoUrl]=useState("");

const [selectedImage,setSelectedImage]=useState(null);
const [selectedVideo,setSelectedVideo]=useState(null);

const [feed,setFeed]=useState("For You");

useEffect(()=>{

return onAuthStateChanged(auth,u=>{

setUser(u);
setLoading(false);

});

},[]);

useEffect(()=>{

if(!user){

setPosts([]);
setUsers({});
setMessages([]);
setProfile({});

return;

}

const stops=[

onValue(
ref(database,`${ROOT}/posts`),
s=>setPosts(list(s.val()))
),

onValue(
ref(database,`${ROOT}/users`),
s=>setUsers(s.val()||{})
),

onValue(
ref(database,`${ROOT}/groupMessages`),
s=>setMessages(list(s.val()).reverse())
),

onValue(
ref(database,`${ROOT}/users/${user.uid}`),
s=>{

const p=s.val()||{};

setProfile(p);

setProfileName(p.name||"Social User");

})

];

return()=>stops.forEach(stop=>stop());

},[user]);

async function action(fn){

if(busy)return;

setBusy(true);

try{

await fn();

}catch(e){

Alert.alert("SUPER SOCIAL",e.message);

}finally{

setBusy(false);

}

}

async function login(){

if(!email.trim()||password.length<6){

Alert.alert(
"SUPER SOCIAL",
"ትክክለኛ ኢሜይልና ቢያንስ 6 ፊደል የይለፍ ቃል አስገባ።"
);

return;

}

if(register&&!name.trim()){

Alert.alert("SUPER SOCIAL","ስምህን አስገባ።");

return;

}

await action(async()=>{

if(register){

const result=await createUserWithEmailAndPassword(
auth,email.trim(),password
);

await set(
ref(database,`${ROOT}/users/${result.user.uid}/name`),
name.trim()
);

}else{

await signInWithEmailAndPassword(
auth,email.trim(),password
);

}

setPassword("");

});

}

const uid=user?.uid;

const author=profile.name||"Social User";

const saved=profile.saved||{};

const following=profile.following||{};

function validUrl(value){

return !value||/^https:\/\//i.test(value);

}

/* ካሜራ በቀጥታ ክፈት */

async function openCamera(){

try{

const permission=
await ImagePicker.requestCameraPermissionsAsync();

if(!permission.granted){

Alert.alert(
"ካሜራ",
"ካሜራ የመጠቀም ፈቃድ ያስፈልጋል።"
);

return;

}

const result=
await ImagePicker.launchCameraAsync({

mediaTypes:["images"],
quality:0.8,
allowsEditing:false

});

if(!result.canceled&&result.assets?.length){

setSelectedImage(result.assets[0]);

setImageUrl("");

}

}catch(e){

Alert.alert("Camera",e.message);

}

}

/* ከGallery ፎቶ ምረጥ */

async function pickPhoto(){

try{

const permission=
await ImagePicker.requestMediaLibraryPermissionsAsync();

if(!permission.granted){

Alert.alert(
"Gallery",
"ፎቶ የመምረጥ ፈቃድ ያስፈልጋል።"
);

return;

}

const result=
await ImagePicker.launchImageLibraryAsync({

mediaTypes:["images"],
quality:0.8,
allowsEditing:false

});

if(!result.canceled&&result.assets?.length){

setSelectedImage(result.assets[0]);

setImageUrl("");

}

}catch(e){

Alert.alert("Photo",e.message);

}

}

/* ከGallery ቪዲዮ ምረጥ */

async function pickVideo(){

try{

const permission=
await ImagePicker.requestMediaLibraryPermissionsAsync();

if(!permission.granted){

Alert.alert(
"Gallery",
"ቪዲዮ የመምረጥ ፈቃድ ያስፈልጋል።"
);

return;

}

const result=
await ImagePicker.launchImageLibraryAsync({

mediaTypes:["videos"],
quality:1,
allowsEditing:false

});

if(!result.canceled&&result.assets?.length){

const asset=result.assets[0];

if(asset.fileSize&&asset.fileSize>100*1024*1024){

Alert.alert(
"SUPER SOCIAL",
"እባክህ ከ100MB በታች ቪዲዮ ምረጥ።"
);

return;

}

setSelectedVideo(asset);

setVideoUrl("");

}

}catch(e){

Alert.alert("Video",e.message);

}

}

/* Firebase Storage Upload */

async function uploadMedia(asset,type,postId){

if(!asset)return "";

const response=await fetch(asset.uri);

const blob=await response.blob();

const extension=type==="image"?"jpg":"mp4";

const mime=asset.mimeType||
(type==="image"?"image/jpeg":"video/mp4");

const fileRef=storageRef(

storage,

`${ROOT}/media/${uid}/${postId}/${type}.${extension}`

);

try{

await uploadBytes(fileRef,blob,{

contentType:mime

});

return await getDownloadURL(fileRef);

}finally{

if(blob.close)blob.close();

}

}

async function createPost(){

if(
!content.trim()&&
!imageUrl.trim()&&
!videoUrl.trim()&&
!selectedImage&&
!selectedVideo
){

Alert.alert(
"SUPER SOCIAL",
"ጽሑፍ፣ ፎቶ ወይም ቪዲዮ አስገባ።"
);

return;

}

if(
!validUrl(imageUrl.trim())||
!validUrl(videoUrl.trim())
){

Alert.alert(
"SUPER SOCIAL",
"ትክክለኛ https:// ሊንክ አስገባ።"
);

return;

}

await action(async()=>{

const p=push(

ref(database,`${ROOT}/posts`)

);

let finalImage=imageUrl.trim();

let finalVideo=videoUrl.trim();

if(selectedImage){

finalImage=await uploadMedia(

selectedImage,

"image",

p.key

);

}

if(selectedVideo){

finalVideo=await uploadMedia(

selectedVideo,

"video",

p.key

);

}

await set(p,{

authorId:uid,
author,
content:content.trim(),
type:postType,
effect,
imageUrl:finalImage,
videoUrl:finalVideo,
createdAt:Date.now()

});

setContent("");

setImageUrl("");

setVideoUrl("");

setSelectedImage(null);

setSelectedVideo(null);

setEffect("Original");

setTab("Home");

Alert.alert(
"SUPER SOCIAL",
"ልጥፉ በተሳካ ሁኔታ ታትሟል።"
);

});

}

async function toggleOwn(section,key,value){

await action(async()=>{

const path=ref(

database,

`${ROOT}/users/${uid}/${section}/${key}`

);

if(value)await remove(path);

else await set(path,true);

});

}

async function addComment(postId){

const value=commentText[postId]?.trim();

if(!value)return;

await action(async()=>{

const c=push(

ref(database,`${ROOT}/users/${uid}/comments`)

);

await set(c,{

postId,
author,
text:value,
createdAt:Date.now()

});

setCommentText(old=>({

...old,[postId]:""

}));

});

}

async function vote(postId,answer){

await action(()=>set(

ref(database,`${ROOT}/users/${uid}/votes/${postId}`),

answer

));

}

async function sendMessage(){

if(!message.trim())return;

await action(async()=>{

const m=push(

ref(database,`${ROOT}/groupMessages`)

);

await set(m,{

authorId:uid,
author,
text:message.trim(),
createdAt:Date.now()

});

setMessage("");

});

}

async function addRecord(){

if(!form.trim()||!feature)return;

await action(async()=>{

const r=push(

ref(
database,
`${ROOT}/users/${uid}/records/${feature}`
)

);

await set(r,{

text:form.trim(),
createdAt:Date.now()

});

setForm("");

});

}

async function removeRecord(id){

await action(()=>remove(

ref(
database,
`${ROOT}/users/${uid}/records/${feature}/${id}`
)

));

}

async function saveProfile(){

if(!profileName.trim())return;

await action(()=>set(

ref(database,`${ROOT}/users/${uid}/name`),

profileName.trim()

));

}

async function sharePost(post){

try{

await Share.share({

message:
`${post.content}\n${post.videoUrl||post.imageUrl||""}\n\nSUPER SOCIAL`

});

}catch(e){

Alert.alert("SUPER SOCIAL",e.message);

}

}

function deletePost(id){

Alert.alert(

"SUPER SOCIAL",

"ልጥፉን ትሰርዝ?",

[

{text:"አይ"},

{

text:"አዎ",

onPress:()=>action(()=>remove(

ref(database,`${ROOT}/posts/${id}`)

))

}

]

);

}

function setDataSaver(){

action(()=>set(

ref(database,`${ROOT}/users/${uid}/dataSaver`),

!profile.dataSaver

));

}

const visiblePosts=posts.filter(p=>

`${p.author} ${p.content} ${p.type}`

.toLowerCase()

.includes(search.toLowerCase())

);

const homePosts=feed==="Following"

?posts.filter(p=>following[p.authorId])

:posts;

const myPosts=posts.filter(

p=>p.authorId===uid

);

const followers=Object.values(users)

.filter(u=>u.following?.[uid]).length;

const myLikes=myPosts.reduce((sum,p)=>

sum+Object.values(users).filter(

u=>u.likes?.[p.id]

).length,0);

const renderPost=p=>(

<PostCard

key={p.id}
post={p}
users={users}
uid={uid}
profile={profile}
saved={saved}
following={following}
commentText={commentText}
setCommentText={setCommentText}
toggleOwn={toggleOwn}
addComment={addComment}
vote={vote}
sharePost={sharePost}
deletePost={deletePost}

/>

);

const safeStyle=[

styles.safe,

{

paddingTop:insets.top,

paddingBottom:insets.bottom

}

];

if(loading)return(

<View style={safeStyle}>

<StatusBar
translucent
backgroundColor="transparent"
barStyle="dark-content"
/>

<Text style={styles.heading}>

SUPER SOCIAL...

</Text>

</View>

);

if(!user)return(

<View style={safeStyle}>

<StatusBar
translucent
backgroundColor="transparent"
barStyle="dark-content"
/>

<ScrollView
keyboardShouldPersistTaps="handled"
contentContainerStyle={styles.loginPage}>

<View style={styles.login}>

<View style={styles.bigAvatar}>

<Text style={styles.logoText}>S</Text>

</View>

<Text style={styles.heading}>

SUPER SOCIAL

</Text>

<Text style={styles.muted}>

Connect • Create • Grow

</Text>

</View>

{register&&(

<Input
placeholder="ሙሉ ስም"
value={name}
onChangeText={setName}
/>

)}

<Input
placeholder="Email"
value={email}
onChangeText={setEmail}
autoCapitalize="none"
keyboardType="email-address"
/>

<Input
placeholder="የይለፍ ቃል"
value={password}
onChangeText={setPassword}
secureTextEntry
/>

<Button

title={

busy?"በመስራት ላይ...":

register?"መመዝገብ":"ግባ"

}

onPress={login}

/>

<Button
secondary
title={register?"መግቢያ":"አዲስ መለያ ፍጠር"}
onPress={()=>setRegister(!register)}
/>

</ScrollView>

</View>

);

return(

<View style={safeStyle}>

<StatusBar
translucent
backgroundColor="transparent"
barStyle="dark-content"
/>

<View style={styles.header}>

<View style={styles.avatar}>

<Text style={styles.avatarText}>S</Text>

</View>

<View style={{flex:1}}>

<Text style={styles.brand}>

SUPER SOCIAL

</Text>

<Text style={styles.muted}>

Connect • Create • Grow

</Text>

</View>

<Button
secondary
title={profile.dataSaver?"📶 ON":"📶 OFF"}
onPress={setDataSaver}
/>

</View>

<ScrollView

keyboardShouldPersistTaps="handled"

style={{backgroundColor:"#F4F8FD"}}

contentContainerStyle={styles.body}>

{tab==="Home"&&(

<>

<Text style={styles.heading}>

የማህበራዊ ሚዲያ ገጽ

</Text>

<View style={styles.wrap}>

<Button
title="For You"
secondary={feed!=="For You"}
onPress={()=>setFeed("For You")}
/>

<Button
title="Following"
secondary={feed!=="Following"}
onPress={()=>setFeed("Following")}
/>

</View>

{homePosts.map(renderPost)}

{!homePosts.length&&(

<Text style={styles.muted}>

{feed==="Following"

?"የምትከተላቸው ተጠቃሚዎች ልጥፍ የለም።"

:"የመጀመሪያውን ልጥፍ ፍጠር።"}

</Text>

)}

</>

)}

{tab==="Explore"&&(

<>

<Text style={styles.heading}>

30 የSUPER SOCIAL አገልግሎቶች

</Text>

<Input
placeholder="አገልግሎት ወይም ልጥፍ ፈልግ..."
value={search}
onChangeText={setSearch}
/>

<View style={styles.grid}>

{FEATURES.filter(f=>

f.join(" ").toLowerCase()

.includes(search.toLowerCase())

).map(([icon,n,desc])=>(

<TouchableOpacity

key={n}

style={styles.featureCard}

onPress={()=>{

if(n==="Explore")return;

if(n==="Save"){

setTab("Profile");

return;

}

setForm("");

setFeature(n);

}}>

<Text style={{fontSize:26}}>

{icon}

</Text>

<Text style={styles.author}>

{n}

</Text>

<Text style={styles.muted}>

{desc}

</Text>

</TouchableOpacity>

))}

</View>

{search.length>0&&visiblePosts.map(renderPost)}

</>

)}

{tab==="Create"&&(

<>

<Text style={styles.heading}>

አዲስ ይዘት ፍጠር

</Text>

<View style={styles.wrap}>

{TYPES.map(t=>(

<Button
key={t}
title={t}
secondary={postType!==t}
onPress={()=>setPostType(t)}
/>

))}

</View>

<Input
multiline
placeholder="ምን ማጋራት ትፈልጋለህ?"
value={content}
onChangeText={setContent}
/>

{/* Camera / Photo / Video */}

<Text style={styles.heading}>

ፎቶና ቪዲዮ ምረጥ

</Text>

<View style={styles.mediaActions}>

<TouchableOpacity
style={styles.mediaButton}
onPress={openCamera}>

<Text style={styles.mediaIcon}>

📷

</Text>

<Text style={styles.mediaLabel}>

Camera

</Text>

</TouchableOpacity>

<TouchableOpacity
style={styles.mediaButton}
onPress={pickPhoto}>

<Text style={styles.mediaIcon}>

🖼️

</Text>

<Text style={styles.mediaLabel}>

Photo

</Text>

</TouchableOpacity>

<TouchableOpacity
style={styles.mediaButton}
onPress={pickVideo}>

<Text style={styles.mediaIcon}>

🎬

</Text>

<Text style={styles.mediaLabel}>

Video

</Text>

</TouchableOpacity>

</View>

{/* የተመረጠው ፎቶ */}

{selectedImage&&(

<View style={styles.previewBox}>

<Image

source={{uri:selectedImage.uri}}

style={styles.media}

resizeMode="contain"

/>

<Button

secondary

title="❌ ፎቶ አስወግድ"

onPress={()=>setSelectedImage(null)}

/>

</View>

)}

{/* የተመረጠው ቪዲዮ */}

{selectedVideo&&(

<View style={styles.previewBox}>

<VideoPlayer

uri={selectedVideo.uri}

dataSaver={profile.dataSaver}

/>

<Button

secondary

title="❌ ቪዲዮ አስወግድ"

onPress={()=>setSelectedVideo(null)}

/>

</View>

)}

<Text style={styles.muted}>

ወይም የፎቶና የቪዲዮ ሊንክ አስገባ።

</Text>

<Input

placeholder="🖼️ የፎቶ https:// ሊንክ"

value={imageUrl}

onChangeText={v=>{

setImageUrl(v);

if(v)setSelectedImage(null);

}}

autoCapitalize="none"

/>

<Input

placeholder="🎬 የቪዲዮ https:// ሊንክ"

value={videoUrl}

onChangeText={v=>{

setVideoUrl(v);

if(v)setSelectedVideo(null);

}}

autoCapitalize="none"

/>

<Text style={styles.heading}>

የቪዲዮ Effect ምርጫ

</Text>

<View style={styles.wrap}>

{EFFECTS.map(e=>(

<Button
key={e}
title={e}
secondary={effect!==e}
onPress={()=>setEffect(e)}
/>

))}

</View>

<Text style={styles.muted}>

Effect ምርጫው ይቀመጣል፤

ቪዲዮን በቀጥታ አይለውጥም።

</Text>

{busy&&(

<View style={styles.uploading}>

<ActivityIndicator

size="large"

color={BLUE}

/>

<Text style={styles.author}>

ፎቶና ቪዲዮ እየተጫነ ነው...

</Text>

</View>

)}

<Button

title={busy?"⏳ Uploading...":"🚀 Publish"}

onPress={createPost}

/>

</>

)}

{tab==="Chat"&&(

<>

<Text style={styles.heading}>

SUPER SOCIAL Chat

</Text>

<View style={styles.card}>

{messages.map(m=>(

<View key={m.id} style={styles.comment}>

<Text style={styles.author}>

{m.author}

</Text>

<Text>

{m.text}

</Text>

</View>

))}

</View>

<Input
placeholder="መልዕክት..."
value={message}
onChangeText={setMessage}
/>

<Button
title="ላክ"
onPress={sendMessage}
/>

</>

)}

{tab==="Profile"&&(

<>

<View style={styles.login}>

<View style={styles.bigAvatar}>

<Text style={styles.logoText}>S</Text>

</View>

<Text style={styles.heading}>

{author}

</Text>

<Text style={styles.muted}>

SUPER SOCIAL MEMBER

</Text>

</View>

<Input
value={profileName}
onChangeText={setProfileName}
placeholder="የተጠቃሚ ስም"
/>

<Button
title="ስም አስቀምጥ"
onPress={saveProfile}
/>

<View style={styles.stats}>

<Text>Posts: {myPosts.length}</Text>

<Text>Followers: {followers}</Text>

<Text>Likes: {myLikes}</Text>

</View>

<View style={styles.stats}>

<Text>

Following: {Object.keys(following).length}

</Text>

<Text>

Saved: {Object.keys(saved).length}

</Text>

</View>

<Text style={styles.heading}>

🔖 የተቀመጡ ልጥፎች

</Text>

{posts.filter(p=>saved[p.id]).map(renderPost)}

<Button
secondary
title="ከመለያዬ ውጣ"
onPress={()=>action(()=>signOut(auth))}
/>

</>

)}

</ScrollView>

<View style={styles.bottom}>

{MENU.map(([n,icon])=>(

<TouchableOpacity

key={n}

style={styles.menuItem}

onPress={()=>{

setFeature(null);

setTab(n);

setSearch("");

}}>

<Text style={{

fontSize:23,

color:tab===n?BLUE:"#8A99A9"

}}>

{icon}

</Text>

<Text style={{

color:tab===n?BLUE:"#75879A",

fontSize:11,

fontWeight:tab===n?"bold":"normal"

}}>

{n}

</Text>

</TouchableOpacity>

))}

</View>

{feature&&(

<View style={[

styles.overlay,

{

paddingTop:insets.top,

paddingBottom:insets.bottom

}

]}>

<View style={styles.modal}>

<View style={styles.row}>

<Text style={[styles.heading,{flex:1}]}>

{feature}

</Text>

<Button
secondary
title="✕"
onPress={()=>setFeature(null)}
/>

</View>

<ScrollView

keyboardShouldPersistTaps="handled"

contentContainerStyle={{paddingBottom:20}}>

<Text style={styles.muted}>

{FEATURES.find(f=>f[1]===feature)?.[2]}

</Text>

{feature==="Data Saver"&&(

<Button

title={profile.dataSaver?"ON":"OFF"}

onPress={setDataSaver}

/>

)}

{feature==="Creator Dashboard"&&(

<View>

<View style={styles.stats}>

<Text>Posts: {myPosts.length}</Text>

<Text>Followers: {followers}</Text>

<Text>Likes: {myLikes}</Text>

</View>

<View style={styles.stats}>

<Text>

Following: {Object.keys(following).length}

</Text>

<Text>

Saved: {Object.keys(saved).length}

</Text>

</View>

</View>

)}

{feature==="Safety"&&(

<Text style={styles.warning}>

የይለፍ ቃልና የባንክ መረጃ

በሕዝብ ገጽ አታጋራ።

</Text>

)}

{feature==="Emergency Help"&&(

<Text style={styles.warning}>

በአስቸኳይ ሁኔታ የአካባቢህን

የድንገተኛ አገልግሎት በቀጥታ

አነጋግር። ይህ ገጽ እርዳታ አይልክም።

</Text>

)}

<Input

multiline

value={form}

onChangeText={setForm}

placeholder="መረጃህን እዚህ ጻፍ..."

/>

<Button

title="➕ ጨምር"

onPress={addRecord}

/>

{list(profile.records?.[feature]).map(r=>(

<View key={r.id} style={styles.comment}>

<Text>{r.text}</Text>

<Button

secondary

title="ሰርዝ"

onPress={()=>removeRecord(r.id)}

/>

</View>

))}

</ScrollView>

</View>

</View>

)}

</View>

);

}

const styles=StyleSheet.create({

safe:{

flex:1,

backgroundColor:"white"

},

header:{

backgroundColor:"white",

paddingHorizontal:12,

paddingVertical:10,

flexDirection:"row",

alignItems:"center",

gap:10,

minHeight:64

},

avatar:{

width:46,

height:46,

borderRadius:23,

backgroundColor:BLUE,

alignItems:"center",

justifyContent:"center"

},

bigAvatar:{

width:90,

height:90,

borderRadius:45,

backgroundColor:BLUE,

alignItems:"center",

justifyContent:"center"

},

avatarText:{

color:"white",

fontWeight:"bold"

},

logoText:{

color:"white",

fontSize:34,

fontWeight:"900"

},

brand:{

fontSize:18,

fontWeight:"900",

color:BLUE

},

heading:{

fontSize:21,

fontWeight:"bold",

color:"#173A63",

marginVertical:12

},

muted:{

color:"#6D7D8F",

fontSize:12

},

author:{

color:"#173A63",

fontWeight:"bold",

fontSize:15

},

body:{

padding:12,

paddingBottom:24

},

loginPage:{

flexGrow:1,

justifyContent:"center",

padding:20,

backgroundColor:"#F4F8FD"

},

login:{

alignItems:"center",

padding:20,

justifyContent:"center"

},

card:{

backgroundColor:"white",

borderRadius:15,

padding:13,

marginBottom:12,

borderWidth:1,

borderColor:"#E3ECF7"

},

row:{

flexDirection:"row",

alignItems:"center",

gap:8

},

wrap:{

flexDirection:"row",

flexWrap:"wrap",

marginVertical:8

},

postText:{

fontSize:18,

color:"#20354C",

marginVertical:15,

lineHeight:28

},

media:{

width:"100%",

height:350,

backgroundColor:"#EAF3FF",

borderRadius:12,

marginBottom:8

},

video:{

width:"100%",

height:420,

backgroundColor:"#000",

borderRadius:12

},

button:{

backgroundColor:BLUE,

borderRadius:9,

padding:10,

marginVertical:4,

marginRight:5,

alignItems:"center"

},

secondary:{

backgroundColor:LIGHT

},

input:{

backgroundColor:"white",

borderColor:"#CBDCED",

borderWidth:1,

borderRadius:10,

padding:12,

marginVertical:5,

color:"#173A63",

width:"100%"

},

comment:{

backgroundColor:LIGHT,

padding:8,

borderRadius:8,

marginVertical:3,

color:"#173A63"

},

grid:{

flexDirection:"row",

flexWrap:"wrap",

justifyContent:"space-between"

},

featureCard:{

width:"48%",

minHeight:100,

backgroundColor:"white",

borderRadius:14,

padding:12,

marginBottom:10,

borderWidth:1,

borderColor:"#DFEAF7"

},

stats:{

backgroundColor:LIGHT,

padding:15,

borderRadius:12,

flexDirection:"row",

justifyContent:"space-around",

marginVertical:12

},

bottom:{

flexDirection:"row",

backgroundColor:"white",

borderTopWidth:1,

borderColor:"#DDE8F4",

minHeight:60,

paddingVertical:8

},

menuItem:{

flex:1,

alignItems:"center",

justifyContent:"center"

},

overlay:{

...StyleSheet.absoluteFillObject,

backgroundColor:"rgba(0,0,0,0.4)",

justifyContent:"flex-end"

},

modal:{

height:"85%",

backgroundColor:"white",

borderTopLeftRadius:22,

borderTopRightRadius:22,

padding:18

},

warning:{

backgroundColor:"#FFF3D6",

padding:12,

borderRadius:10,

marginVertical:10,

color:"#755000"

},

/* አዲስ የካሜራና የሚዲያ ቦታ */

mediaActions:{

flexDirection:"row",

justifyContent:"space-between",

marginVertical:10,

gap:8

},

mediaButton:{

flex:1,

backgroundColor:LIGHT,

borderRadius:14,

padding:12,

alignItems:"center",

justifyContent:"center",

borderWidth:1,

borderColor:"#D5E6FA",

minHeight:85

},

mediaIcon:{

fontSize:30

},

mediaLabel:{

color:BLUE,

fontSize:15,

fontWeight:"bold",

marginTop:4

},

previewBox:{

backgroundColor:"white",

padding:10,

borderRadius:14,

marginVertical:8,

borderWidth:1,

borderColor:"#D5E6FA"

},

uploading:{

alignItems:"center",

justifyContent:"center",

padding:15,

gap:8

}

});
