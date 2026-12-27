import{a as e}from"./rolldown-runtime-DVzfV_8U.js";import{$ as t,A as s,F as a,K as r,M as o,N as n,P as i,Q as l,T as c,X as m,Z as d,j as u,l as p,q as g}from"./vendor-grommet-CyGqM8qB.js";import{a as f,l as h,o as x,t as y}from"./react-core-CT3AUw4b.js";import{n as j}from"./vendor-react-i18next-ByTVvmby.js";import{a as b,d as k,f as v,g as $,l as C,s as z,u as T,v as M,y as S}from"./index-C5c10PU3.js";import{i as D,n as N,r as w,t as F}from"./dateUtils-BhwCyLAz.js";import{n as I,t as E}from"./MessageText-B6gZAIg3.js";var A=e(h(),1);a(),t();var O=y(),W=e=>{e.preventDefault(),e.stopPropagation()},q=d(({className:e,day:t,isSelected:s=!1,isMarked:a=!1,onClick:r})=>(0,O.jsx)("div",{className:e,onClick:!s&&a?r:W,"data-testid":`calendar-day-${t}`,"data-is-selected":s,"data-is-marked":a,children:t}))(({theme:e,size:t="medium"})=>{const s=$(`calendar.${t}.daySize`)({theme:e});return l`
    display: flex;
    justify-content: center;
    align-items: center;
    width: ${s};
    height: ${s};
  `}),P=({dates:e,size:t,onClick:s})=>({date:a,day:r,...o})=>{const n=!!e?.find(e=>N(w(a))===e);return(0,O.jsx)(q,{...o,day:r,size:t,isMarked:n,onClick:s})},B=({char:e,currentDate:t,size:a="medium"})=>{const i=f(),{statsByChar:l}=(0,A.useContext)(M),[m,d]=(0,A.useState)(!1),[u,p]=(0,A.useState)(null),{dates:g,firstDate:h,lastDate:x}=(0,A.useMemo)(()=>l[e]??{},[e,l]),y=(0,A.useCallback)(()=>d(!0),[]),j=(0,A.useCallback)(()=>d(!1),[]);return(0,O.jsxs)(O.Fragment,{children:[(0,O.jsx)(n,{ref:p,alignSelf:"start",children:(0,O.jsx)(s,{label:F(t),icon:(0,O.jsx)(r,{size:20}),onClick:y})}),m&&u&&(0,O.jsx)(o,{target:u,onClickOutside:j,onEsc:j,stretch:!1,children:(0,O.jsx)(c,{size:a,margin:a,animate:!1,daysOfWeek:!0,firstDayOfWeek:1,bounds:[h,x],date:w(t),onSelect:t=>i(D(e,N(Array.isArray(t)?t[0]:t))),children:P({dates:g,size:a,onClick:j})})})]})};t();var K=m`
  .message-type-dialog {
    color: #777;
  }

  .message-type-servertell {
    color: grey;
  }

  .message-type-tell {
    color: blue;
  }

  .text-speech {
    color: inherit;
  }

  .text-emote {
    color: green;
    &:not(:empty):before {
      content: '*';
    }
    &:not(:empty):after {
      content: '*';
    }
  }

  .text-ooc {
    color: purple;
    &:not(:empty):before {
      content: '((';
    }
    &:not(:empty):after {
      content: '))';
    }
  }
`,L=[{opening:"((",closing:"))",tag:"span",className:"text-ooc"},{opening:"*",closing:"*",tag:"span",className:"text-emote"}];function Q(e){const t=z(e.replace(T,"")).replace(k,"").replace(v,"<br />"),s=[];let a="";for(let r=0;r<t.length;r++){let e=!1;for(const o of L)if(t.startsWith(o.closing,r)){const t=s.lastIndexOf(o);if(-1!==t){for(let e=s.length-1;e>=t;e--)a+=`</${s[e].tag}>`;s.splice(t),r+=o.closing.length-1,e=!0;break}}if(!e)for(const o of L)if(t.startsWith(o.opening,r)){s.push(o),a+=`<${o.tag} class="${o.className}">`,r+=o.opening.length-1,e=!0;break}e||(a+=t[r])}for(;s.length>0;){const e=s.pop();e&&(a+=`</${e.tag}>`)}return a}var R=({index:e})=>((0,A.useEffect)(()=>{if("number"==typeof e&&e>=0){let t,s=5;const a=()=>{s>0&&!((e,t=!1)=>{const s=document.querySelector(e);return!!s&&(s.scrollIntoView({block:"center",behavior:t?"smooth":"auto"}),!0)})(`#message-${e}`)&&(t=setTimeout(a,100),s-=1)};return a(),()=>clearTimeout(t)}},[e]),null),U={onClick:()=>((e=!1)=>{((e,t=!1)=>{const s=document.querySelector("#app-root");if(s)try{s.scroll({top:e,left:0,behavior:t?"smooth":"auto"})}catch(a){s.scrollTo(0,e)}})(0,e)})(!0)},V=({file:e,date:t,messages:s,messageIndex:a,dataTestId:r})=>{const{t:o}=j(),n=(0,A.useMemo)(()=>(e=>e.map(({message:e,...t},s)=>({...t,index:s,message:Q(e)})))(s),[s]),i=(0,A.useMemo)(()=>((e,t)=>{if("number"==typeof t)return{[C(e,t)]:{background:"black",extend:"color: red"}}})(e,a),[e,a]),[l,c]=(0,A.useState)(void 0),m=(0,A.useMemo)(()=>(e=>[{property:"time",header:e("common.time"),size:"xsmall",render:({time:e,index:t})=>(0,O.jsx)(u,{id:`message-${t}`,children:e})},{property:"user",header:e("common.user"),size:"medium",render:({user:e})=>(0,O.jsx)(I,{value:e,children:e&&z(e)})},{property:"char",header:e("common.char"),size:"medium",render:({char:e})=>(0,O.jsx)(I,{value:e,children:e&&z(e)})},{property:"type",header:e("common.type"),size:"small"},{property:"plainMessage",header:e("common.message"),size:"60%",search:!0,render:({type:e,message:t})=>(0,O.jsx)(E,{type:e,message:t})}])(o),[o]);return(0,A.useEffect)(()=>{if("number"==typeof a&&a>=0){c(`${t}${a}-0`);const e=setTimeout(()=>c(`${t}${a}-1`),100),s=setTimeout(()=>c(`${t}${a}-2`),500);return()=>{clearTimeout(e),clearTimeout(s)}}c(void 0)},[t,a]),(0,O.jsxs)(O.Fragment,{children:[(0,A.createElement)(p,{"data-testid":r,primaryKey:"id",verticalAlign:{body:"top"},pad:{vertical:"medium",right:"medium"},show:a,rowProps:i,paginate:U,step:50,columns:m,data:n,key:"number"==typeof a&&a>=0?l||a:void 0}),(0,O.jsx)(R,{index:a})]})},X=({char:e,date:t,index:s})=>{const a=b(e,t);return a&&"messages"in a?(0,O.jsxs)(O.Fragment,{children:[(0,O.jsx)(K,{}),(0,O.jsx)(V,{date:t,file:a.file,messages:a.messages,messageIndex:s?Number(s):void 0,dataTestId:`chat-log-${e}-${t}`})]}):null},Z=()=>{const{t:e}=j(),t=(0,A.useContext)(i),s=f(),{char:a,date:r,index:o}=x(),{statsByChar:n,isLoading:l}=(0,A.useContext)(M),{lastDate:c,count:m}=(0,A.useMemo)(()=>((e,t)=>t in e?e[t]:{lastDate:null,count:0})(n,a),[a,n]);if((0,A.useEffect)(()=>{!r&&c&&s(D(a,c),{replace:!0})},[a,r,c,s]),!a||!l&&!c)throw new Response("Not Found",{status:404});const d="small"===t?"small":"medium";return(0,O.jsxs)(O.Fragment,{children:[(0,O.jsx)(S,{title:a,subtitle:m?e("page.character.logs_count",{count:m}):e("common.loading"),backLink:"/"}),r&&(0,O.jsxs)(O.Fragment,{children:[(0,O.jsx)(B,{char:a,currentDate:r,size:d}),(0,O.jsx)(X,{char:a,date:r,index:o})]})]})};export{Z as default};