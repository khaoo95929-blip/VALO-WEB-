// الصق هنا بيانات تطبيق الويب من Firebase. إذا بقيت فارغة يعمل الموقع تجريبياً.
const firebaseConfig = {
  apiKey: "AIzaSyAX5pq6pk8UpN_9TxRNC_F7NdJjERrNGIo",
  authDomain: "valo-web-7a497.firebaseapp.com",
  projectId: "valo-web-7a497",
  appId: "1:623630129227:web:557c70813af6e8f1c055ce"
};
const db = firebaseConfig.apiKey ? makeDb() : null;
function makeDb(){
  firebase.initializeApp(firebaseConfig);
  const fs = firebase.firestore();
  const run = async f => { try { return {data: await f()} } catch(error) { console.error(error); return {error} } };
  return {
    from: t => ({
      insert: o => run(() => fs.collection(t).add({
        ...(t==='orders' ? {status:'جديد',price:0,paid:0,cost:0,notes:''} : {}),
        ...o, created_at: new Date().toISOString() })),
      select: () => ({ order: () => run(async () =>
        (await fs.collection(t).orderBy('created_at','desc').get()).docs.map(d => ({...d.data(), id:d.id}))) }),
      update: o => ({ eq: (_, id) => run(() => fs.collection(t).doc(id).update(o)) }),
      delete: () => ({ eq: (_, id) => run(() => fs.collection(t).doc(id).delete()) })
    }),
    auth: {
      signInWithPassword: ({email,password}) => run(() => firebase.auth().signInWithEmailAndPassword(email,password)),
      getSession: () => new Promise(res => { const off = firebase.auth().onAuthStateChanged(u => { off(); res({data:{session:u}}) }) })
    }
  };
}
const local = {
  get(){ try{return JSON.parse(localStorage.getItem('valo_orders'))||[]}catch(e){return []} },
  set(v){ try{localStorage.setItem('valo_orders',JSON.stringify(v));return true}catch(e){return false} }
};
