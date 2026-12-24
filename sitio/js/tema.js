// Tema: manda lo que elija el visitante; si no ha elegido, el de su sistema (igual que nearscale.es)
(()=>{let t=null;try{t=localStorage.getItem('tema')}catch(e){}
document.documentElement.dataset.theme=t||(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light')})();
