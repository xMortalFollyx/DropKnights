// Drop-Knights title screen: a desert landing behind the menu, with drop pods coming down.
export function dropKnightsTitle(api) {
  const img = name => 'url("' + api.url + 'title/' + name + '.webp")';
  const home = 'body.menu-title #menu.menu-root.title';
  const style = document.createElement('style');
  style.textContent = `
#dk-title{position:fixed;inset:0;z-index:calc(var(--z-menu) - 1);display:none;overflow:hidden;pointer-events:none;background:#c08d57 ${img('landing')} 60% 60%/cover no-repeat}
body.menu-title #dk-title{display:block}
#dk-title i{position:absolute;aspect-ratio:9/17;background:center/contain no-repeat;animation:dk-fall linear infinite;will-change:transform,opacity}
#dk-title .near{background-image:${img('pod-near')}}
#dk-title .far{background-image:${img('pod-far')}}
@keyframes dk-fall{0%{transform:translate(-16vh,-62vh);opacity:0}8%{opacity:1}86%{opacity:1}100%{transform:translate(var(--dx),var(--dy));opacity:0}}
${home}.home{background:linear-gradient(90deg,#1a100af0 0,#1f130bcc 20%,#24160c73 40%,#24160c00 62%)}
${home}:not(.home){background:#1a100ac7}
${home} .m-word{width:max-content}
${home} .m-word .m-logo{color:#f4ecd8;text-shadow:0 3px 0 #7d1218,0 7px 18px #000000a6}
${home} .m-word .m-haz{height:20px;width:100%;margin:12px 0 9px;opacity:1;background:url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 20" preserveAspectRatio="none"><path d="M0 7h9v6H0z" fill="#b58d47"/><path d="M9 8h44v4H9z" fill="#5a2a1c"/><path d="M53 0h9v20h-9z" fill="#b58d47"/><path d="M62 5h594l24 5-24 5H62z" fill="#c9cfd4"/><path d="M62 10h618l-24 5H62z" fill="#8d959e"/><path d="M62 9h540v2H62z" fill="#a81219"/></svg>')}") 0/100% 100% no-repeat}
${home} .m-word .m-tag{color:#e3b978}
@media (prefers-reduced-motion:reduce){#dk-title i{animation:none;transform:none}}
`;
  document.head.append(style);

  // Where each pod ends up (left, top), its width, how far it still drifts, seconds per fall, head start
  const pods = [
    ['near', 49, -25, 27, 2, 34, 15, 9], ['far', 41, 0, 10, 4, 34, 21, 12],
    ['far', 67, 14, 12, 6, 30, 19, 10], ['far', 86, 24, 8, 4, 26, 24, 15], ['far', 33, 16, 6, 3, 28, 27, 18]
  ];
  const scene = document.createElement('div');
  scene.id = 'dk-title';
  scene.setAttribute('aria-hidden', 'true');
  for (const [kind, x, y, w, dx, dy, time, start] of pods) {
    const pod = document.createElement('i');
    pod.className = kind;
    pod.style.cssText = `left:${x}%;top:${y}%;width:${w}vh;--dx:${dx}vh;--dy:${dy}vh;animation-duration:${time}s;animation-delay:-${start}s`;
    scene.append(pod);
  }
  document.body.append(scene);
}
