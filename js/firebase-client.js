// Adapted from LITA: independent Firebase project, modular SDK, us-east1 functions.
export const firebaseEnabled = ['apiKey','authDomain','projectId','storageBucket','appId'].every(k=>Boolean(window.FIREBASE_CONFIG?.[k]));
let connection;
export function connect(){if(!firebaseEnabled)return Promise.resolve(null);return connection ||= (async()=>{const [app,auth,db,storage,functions]=await Promise.all(['app','auth','firestore','storage','functions'].map(x=>import(`https://www.gstatic.com/firebasejs/12.16.0/firebase-${x}.js`)));const a=app.initializeApp(window.FIREBASE_CONFIG);return {auth,db,storage,functions,a,au:auth.getAuth(a),fs:db.getFirestore(a),st:storage.getStorage(a),fn:functions.getFunctions(a,'us-east1')}})()}
