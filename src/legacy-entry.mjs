import {preferredLanguage,languagePath} from './routing.mjs';
const current=new URL(location.href);
let saved=null;try{saved=localStorage.getItem('avatarForgeLang');}catch{}
const explicit=document.documentElement.dataset.target;
const path=explicit||languagePath(preferredLanguage({query:current.searchParams.get('lang'),saved,languages:navigator.languages??[navigator.language]}));
const target=new URL(path,'https://toscacheng99-ui.github.io/PureLoom/');
target.search=current.search;target.searchParams.delete('lang');target.hash=current.hash;
location.replace(target.href);
