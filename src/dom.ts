export function el<K extends keyof HTMLElementTagNameMap>(tag:K,text?:string,className?:string):HTMLElementTagNameMap[K]{
 const node=document.createElement(tag);if(text!==undefined)node.textContent=text;if(className)node.className=className;return node;
}
export function button(text:string,action:()=>void,className=''):HTMLButtonElement{
 const b=el('button',text,className);b.type='button';b.addEventListener('click',action);return b;
}
