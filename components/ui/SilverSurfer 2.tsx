"use client";

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  type CSSProperties,
} from "react";
import {
  Camera,
  GLTFLoader,
  Program,
  Renderer,
  Transform,
  type OGLRenderingContext,
} from "ogl";

export interface SilverSurferHandle {
  setScrollProgress: (progress: number) => void;
  setPointer: (x: number, y: number) => void;
  resetPointer: () => void;
}

interface SilverSurferProps {
  className?: string;
  style?: CSSProperties;
}

const vertex = `
  precision highp float;

  attribute vec3 position;
  attribute vec3 normal;

  uniform mat3 normalMatrix;
  uniform mat4 modelViewMatrix;
  uniform mat4 projectionMatrix;

  varying vec3 vNormal;
  varying vec3 vViewPosition;

  void main() {
    vec4 viewPosition = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vViewPosition = viewPosition.xyz;
    gl_Position = projectionMatrix * viewPosition;
  }
`;

const fragment = `
  precision highp float;

  uniform vec3 uBaseColor;
  uniform float uEmissive;

  varying vec3 vNormal;
  varying vec3 vViewPosition;

  void main() {
    vec3 normal = normalize(vNormal);
    vec3 viewDirection = normalize(-vViewPosition);
    vec3 keyLight = normalize(vec3(-0.45, 0.7, 0.55));

    vec3 reflected = reflect(-viewDirection, normal);
    float sky = smoothstep(-0.45, 0.9, reflected.y);
    float horizon = exp(-abs(reflected.y + 0.08) * 9.0);
    float upperBand = smoothstep(0.18, 0.28, reflected.y) - smoothstep(0.48, 0.58, reflected.y);
    float lowerBand = smoothstep(-0.72, -0.58, reflected.y) - smoothstep(-0.38, -0.24, reflected.y);
    float sideLight = pow(max(reflected.x, 0.0), 5.0);

    vec3 environment = mix(vec3(0.018, 0.025, 0.04), vec3(0.62, 0.72, 0.86), sky);
    environment += horizon * vec3(0.9, 0.95, 1.0) * 0.72;
    environment += upperBand * vec3(0.48, 0.62, 0.82) * 0.34;
    environment += lowerBand * vec3(0.12, 0.18, 0.28) * 0.45;
    environment += sideLight * vec3(0.72, 0.86, 1.0) * 0.48;

    float fresnel = pow(1.0 - max(dot(normal, viewDirection), 0.0), 3.0);
    float shine = pow(max(dot(reflect(-keyLight, normal), viewDirection), 0.0), 96.0);
    float contour = 0.72 + max(dot(normal, keyLight), 0.0) * 0.28;

    vec3 silver = environment * contour;
    silver = mix(silver, uBaseColor, 0.12);
    silver += vec3(0.7, 0.82, 1.0) * fresnel * 0.42;
    silver += vec3(1.0) * shine * 1.15;
    silver = pow(max(silver, vec3(0.0)), vec3(0.82));
    vec3 color = mix(silver, vec3(0.92, 0.97, 1.0), uEmissive);

    gl_FragColor = vec4(color, 1.0);
  }
`;

const material = (
  gl: OGLRenderingContext,
  baseColor: [number, number, number],
  emissive = 0,
) =>
  new Program(gl, {
    vertex,
    fragment,
    uniforms: {
      uBaseColor: { value: baseColor },
      uEmissive: { value: emissive },
    },
    cullFace: null,
  });

const clamp = (value: number) => Math.min(1, Math.max(0, value));

const SilverSurfer = forwardRef<SilverSurferHandle, SilverSurferProps>(
  ({ className = "", style }, ref) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const motionRef = useRef({ scroll: 0, pointerX: 0, pointerY: 0 });

    useImperativeHandle(
      ref,
      () => ({
        setScrollProgress: (progress) => {
          motionRef.current.scroll = clamp(progress);
        },
        setPointer: (x, y) => {
          motionRef.current.pointerX = Math.min(1, Math.max(-1, x));
          motionRef.current.pointerY = Math.min(1, Math.max(-1, y));
        },
        resetPointer: () => {
          motionRef.current.pointerX = 0;
          motionRef.current.pointerY = 0;
        },
      }),
      [],
    );

    useEffect(() => {
      const container = containerRef.current;
      if (!container) return undefined;

      const renderer = new Renderer({
        alpha: true,
        antialias: true,
        dpr: Math.min(window.devicePixelRatio || 1, 2),
      });
      const gl = renderer.gl;
      gl.clearColor(0, 0, 0, 0);

      const canvas = gl.canvas;
      canvas.style.display = "block";
      canvas.style.width = "100%";
      canvas.style.height = "100%";
      container.appendChild(canvas);

      const camera = new Camera(gl, { fov: 32, near: 0.1, far: 100 });
      camera.position.set(0, 0.15, 5.4);
      camera.lookAt([0, 0.15, 0]);

      const scene = new Transform();
      const model = new Transform();
      model.position.set(0, -0.92, 0);
      model.scale.set(1.35);
      model.setParent(scene);

      let alive = true;
      let visible = true;
      let raf = 0;
      let loaded = false;
      let currentScroll = 0;
      let currentX = 0;
      let currentY = 0;

      const bodyMaterial = material(gl, [0.58, 0.64, 0.72]);
      const boardMaterial = material(gl, [0.38, 0.44, 0.52]);
      const eyeMaterial = material(gl, [0.9, 0.96, 1], 1);

      GLTFLoader.load(gl, "/models/silver_surfer.glb")
        .then((gltf) => {
          if (!alive) return;

          gltf.meshes.forEach((mesh) => {
            const program = mesh.name.includes("eyes")
              ? eyeMaterial
              : mesh.name.includes("board")
                ? boardMaterial
                : bodyMaterial;
            mesh.primitives.forEach((primitive) => {
              primitive.program = program;
            });
          });
          gltf.scene.forEach((node) => node.setParent(model));
          loaded = true;
        })
        .catch((error: unknown) => {
          console.error("SilverSurfer: failed to load the GLB model.", error);
        });

      const resize = () => {
        const width = Math.max(1, container.clientWidth);
        const height = Math.max(1, container.clientHeight);
        renderer.setSize(width, height);
        camera.perspective({ aspect: width / height });
      };

      const render = () => {
        raf = 0;
        if (!visible) return;

        const target = motionRef.current;
        currentScroll += (target.scroll - currentScroll) * 0.1;
        currentX += (target.pointerX - currentX) * 0.08;
        currentY += (target.pointerY - currentY) * 0.08;

        model.rotation.x = currentY * 0.12;
        model.rotation.y = -0.28 + currentScroll * Math.PI * 2 + currentX * 0.18;
        const scale = 1.2 + currentScroll * 0.22;
        model.scale.set(scale);

        if (loaded) renderer.render({ scene, camera });
        raf = requestAnimationFrame(render);
      };

      const resizeObserver = new ResizeObserver(resize);
      resizeObserver.observe(container);
      const intersectionObserver = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (visible && !raf) raf = requestAnimationFrame(render);
      });
      intersectionObserver.observe(container);

      resize();
      raf = requestAnimationFrame(render);

      return () => {
        alive = false;
        cancelAnimationFrame(raf);
        resizeObserver.disconnect();
        intersectionObserver.disconnect();
        if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
      };
    }, []);

    return (
      <div
        ref={containerRef}
        className={`h-full w-full ${className}`.trim()}
        style={style}
        aria-hidden="true"
      />
    );
  },
);

SilverSurfer.displayName = "SilverSurfer";

export default SilverSurfer;
