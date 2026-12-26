// The visitor's own changes (place texts, buy-list notes, bought marks) are kept in their browser. Nothing is sent anywhere.
const Local={
get(k){try{const v=JSON.parse(localStorage.getItem(k));return v&&typeof v=='object'&&!Array.isArray(v)?v:{}}catch(e){return{}}},
set(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}}};
