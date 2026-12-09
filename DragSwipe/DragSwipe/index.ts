import { IInputs, IOutputs } from "./generated/ManifestTypes";
export class DragSwipe implements ComponentFramework.StandardControl<IInputs,IOutputs> {
 private root!: HTMLDivElement; private view!: HTMLDivElement; private label!: HTMLSpanElement;
 private prev!: HTMLButtonElement; private next!: HTMLButtonElement; private notify!: ()=>void;
 private index=0; private count=0; private vertical=false; private snap=true; private mouse=true; private touch=true;
 private pointer:number|null=null; private start=0; private origin=0; private json:string|null=null;
 private abort=new AbortController();
 public init(context:ComponentFramework.Context<IInputs>,notifyOutputChanged:()=>void,_state:ComponentFramework.Dictionary,container:HTMLDivElement):void {
 this.notify=notifyOutputChanged; context.mode.trackContainerResize(true);
 this.root=document.createElement("div");this.root.className="ds-root";
 this.view=document.createElement("div");this.view.className="ds-view";this.view.tabIndex=0;this.view.setAttribute("aria-label","Swipe pages");
 const nav=document.createElement("div");nav.className="ds-nav";
 this.prev=document.createElement("button");this.prev.type="button";this.prev.textContent="Previous";
 this.next=document.createElement("button");this.next.type="button";this.next.textContent="Next";
 this.label=document.createElement("span");this.label.setAttribute("aria-live","polite");
 nav.append(this.prev,this.label,this.next);this.root.append(this.view,nav);container.append(this.root);
 const opts={signal:this.abort.signal};
 this.prev.addEventListener("click",()=>this.go(this.index-1),opts);this.next.addEventListener("click",()=>this.go(this.index+1),opts);
 this.view.addEventListener("pointerdown",e=>{if(this.pointer!==null||e.button!==0||(e.pointerType==="mouse"?!this.mouse:!this.touch))return;this.pointer=e.pointerId;this.start=this.axis(e);this.origin=this.offset();this.view.setPointerCapture(e.pointerId);this.view.classList.add("dragging");},opts);
 this.view.addEventListener("pointermove",e=>{if(e.pointerId!==this.pointer)return;this.setOffset(this.origin+this.start-this.axis(e),"auto");},opts);
 const end=(e:PointerEvent)=>{if(e.pointerId!==this.pointer)return;this.pointer=null;this.view.classList.remove("dragging");if(this.snap)this.go(this.nearest());else this.sync();};
 this.view.addEventListener("pointerup",end,opts);this.view.addEventListener("pointercancel",end,opts);this.view.addEventListener("lostpointercapture",end,opts);
 this.view.addEventListener("scroll",()=>this.sync(),opts);
 this.view.addEventListener("keydown",e=>{const back=this.vertical?"ArrowUp":"ArrowLeft",forward=this.vertical?"ArrowDown":"ArrowRight";if(e.key===back||e.key===forward){e.preventDefault();this.go(this.index+(e.key===back?-1:1));}},opts);
 }
 private axis(e:PointerEvent):number{return this.vertical?e.clientY:e.clientX;}
 private offset():number{return this.vertical?this.view.scrollTop:this.view.scrollLeft;}
 private extent():number{return Math.max(1,this.vertical?this.view.clientHeight:this.view.clientWidth);}
 private nearest():number{return Math.max(0,Math.min(this.count-1,Math.round(this.offset()/this.extent())));}
 private setOffset(value:number,behavior:ScrollBehavior):void{this.view.scrollTo(this.vertical?{top:value,behavior}:{left:value,behavior});}
 private go(i:number):void{this.setOffset(Math.max(0,Math.min(this.count-1,i))*this.extent(),window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth");}
 private sync():void{const n=this.nearest();if(n!==this.index){this.index=n;this.notify();}this.label.textContent=this.count?String(n+1)+" / "+this.count:"0 / 0";this.prev.disabled=n<=0;this.next.disabled=n>=this.count-1;}
 public updateView(context:ComponentFramework.Context<IInputs>):void{
 const p=context.parameters;const oldVertical=this.vertical;this.vertical=p.Vertical.raw??false;this.snap=p.SnapToPage.raw??true;this.mouse=p.EnableMouseDrag.raw??true;this.touch=p.EnableTouch.raw??true;
 this.view.classList.toggle("vertical",this.vertical);this.view.style.scrollSnapType=this.snap?(this.vertical?"y mandatory":"x mandatory"):"none";
 this.view.style.touchAction=this.touch?(this.vertical?"pan-x":"pan-y"):"none";
 const raw=p.ItemsJson.raw??"[]";if(raw!==this.json){this.json=raw;this.view.replaceChildren();let items:unknown[]=[];try{const parsed:unknown=JSON.parse(raw);if(Array.isArray(parsed))items=parsed;}catch{ /* invalid input renders empty */ }
 for(const item of items){const card=document.createElement("section");card.className="ds-card";const title=document.createElement("h2");const desc=document.createElement("p");const data=(item&&typeof item==="object"?item:{title:item}) as {title?:unknown;description?:unknown};title.textContent=String(data.title??"");desc.textContent=String(data.description??"");card.append(title,desc);this.view.append(card);}this.count=items.length;this.setOffset(0,"auto");}
 if(oldVertical!==this.vertical){this.view.scrollTo({top:0,left:0});}this.sync();
 }
 public getOutputs():IOutputs{return {CurrentIndex:this.index};}
 public destroy():void{this.abort.abort();this.root.remove();}
}
