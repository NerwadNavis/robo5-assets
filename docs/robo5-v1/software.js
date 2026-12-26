// Small orthographic rasterizer for machines without a WebGL2 context.
// Uses the exact same camera, transforms, meshes and animation as WebGL.
import {Matrix4, Matrix3} from './three.module.min.js'
export function software(canvas){
 const ctx=canvas.getContext('2d',{alpha:true})
 const proj=new Matrix4(),view=new Matrix4(),m=new Matrix4(),local=new Matrix4(),mv=new Matrix4(),normal=new Matrix3()
 const textures=new WeakMap(),meshes=new WeakMap()
 let W,H,buf,depth,colors
 const lut=Array.from({length:4097},(_,i)=>Math.round(255*Math.pow(Math.min(1,i/2048),1/2.2)))
 function resize(w,h,moving=false){
  const scale=moving?Math.min(1.44,780/w):Math.min(2,1620/w)
  if(W===Math.floor(w*scale)&&H===Math.floor(h*scale))return
  W=Math.max(1,Math.floor(w*scale));H=Math.max(1,Math.floor(h*scale))
  buf=ctx.createImageData(W,H);colors=new Uint32Array(buf.data.buffer);depth=new Float32Array(W*H)
 }
 const overlay=[]
 function raster(obj,second=false){
  if(!obj.visible)return
  if(obj.isMesh){
   const mat=obj.material,geo=obj.geometry,c=mat.color
   if(mat.transparent&&!second){overlay.push(obj);return}
   const data=geo.attributes,vertices=data.position.array,normals=data.normal.array,uv=data.uv.array,idx=geo.index?.array
   let texture=null
   if(mat.map){
    if(mat.opacity<1)return
    const cn=mat.map.image
    if(!textures.has(cn))textures.set(cn,cn.getContext('2d').getImageData(0,0,cn.width,cn.height))
    texture=textures.get(cn)
   }
   if(!meshes.has(geo))meshes.set(geo,new Float32Array(vertices.length))
   const p=meshes.get(geo)
   if(!geo.boundingSphere)geo.computeBoundingSphere()
   const center=geo.boundingSphere.center,radius=geo.boundingSphere.radius
   for(let ins=0;ins<(obj.isInstancedMesh?obj.count:1);ins++){
    if(obj.isInstancedMesh){obj.getMatrixAt(ins,local);mv.multiplyMatrices(obj.matrixWorld,local)}else mv.copy(obj.matrixWorld)
    m.multiplyMatrices(proj,mv)
    const a=m.elements
    const cx=a[0]*center.x+a[4]*center.y+a[8]*center.z+a[12],cy=a[1]*center.x+a[5]*center.y+a[9]*center.z+a[13]
    if(Math.abs(cx)>1+radius*Math.hypot(a[0],a[4],a[8])||Math.abs(cy)>1+radius*Math.hypot(a[1],a[5],a[9]))continue
    normal.getNormalMatrix(mv)
    const b=normal.elements
    for(let i=0;i<vertices.length;i+=3){
     const x=vertices[i],y=vertices[i+1],z=vertices[i+2]
     p[i]=(1+a[0]*x+a[4]*y+a[8]*z+a[12])*W*.5
     p[i+1]=(1-a[1]*x-a[5]*y-a[9]*z-a[13])*H*.5
     p[i+2]=a[2]*x+a[6]*y+a[10]*z+a[14]
    }
    const total=idx?idx.length:vertices.length/3
    for(let j=0;j<total;j+=3){
     const A=idx?idx[j]*3:j*3,B=idx?idx[j+1]*3:A+3,C=idx?idx[j+2]*3:A+6
     const x=p[A],y=p[A+1],z=p[A+2],dx=p[B]-x,dy=p[B+1]-y,ex=p[C]-x,ey=p[C+1]-y
     const det=dx*ey-dy*ex
     if(det>=-.00001)continue
     const l=Math.max(0,Math.ceil(Math.min(x,p[B],p[C]))),r=Math.min(W-1,Math.floor(Math.max(x,p[B],p[C])))
     const top=Math.max(0,Math.ceil(Math.min(y,p[B+1],p[C+1]))),bottom=Math.min(H-1,Math.floor(Math.max(y,p[B+1],p[C+1])))
     if(r<l||bottom<top)continue
     const nx=normals[A]+normals[B]+normals[C],ny=normals[A+1]+normals[B+1]+normals[C+1],nz=normals[A+2]+normals[B+2]+normals[C+2]
     const X=b[0]*nx+b[3]*ny+b[6]*nz,Y=b[1]*nx+b[4]*ny+b[7]*nz,Z=b[2]*nx+b[5]*ny+b[8]*nz
     const len=Math.sqrt(X*X+Y*Y+Z*Z)||1
     const f=mat.isMeshBasicMaterial?1:.48+.23*Y/len+.63*Math.max(0,(-.43*X+.68*Y+.59*Z)/len)+.46*Math.max(0,(.66*X+.49*Y-.57*Z)/len)
     const v=f*2048
     const rgba=0xff000000|lut[c.b*v|0]<<16|lut[c.g*v|0]<<8|lut[c.r*v|0]
     const iz=p[B+2]-z,jz=p[C+2]-z,inv=1/det,du=ey*inv,dv=-dy*inv
     for(let yy=top;yy<=bottom;yy++){
      let u=((l-x)*ey-(yy-y)*ex)*inv,vv=((yy-y)*dx-(l-x)*dy)*inv
      for(let xx=l,q=yy*W+l;xx<=r;xx++,q++,u+=du,vv+=dv){
       if(u<-.0001||vv<-.0001||u+vv>1.0001)continue
       const zz=z+u*iz+vv*jz
       if(zz>=depth[q])continue
       if(texture){
        const alpha=1-u-vv,i0=A/3*2,i1=B/3*2,i2=C/3*2
        const S=uv[i0]*alpha+uv[i1]*u+uv[i2]*vv,T=uv[i0+1]*alpha+uv[i1+1]*u+uv[i2+1]*vv
        const o=((S*(texture.width-1)|0)+((1-T)*(texture.height-1)|0)*texture.width)*4
        const d=texture.data;if(d[o+3]===0)continue
        if(d[o+3]<255){
         const a=d[o+3]/255,base=colors[q],bg=(base>>>24)*(1-a)/255,f=a+bg
         const red=(a*d[o]+bg*(base&255))/f,green=(a*d[o+1]+bg*((base>>8)&255))/f,blue=(a*d[o+2]+bg*((base>>16)&255))/f
         colors[q]=(f*255+.499)<<24|blue<<16|green<<8|red|0
         continue
        }
        colors[q]=0xff000000|d[o+2]<<16|d[o+1]<<8|d[o]
       }else colors[q]=rgba
       depth[q]=zz
      }
     }
    }
   }
  }
  for(const o of obj.children)raster(o)
 }
 return {setPixelRatio(){},setSize:resize,render(scene,camera){
  if(!W)return
  scene.updateMatrixWorld(true);camera.updateMatrixWorld(true)
  view.copy(camera.matrixWorldInverse);proj.multiplyMatrices(camera.projectionMatrix,view)
  colors.fill(0);depth.fill(Infinity);overlay.length=0;raster(scene);overlay.sort((a,b)=>a.renderOrder-b.renderOrder);for(const o of overlay)raster(o,true);
  if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
  ctx.putImageData(buf,0,0)
 }}
}
