(() => {
  // On cold entry the Canvas map is interactive during the opening motion.
  function enhance(){
    const script=document.createElement('script');
    script.src='assets/atlas.js';
    document.head.append(script);
  }
  if(location.search==='?instant')setTimeout(enhance,1000);
  else enhance();
})();
