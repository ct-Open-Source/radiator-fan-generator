import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import type { MeshData } from '../geometry/mesh';
import type { AssemblyDescription } from '../solver/assembly';

/**
 * Three.js scene controller. It only DISPLAYS geometry produced by the generator
 * (same MeshData that is written to STL). Reference objects (fans, magnets, radiator
 * walls) are visual aids built here and are never part of any export.
 *
 * Rendering is on demand: nothing is drawn unless the camera, content or visibility
 * changed, so an idle page uses no GPU.
 *
 * Axes: X red, Y green, Z blue (same colors as the measurement diagrams).
 */

export class WebGLUnavailableError extends Error {}

export type ViewPreset = 'iso' | 'top' | 'front' | 'side';
export type Projection = 'perspective' | 'orthographic';

export interface ViewerContent {
  /** One mesh per distinct part key (identical modules share it). */
  moduleMeshes: Map<string, MeshData>;
  assembly: AssemblyDescription;
}

export interface Visibility {
  modules: boolean;
  fans: boolean;
  magnets: boolean;
  radiator: boolean;
  obstructions: boolean;
}

export interface ViewerCallbacks {
  onModuleSelected(moduleIndex: number | null): void;
  onContextLost(): void;
  onContextRestored(): void;
}

const COLORS = {
  moduleA: 0x4f7cac,
  moduleB: 0x6a93c0,
  selected: 0xe08a1e,
  stale: 0x9aa5b1,
  edge: 0x1d2b3a,
  fan: 0x6b7280,
  magnet: 0x2b2f36,
  cover: 0xd7dde5,
  radiator: 0xb8c4d0,
  obstruction: 0xc0392b,
  background: 0xf3f5f8,
} as const;

