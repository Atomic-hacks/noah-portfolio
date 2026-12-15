"use client";

import { useEffect, useRef } from "react";
import { Mesh, Plane, Program, Renderer } from "ogl";

// Sweep a rippled cross-section along a closed trefoil. The two UV axes
// wrap, so the derivatives agree at both seams.
const vertex = `
attribute vec2 uv;
uniform float time;
uniform vec2 tilt;
varying vec3 normalV, point;
mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
vec3 path(float t){
  float r=.48+.19*cos(3.*t+time*.24);
  return vec3(r*cos(2.*t),r*sin(2.*t),.28*sin(3.*t+time*.24));
}
vec3 surface(vec2 p){
  float t=p.x, a=p.y;
  vec3 c=path(t);
  vec3 tangent=normalize(path(t+.002)-path(t-.002));
  vec3 side=normalize(cross(tangent,vec3(0.,0.,1.)));
  float twist=a+t*2.+.4*sin(t*3.+time);
  float radius=.193+.043*sin(3.*t+time*.68)+.024*cos(3.*twist)+.009*sin(5.*twist+t);
  vec3 q=c+radius*(side*cos(a)+cross(tangent,side)*sin(a));
  q.xy=rot(.39+time*.095)*q.xy;
  q.yz=rot(.28+tilt.y+.16*cos(time*.44))*q.yz;
  q.xz=rot(tilt.x+.24*sin(time*.37))*q.xz;
  return q;
}
void main(){
  vec2 p=uv*6.2831853, d=vec2(.003,0.);
  point=surface(p);
  normalV=normalize(cross(surface(p+d.yx)-surface(p-d.yx),surface(p+d)-surface(p-d)));
  gl_Position=vec4(point.xy*1.04,-point.z,1.);
}`;

const fragment = `
precision highp float;
varying vec3 normalV,point;
float strip(float d,float w){return 1.-smoothstep(w*.72,w,abs(d));}
void main(){
  vec3 n=normalize(normalV);
  vec3 r=reflect(normalize(vec3(point.xy*.31,-1.)),n);
  float y=r.y+.32*r.x+.25*sin(r.z*4.+point.x*3.);
  float light=.037+.37*pow(abs(r.z),5.);
  light+=.78*strip(y-.6,.31)+.48*strip(y+.83,.14)+.65*strip(y+.56,.018);
  light+=.85*strip(r.x+.3*r.y-.56,.075)*smoothstep(-.5,.7,r.z);
  light+=.36*strip(r.x+r.z*.3+.81,.14);
  light*=smoothstep(-.8,.12,point.z)*.82+.18;
  light+=.52*pow(1.-abs(n.z),3.);
  light*=.48+.52*smoothstep(.02,.36,abs(point.y));
  gl_FragColor=vec4(vec3(.91,.955,1.)*light+.06*light*light,1.);
}`;

export default function ChromeKnot() {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const box = host.current;
    if (!box) return;
    const canvas = document.createElement("canvas");
    if (!canvas.getContext("webgl2", { alpha: true, antialias: true })) return;
    const renderer = new Renderer({ canvas, alpha: true, antialias: true });
    const gl = renderer.gl;
    box.append(canvas);
    gl.clearColor(0, 0, 0, 0);
    const tilt = [0, 0],
      target = [0, 0];
    const uniforms = { time: { value: 0 }, tilt: { value: tilt } };
    const geometry = new Plane(gl, { widthSegments: 224, heightSegments: 56 });
    const program = new Program(gl, {
      vertex,
      fragment,
      uniforms,
      cullFace: null,
    });
    const scene = new Mesh(gl, { geometry, program });
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0,
      last = 0;
    function draw(now: number) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      uniforms.time.value += dt;
      for (let i = 0; i < 2; i++)
        tilt[i] += (target[i] - tilt[i]) * (1 - Math.exp(-6 * dt));
      renderer.render({ scene, frustumCull: false });
      if (!reduced.matches) frame = requestAnimationFrame(draw);
    }
    function resize() {
      cancelAnimationFrame(frame);
      const size = box?.clientWidth;
      if (!size) return;
      renderer.dpr = Math.min(devicePixelRatio, 1.6, 1050 / size);
      renderer.setSize(size, size);
      frame = requestAnimationFrame(draw);
    }
    function move(e: PointerEvent) {
      target[0] = (e.clientX / innerWidth - 0.5) * 1.45;
      target[1] = (e.clientY / innerHeight - 0.5) * 1.15;
    }
    const observer = new ResizeObserver(resize);
    observer.observe(box);
    reduced.addEventListener("change", resize);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerdown", move);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      reduced.removeEventListener("change", resize);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", move);
      geometry.remove();
      program.remove();
      canvas.remove();
    };
  }, []);
  return <div ref={host} aria-hidden className="knot" />;
}
