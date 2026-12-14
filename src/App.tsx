import { useEffect, useState } from 'react';
import LaptopLab from './LaptopLab';
import CareerSelect, { type CareerPath } from './CareerSelect';
import BootSetup from './BootSetup';
import WelcomeGuide from './WelcomeGuide';
import MobileLauncher from './MobileLauncher';

const hasInstalledOS=()=>{try{const value=JSON.parse(localStorage.getItem('bh-os-installation')??'null');return value?.installed===true&&value?.os==='RabbitOS 1.0'&&typeof value?.username==='string';}catch{return false;}};
const hasSeenGuide=()=>{try{return localStorage.getItem('bh-welcome-guide-seen')==='true';}catch{return false;}};
const getInitialLanguage=(): 'cs'|'en'=>{try{return localStorage.getItem('bh-language')==='en'?'en':'cs';}catch{return 'cs';}};

export default function App() {
  const [lang,setLang]=useState<'cs'|'en'>(getInitialLanguage);
  const [launcherPassed,setLauncherPassed]=useState(false);
  const [installed,setInstalled]=useState(hasInstalledOS);
  const [career,setCareer]=useState<CareerPath|null>(()=>{try{const value=localStorage.getItem('bh-career-path');return value==='red'||value==='blue'||value==='purple'||value==='black'?value:null;}catch{return null;}});
  const [showGuide,setShowGuide]=useState(false);
  const [guideInitialized,setGuideInitialized]=useState(hasSeenGuide);

  useEffect(()=>{try{localStorage.setItem('bh-language',lang);}catch{/* Language remains selected for this session. */}},[lang]);
  useEffect(()=>{try{if(career)localStorage.setItem('bh-career-path',career);}catch{/* Session remains playable without storage. */}},[career]);
  useEffect(()=>{if(installed&&career&&!guideInitialized){setShowGuide(true);}},[installed,career,guideInitialized]);

  useEffect(()=>{
    if(!('serviceWorker' in navigator))return;
    const hadController=Boolean(navigator.serviceWorker.controller);
    let reloaded=false;
    const onControllerChange=()=>{
      if(hadController&&!reloaded){reloaded=true;window.location.reload();}
    };
    navigator.serviceWorker.addEventListener('controllerchange',onControllerChange);
    navigator.serviceWorker.register('/sw.js').then(registration=>{
      void registration.update().catch(()=>undefined);
      registration.addEventListener('updatefound',()=>{
        const worker=registration.installing;
        worker?.addEventListener('statechange',()=>{
          if(worker.state==='installed'&&navigator.serviceWorker.controller)worker.postMessage({type:'SKIP_WAITING'});
        });
      });
    }).catch(()=>{/* The app remains usable when PWA updates are unavailable. */});
    return()=>navigator.serviceWorker.removeEventListener('controllerchange',onControllerChange);
  },[]);

  const closeGuide=()=>{setShowGuide(false);setGuideInitialized(true);try{localStorage.setItem('bh-welcome-guide-seen','true');}catch{/* Guide can still be dismissed for this session. */}};

  if(!launcherPassed)return <MobileLauncher lang={lang} onLanguageChange={setLang} onContinue={()=>setLauncherPassed(true)}/>;
  if(!installed)return <BootSetup onComplete={()=>setInstalled(true)}/>;
  if(!career)return <CareerSelect onSelect={setCareer}/>;
  return <div className="game-root"><div className="game-global-bar"><span><b className="global-brand-mark">R</b> RABBITOS <small>OPERATOR WORKSTATION</small></span><div><button onClick={()=>setShowGuide(true)}>HELP</button><button onClick={()=>setLang(v=>v==='cs'?'en':'cs')}>{lang.toUpperCase()}</button><button onClick={()=>{try{localStorage.removeItem('bh-career-path');localStorage.removeItem('bh-employer-selection');localStorage.removeItem('bh-career-profile');}catch{}setCareer(null);}}>CHANGE PROFESSION</button></div></div>{showGuide?<WelcomeGuide onClose={closeGuide} onOpenLaptop={closeGuide}/>:<LaptopLab lang={lang} careerPath={career}/>}</div>;
}