export class SceneController {
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private readonly perspective = new THREE.PerspectiveCamera(40, 1, 1, 20000);
  private readonly orthographic = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 20000);
  private camera: THREE.PerspectiveCamera | THREE.OrthographicCamera = this.perspective;
  private controls: OrbitControls;
  private readonly content = new THREE.Group();
  private readonly moduleGroup = new THREE.Group();
  private readonly fanGroup = new THREE.Group();
  private readonly magnetGroup = new THREE.Group();
  private readonly radiatorGroup = new THREE.Group();
  private readonly obstructionGroup = new THREE.Group();
  private sectionPlane: THREE.Plane | null = null;
  private readonly resizeObserver: ResizeObserver;
  private frame = 0;
  private disposed = false;
  private assembly: AssemblyDescription | null = null;
  private explode = 0;
  private stale = false;
  private selected: number | null = null;
  private moduleObjects: Array<{ index: number; mesh: THREE.Mesh; base: number }> = [];
  private downAt: { x: number; y: number } | null = null;
  private projection: Projection = 'perspective';

  constructor(
    private readonly container: HTMLElement,
    private readonly callbacks: ViewerCallbacks,
  ) {
    try {
      this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    } catch (error) {
      throw new WebGLUnavailableError(error instanceof Error ? error.message : 'WebGL unavailable');
    }
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setClearColor(COLORS.background);
    const canvas = this.renderer.domElement;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.touchAction = 'none';
    // The labelled container and the text summary describe the model; the canvas itself
    // is not operable by assistive technology, so it is hidden from it.
    canvas.setAttribute('aria-hidden', 'true');
    container.appendChild(canvas);

    this.perspective.up.set(0, 0, 1);
    this.orthographic.up.set(0, 0, 1);
    this.scene.add(new THREE.HemisphereLight(0xffffff, 0x8a96a3, 1.7));
    const sun = new THREE.DirectionalLight(0xffffff, 1.6);
    sun.position.set(-300, -500, 800);
    this.scene.add(sun);
    this.scene.add(this.content);
    this.content.add(
      this.moduleGroup,
      this.fanGroup,
      this.magnetGroup,
      this.radiatorGroup,
      this.obstructionGroup,
    );
    this.renderer.localClippingEnabled = true;

    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.enableDamping = false; // damping would need a continuous render loop
    this.controls.addEventListener('change', this.requestRender);

    canvas.addEventListener('webglcontextlost', this.onContextLost);
    canvas.addEventListener('webglcontextrestored', this.onContextRestored);
    canvas.addEventListener('pointerdown', this.onPointerDown);
    canvas.addEventListener('pointerup', this.onPointerUp);

    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(container);
    this.resize();
  }

  // ---- public API ---------------------------------------------------------------

  setContent(content: ViewerContent | null): void {
    this.clearGroup(this.moduleGroup);
    this.clearGroup(this.fanGroup);
    this.clearGroup(this.magnetGroup);
    this.clearGroup(this.radiatorGroup);
    this.clearGroup(this.obstructionGroup);
    this.moduleObjects = [];
    this.assembly = content?.assembly ?? null;
    if (!content) {
      this.requestRender();
      return;
    }
    const geometries = new Map<string, THREE.BufferGeometry>();
    for (const [key, mesh] of content.moduleMeshes) geometries.set(key, toGeometry(mesh));

    for (const placement of content.assembly.placements) {
      const geometry = geometries.get(placement.partKey);
      if (!geometry) continue;
      const base = placement.moduleIndex % 2 === 0 ? COLORS.moduleA : COLORS.moduleB;
      const material = new THREE.MeshStandardMaterial({
        color: base,
        flatShading: true,
        roughness: 0.65,
        metalness: 0.05,
      });
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(...placement.offsetMm);
      mesh.userData['moduleIndex'] = placement.moduleIndex;
      const edges = new THREE.LineSegments(
        new THREE.EdgesGeometry(geometry, 35),
        new THREE.LineBasicMaterial({ color: COLORS.edge, transparent: true, opacity: 0.35 }),
      );
      mesh.add(edges);
      this.moduleGroup.add(mesh);
      this.moduleObjects.push({ index: placement.moduleIndex, mesh, base });
    }
    this.buildReferences(content.assembly);
    this.applySection();
    this.applyStyle();
    this.applyExplode();
    this.fit();
  }

  setVisibility(v: Visibility): void {
    this.moduleGroup.visible = v.modules;
    this.fanGroup.visible = v.fans;
    this.magnetGroup.visible = v.magnets;
    this.radiatorGroup.visible = v.radiator;
    this.obstructionGroup.visible = v.obstructions;
    this.requestRender();
  }

  /** Dim the model while a newer configuration is being generated. */
  setStale(stale: boolean): void {
    this.stale = stale;
    this.applyStyle();
  }

  /** Cut the model at mid depth (Y) so the inside of the modules and the fans can be inspected. */
  setSection(enabled: boolean): void {
    this.sectionOn = enabled;
    this.applySection();
  }

  private sectionOn = false;

  private applySection(): void {
    const y = (this.assembly?.radiatorOpeningMm.y ?? 0) / 2;
    this.sectionPlane = this.sectionOn ? new THREE.Plane(new THREE.Vector3(0, 1, 0), -y) : null;
    const planes = this.sectionPlane ? [this.sectionPlane] : [];
    for (const group of [this.moduleGroup, this.fanGroup, this.magnetGroup]) {
      group.traverse((object) => {
        const material = (object as THREE.Mesh).material;
        const list = Array.isArray(material) ? material : material ? [material] : [];
        for (const m of list) {
          m.clippingPlanes = planes;
          m.side = this.sectionOn ? THREE.DoubleSide : THREE.FrontSide;
          m.needsUpdate = true;
        }
      });
    }
    this.requestRender();
  }

  setExplode(amount: number): void {
    this.explode = Math.max(0, Math.min(1, amount));
    this.applyExplode();
  }

  selectModule(index: number | null): void {
    this.selected = index;
    this.applyStyle();
  }

  setProjection(projection: Projection): void {
    if (projection === this.projection) return;
    this.projection = projection;
    const from = this.camera;
    this.camera = projection === 'perspective' ? this.perspective : this.orthographic;
    this.camera.position.copy(from.position);
    this.camera.quaternion.copy(from.quaternion);
    this.controls.dispose();
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = false;
    this.controls.target.copy(this.targetPoint());
    this.controls.addEventListener('change', this.requestRender);
    this.resize();
    this.fit(false);
  }

  setView(view: ViewPreset): void {
    const bounds = this.bounds();
    const center = bounds.getCenter(new THREE.Vector3());
    const size = bounds.getSize(new THREE.Vector3());
    const distance = Math.max(size.x, size.y, size.z) * 1.6 + 50;
    const dir: Record<ViewPreset, THREE.Vector3> = {
      iso: new THREE.Vector3(-0.6, -1, 0.75),
      top: new THREE.Vector3(0, -0.0001, 1),
      front: new THREE.Vector3(0, -1, 0),
      side: new THREE.Vector3(1, 0, 0),
    };
    this.camera.position.copy(center).addScaledVector(dir[view].normalize(), distance);
    this.controls.target.copy(center);
    this.camera.lookAt(center);
    this.fit(false);
  }

  /** Fit the whole assembly into the view. */
  fit(keepDirection = true): void {
    const bounds = this.bounds();
    if (bounds.isEmpty()) return;
    const center = bounds.getCenter(new THREE.Vector3());
    const size = bounds.getSize(new THREE.Vector3());
    const radius = Math.max(size.length() / 2, 10);
    const direction = keepDirection
      ? this.camera.position.clone().sub(this.controls.target)
      : this.camera.position.clone().sub(center);
    if (direction.lengthSq() < 1e-6) direction.set(-0.6, -1, 0.75);
    direction.normalize();
    const fov = (this.perspective.fov * Math.PI) / 180;
    const distance = (radius / Math.sin(fov / 2)) * 0.95;
    this.camera.position.copy(center).addScaledVector(direction, distance);
    this.controls.target.copy(center);
    if (this.camera instanceof THREE.OrthographicCamera) {
      this.updateOrthographicFrustum(radius * 1.05);
    }
    this.camera.near = Math.max(0.5, distance - radius * 3);
    this.camera.far = distance + radius * 4;
    this.camera.updateProjectionMatrix();
    this.controls.update();
    this.requestRender();
  }

  resetCamera(): void {
    this.setView('iso');
  }

  dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.frame);
    this.resizeObserver.disconnect();
    const canvas = this.renderer.domElement;
    canvas.removeEventListener('webglcontextlost', this.onContextLost);
    canvas.removeEventListener('webglcontextrestored', this.onContextRestored);
    canvas.removeEventListener('pointerdown', this.onPointerDown);
    canvas.removeEventListener('pointerup', this.onPointerUp);
    this.controls.dispose();
    this.setContent(null);
    this.renderer.dispose();
    canvas.remove();
  }

  // ---- internals ----------------------------------------------------------------

  private requestRender = (): void => {
    if (this.disposed || this.frame) return;
    this.frame = requestAnimationFrame(() => {
      this.frame = 0;
      if (this.disposed) return;
      this.renderer.render(this.scene, this.camera);
    });
  };

  private resize(): void {
    const { clientWidth: w, clientHeight: h } = this.container;
    if (w === 0 || h === 0) return;
    this.renderer.setSize(w, h, false);
    this.perspective.aspect = w / h;
    this.perspective.updateProjectionMatrix();
    if (this.camera instanceof THREE.OrthographicCamera) {
      const half = (this.orthographic.top - this.orthographic.bottom) / 2 || 100;
      this.updateOrthographicFrustum(half);
    }
    this.requestRender();
  }

  private updateOrthographicFrustum(halfHeight: number): void {
    const aspect = this.container.clientWidth / Math.max(1, this.container.clientHeight);
    this.orthographic.left = -halfHeight * aspect;
    this.orthographic.right = halfHeight * aspect;
    this.orthographic.top = halfHeight;
    this.orthographic.bottom = -halfHeight;
    this.orthographic.updateProjectionMatrix();
  }

  private targetPoint(): THREE.Vector3 {
    const bounds = this.bounds();
    return bounds.isEmpty() ? new THREE.Vector3() : bounds.getCenter(new THREE.Vector3());
  }

  private bounds(): THREE.Box3 {
    const box = new THREE.Box3();
    if (this.moduleGroup.children.length) box.expandByObject(this.moduleGroup);
    if (this.assembly) {
      const r = this.assembly.radiatorOpeningMm;
      box.expandByPoint(new THREE.Vector3(0, 0, 0));
      box.expandByPoint(new THREE.Vector3(r.x, r.y, r.z));
    }
    return box;
  }

  private applyStyle(): void {
    for (const { index, mesh, base } of this.moduleObjects) {
      const material = mesh.material as THREE.MeshStandardMaterial;
      material.color.setHex(
        this.selected === index ? COLORS.selected : this.stale ? COLORS.stale : base,
      );
      material.opacity = this.stale ? 0.6 : 1;
      material.transparent = this.stale;
    }
    this.requestRender();
  }

  private applyExplode(): void {
    const f = this.explode;
    this.fanGroup.position.z = -f * 40;
    for (const child of this.magnetGroup.children) {
      const dir = child.userData['outward'] as number | undefined;
      const base = child.userData['base'] as number | undefined;
      const axis = child.userData['axis'] as 'y' | 'z' | undefined;
      if (dir !== undefined && base !== undefined && axis)
        child.position[axis] = base + dir * f * 30;
    }
    this.requestRender();
  }

  private buildReferences(assembly: AssemblyDescription): void {
    // Fans: square body with the circular bore, translucent.
    const fanMaterial = new THREE.MeshStandardMaterial({
      color: COLORS.fan,
      transparent: true,
      opacity: 0.45,
      roughness: 0.8,
    });
    const ghostMaterial = new THREE.MeshStandardMaterial({
      color: COLORS.fan,
      transparent: true,
      opacity: 0.12,
      roughness: 0.8,
    });
    for (const fan of assembly.fans) {
      const s = fan.sizeMm / 2;
      const shape = new THREE.Shape();
      shape.moveTo(-s, -s);
      shape.lineTo(s, -s);
      shape.lineTo(s, s);
      shape.lineTo(-s, s);
      shape.closePath();
      const hole = new THREE.Path();
      hole.absarc(0, 0, s * 0.93, 0, Math.PI * 2, true);
      shape.holes.push(hole);
      const geometry = new THREE.ExtrudeGeometry(shape, {
        depth: fan.thicknessMm,
        bevelEnabled: false,
      });
      const mesh = new THREE.Mesh(geometry, fan.installed ? fanMaterial : ghostMaterial);
      mesh.position.set(fan.centerMm[0], fan.centerMm[1], fan.centerMm[2] - fan.thicknessMm / 2);
      this.fanGroup.add(mesh);
    }
    // Magnets and covers: short cylinders with their axis along Y.
    const magnetMaterial = new THREE.MeshStandardMaterial({
      color: COLORS.magnet,
      metalness: 0.6,
      roughness: 0.4,
    });
    const coverMaterial = new THREE.MeshStandardMaterial({ color: COLORS.cover, roughness: 0.7 });
    const place = (
      ref: {
        diameterMm: number;
        thicknessMm: number;
        centerMm: [number, number, number];
        axis: [number, number, number];
      },
      material: THREE.Material,
    ): void => {
      const geometry = new THREE.CylinderGeometry(
        ref.diameterMm / 2,
        ref.diameterMm / 2,
        ref.thicknessMm,
        48,
      );
      const mesh = new THREE.Mesh(geometry, material); // CylinderGeometry axis is +Y
      const alongZ = Math.abs(ref.axis[2]) > 0.5;
      if (alongZ) mesh.rotation.x = Math.PI / 2;
      mesh.position.set(...ref.centerMm);
      const axis = alongZ ? 'z' : 'y';
      const middle = alongZ ? assembly.radiatorOpeningMm.z / 2 : assembly.radiatorOpeningMm.y / 2;
      mesh.userData['axis'] = axis;
      mesh.userData['base'] = ref.centerMm[alongZ ? 2 : 1];
      mesh.userData['outward'] = ref.centerMm[alongZ ? 2 : 1] < middle ? -1 : 1;
      this.magnetGroup.add(mesh);
    };
    for (const m of assembly.magnets) place(m, magnetMaterial);
    for (const c of assembly.covers) place(c, coverMaterial);

    // Radiator: two translucent side walls and an outline of the clear opening.
    const { x, y, z } = assembly.radiatorOpeningMm;
    const wallMaterial = new THREE.MeshBasicMaterial({
      color: COLORS.radiator,
      transparent: true,
      opacity: 0.18,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    for (const wallY of [0, y]) {
      const wall = new THREE.Mesh(new THREE.PlaneGeometry(x, z), wallMaterial);
      wall.rotation.x = Math.PI / 2;
      wall.position.set(x / 2, wallY, z / 2);
      this.radiatorGroup.add(wall);
    }
    const outline = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(x, y, z)),
      new THREE.LineBasicMaterial({ color: 0x6b7a8a }),
    );
    outline.position.set(x / 2, y / 2, z / 2);
    this.radiatorGroup.add(outline);
    const obstructionMaterial = new THREE.MeshStandardMaterial({
      color: COLORS.obstruction,
      transparent: true,
      opacity: 0.35,
      roughness: 0.9,
    });
    for (const o of assembly.obstructions) {
      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(o.widthMm, o.depthMm, o.heightMm),
        obstructionMaterial,
      );
      mesh.position.set(
        o.xStartMm + o.widthMm / 2,
        o.yStartMm + o.depthMm / 2,
        o.zStartMm + o.heightMm / 2,
      );
      this.obstructionGroup.add(mesh);
    }
    const axes = new THREE.AxesHelper(Math.min(60, x / 4));
    this.radiatorGroup.add(axes);
  }

  private clearGroup(group: THREE.Group): void {
    for (const child of [...group.children]) {
      group.remove(child);
      child.traverse((object) => {
        const disposable = object as THREE.Mesh;
        disposable.geometry?.dispose();
        const material = disposable.material;
        if (Array.isArray(material)) material.forEach((m) => m.dispose());
        else material?.dispose();
      });
    }
  }

  private onContextLost = (event: Event): void => {
    event.preventDefault(); // required so the browser may restore the context
    this.callbacks.onContextLost();
  };

  private onContextRestored = (): void => {
    this.requestRender();
    this.callbacks.onContextRestored();
  };

  private onPointerDown = (event: PointerEvent): void => {
    this.downAt = { x: event.clientX, y: event.clientY };
  };

  private onPointerUp = (event: PointerEvent): void => {
    const start = this.downAt;
    this.downAt = null;
    if (!start || Math.hypot(event.clientX - start.x, event.clientY - start.y) > 4) return; // a drag
    const rect = this.renderer.domElement.getBoundingClientRect();
    const pointer = new THREE.Vector2(
      ((event.clientX - rect.left) / rect.width) * 2 - 1,
      -((event.clientY - rect.top) / rect.height) * 2 + 1,
    );
    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(pointer, this.camera);
    const hits = raycaster.intersectObjects(
      this.moduleObjects.map((o) => o.mesh),
      false,
    );
    const first = hits[0]?.object;
    const index = first ? (first.userData['moduleIndex'] as number) : null;
    this.callbacks.onModuleSelected(index);
  };
}

function toGeometry(mesh: MeshData): THREE.BufferGeometry {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(mesh.positions.slice(), 3));
  geometry.setIndex(new THREE.BufferAttribute(mesh.indices.slice(), 1));
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();
  return geometry;
}
