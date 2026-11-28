// Based on LITA's submitBookingRequest: callable, validation, rate limiting, email queue.
const {onCall,HttpsError}=require('firebase-functions/v2/https');
const {initializeApp}=require('firebase-admin/app');
const {getFirestore,FieldValue}=require('firebase-admin/firestore');
const crypto=require('node:crypto');
initializeApp();const db=getFirestore();
const clean=(v,max)=>String(v??'').trim().replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g,'').slice(0,max);
const emailOk=v=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
exports.submitServiceRequest=onCall({region:'us-east1',cors:true},async request=>{
 const d=request.data||{};if(d.website)return {ok:true};
 const p={name:clean(d.name,120),phone:clean(d.phone,40),email:clean(d.email,180).toLowerCase(),service:clean(d.service,120),location:clean(d.location,150),message:clean(d.message,3000)};
 if(!p.name||p.phone.replace(/\D/g,'').length<7||!p.service||!p.message||(p.email&&!emailOk(p.email)))throw new HttpsError('invalid-argument','Please provide your name, a valid phone number, service and description.');
 const key=crypto.createHash('sha256').update(String(request.rawRequest?.ip||'unknown')).digest('hex');const limit=db.collection('submissionLimits').doc(key);const now=Date.now();
 const settings=await db.doc('site/published').get();const to=settings.data()?.email;
 const ref=db.collection('serviceRequests').doc();const mail=db.collection('mail').doc();
 await db.runTransaction(async tx=>{const snap=await tx.get(limit);const recent=(snap.data()?.timestamps||[]).filter(t=>now-t<600000);if(recent.length>=3)throw new HttpsError('resource-exhausted','Please wait before submitting another request.');tx.set(limit,{timestamps:[...recent,now],updatedAt:FieldValue.serverTimestamp()});tx.set(ref,{...p,status:'new',adminNotes:'',createdAt:FieldValue.serverTimestamp(),updatedAt:FieldValue.serverTimestamp()});if(to&&emailOk(to)){tx.set(mail,{to:[to],...(p.email?{replyTo:p.email}:{}),message:{subject:'New website service request',text:Object.entries(p).map(([k,v])=>`${k}: ${v}`).join('\n')}})}});
 return {ok:true,id:ref.id};
});

exports.submitCustomerReview=onCall({region:'us-east1',cors:true},async request=>{
 const d=request.data||{};if(d.website)return {ok:true};
 const attribution=clean(d.attribution,120),quote=clean(d.quote,2000),rating=Number(d.rating);
 if(typeof d.attribution!=='string'||typeof d.quote!=='string'||d.attribution.trim().length>120||d.quote.trim().length>2000||!attribution||!quote||!Number.isInteger(rating)||rating<1||rating>5||d.consent!==true)throw new HttpsError('invalid-argument','Enter your name, rating, review and publication consent.');
 const key='review-'+crypto.createHash('sha256').update(String(request.rawRequest?.ip||'unknown')).digest('hex'),limit=db.collection('submissionLimits').doc(key),ref=db.collection('reviews').doc(),now=Date.now();
 await db.runTransaction(async tx=>{const snap=await tx.get(limit),recent=(snap.data()?.timestamps||[]).filter(t=>now-t<600000);if(recent.length>=3)throw new HttpsError('resource-exhausted','Please wait before submitting another review.');tx.set(limit,{timestamps:[...recent,now],updatedAt:FieldValue.serverTimestamp()});const original={attribution,quote,rating};tx.set(ref,{...original,original,source:'customer',status:'pending',createdAt:FieldValue.serverTimestamp(),updatedAt:FieldValue.serverTimestamp()});});
 return {ok:true};
});
