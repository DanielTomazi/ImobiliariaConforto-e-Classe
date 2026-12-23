import {
  ACESFilmicToneMapping,
  BoxGeometry,
  BufferGeometry,
  CatmullRomCurve3,
  Color,
  ConeGeometry,
  CylinderGeometry,
  DirectionalLight,
  DoubleSide,
  ExtrudeGeometry,
  Float32BufferAttribute,
  Group,
  HemisphereLight,
  IcosahedronGeometry,
  Material,
  MathUtils,
  Mesh,
  MeshStandardMaterial,
  PCFShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  PointLight,
  Scene,
  Shape,
  TubeGeometry,
  Vector3,
  WebGLRenderer,
} from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const smooth = MathUtils.smoothstep;

/** Maquete 3D procedural: toda a casa é gerada por código, sem arquivos de modelo. */
export class HouseScene {
  private readonly renderer: WebGLRenderer;
  private readonly scene = new Scene();
  private readonly camera = new PerspectiveCamera(26, 1, 1, 120);
  private readonly controls: OrbitControls;
  private readonly sun = new DirectionalLight('#ffffff', 3);
  private readonly ambient = new HemisphereLight('#cfe6ff', '#6d7f4a', 1);
  private readonly lamps: PointLight[] = [];
  private readonly resizer: ResizeObserver;
  private readonly watcher: IntersectionObserver;

  private readonly glass = this.material('#26364f', 0.08, 0.5);
  private readonly bulb = this.material('#fff1dc', 0.6);
  private readonly water = this.material('#2f9fe0', 0.05, 0.1);
  private readonly wall = this.material('#f4f1ee', 0.9);
  private readonly stone = this.material('#b9a99a', 0.95);
  private readonly wood = this.material('#b9713f', 0.75);
  private readonly tile = this.material('#d9693a', 0.8);
  private readonly dark = this.material('#33283f', 0.6);
  private readonly leaf = this.material('#4f8a45', 0.95);
  private readonly leafLight = this.material('#76a64f', 0.95);
  private readonly concrete = this.material('#dcd7d6', 0.95);

  private frame = 0;
  private visible = true;

  constructor(
    private readonly host: HTMLElement,
    private readonly reducedMotion: boolean,
  ) {
    this.renderer = new WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = PCFShadowMap;
    this.renderer.toneMapping = ACESFilmicToneMapping;
    host.append(this.renderer.domElement);

    const pmrem = new PMREMGenerator(this.renderer);
    const room = new RoomEnvironment();
    this.scene.environment = pmrem.fromScene(room, 0.04).texture;
    room.dispose();
    pmrem.dispose();

    this.build();
    this.light();

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableZoom = false;
    this.controls.enablePan = false;
    this.controls.enableDamping = !reducedMotion;
    this.controls.minPolarAngle = 0.85;
    this.controls.maxPolarAngle = 1.42;
    this.controls.target.set(0, 2, 0);
    // Mantém a rolagem vertical da página em telas de toque.
    this.renderer.domElement.style.touchAction = 'pan-y';
    this.controls.addEventListener('change', this.request);

    this.resizer = new ResizeObserver(() => this.resize());
    this.resizer.observe(host);
    this.watcher = new IntersectionObserver(([entry]) => {
      this.visible = entry.isIntersecting;
      this.request();
    });
    this.watcher.observe(host);
    this.resize();
  }

  /** Atualiza sol, sombras e luzes internas para o horário indicado. */
  setHour(hour: number): void {
    const day = smooth(hour, 5.4, 7.5) * (1 - smooth(hour, 16.8, 18.6));
    const golden = 1 - Math.min(1, Math.abs(hour - (hour < 12 ? 6.6 : 17.2)) / 2.4);
    const angle = MathUtils.clamp((hour - 5) / 14, 0, 1) * Math.PI;
    const moon = hour > 18.6 || hour < 5.4;

    if (moon) this.sun.position.set(-10, 16, 12);
    else this.sun.position.set(-Math.cos(angle) * 20, Math.sin(angle) * 17 + 2.5, 11);

    this.sun.color
      .set(moon ? '#8fa4ff' : '#fff6ea')
      .lerp(new Color('#ff9a5c'), moon ? 0 : Math.max(0, golden) * 0.8);
    this.sun.intensity = moon ? 0.7 : 0.5 + day * 2.9;
    this.ambient.color.set('#7a72c8').lerp(new Color('#d6e9ff'), day);
    this.ambient.intensity = 0.55 + day * 0.95;
    this.scene.environmentIntensity = 0.12 + day * 0.33;

    const glow = 1 - day;
    this.glass.emissive.set('#ffb066');
    this.glass.emissiveIntensity = glow * 1.35;
    this.bulb.emissive.set('#ffd9a0');
    this.bulb.emissiveIntensity = glow * 2.4;
    this.water.emissive.set('#1aa5ff');
    this.water.emissiveIntensity = glow * 0.55;
    this.lamps.forEach((lamp) => (lamp.intensity = glow * (lamp.userData['power'] as number)));
    this.request();
  }

  dispose(): void {
    cancelAnimationFrame(this.frame);
    this.resizer.disconnect();
    this.watcher.disconnect();
    this.controls.dispose();
    this.scene.traverse((object) => {
      if (object instanceof Mesh) {
        (object.geometry as BufferGeometry).dispose();
        (object.material as Material).dispose();
      }
    });
    this.scene.environment?.dispose();
    this.sun.dispose();
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }

  /** Desenha apenas quando algo muda, para poupar bateria. */
  private readonly request = (): void => {
    if (!this.frame && this.visible) this.frame = requestAnimationFrame(this.render);
  };

  private readonly render = (): void => {
    this.frame = 0;
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  };

  private resize(): void {
    const { clientWidth: width, clientHeight: height } = this.host;
    if (!width || !height) return;
    const wide = width > 940;
    const aspect = width / height;
    this.camera.aspect = aspect;

    // Afasta a câmera o suficiente para a maquete caber na largura disponível.
    const share = wide ? 0.54 : 0.98;
    const half = Math.tan(MathUtils.degToRad(this.camera.fov / 2)) * aspect * share;
    const distance = Math.max(wide ? 33 : 38, 11.6 / half);
    const direction = this.camera.position.lengthSq()
      ? this.camera.position.clone().sub(this.controls.target).normalize()
      : new Vector3(0.52, 0.4, 0.86).normalize();
    this.camera.position.copy(this.controls.target).addScaledVector(direction, distance);

    if (wide)
      this.camera.setViewOffset(width, height, -width * 0.225, -height * 0.04, width, height);
    else this.camera.setViewOffset(width, height, 0, height * 0.06, width, height);
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
    this.controls.update();
    this.render();
  }

  private material(color: string, roughness: number, metalness = 0): MeshStandardMaterial {
    return new MeshStandardMaterial({ color, roughness, metalness });
  }

  private add(
    geometry: BufferGeometry,
    material: Material,
    x: number,
    y: number,
    z: number,
    parent: Group | Scene = this.scene,
  ): Mesh {
    const mesh = new Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  /** Caixa posicionada pela base, com largura, altura e profundidade. */
  private box(
    size: [number, number, number],
    at: [number, number, number],
    material: Material,
  ): Mesh {
    return this.add(new BoxGeometry(...size), material, at[0], at[1] + size[1] / 2, at[2]);
  }

  private light(): void {
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.normalBias = 0.04;
    Object.assign(this.sun.shadow.camera, {
      left: -14,
      right: 14,
      top: 13,
      bottom: -13,
      near: 1,
      far: 60,
    });
    this.scene.add(this.sun, this.ambient);

    const lamps: [number, number, number, number, string][] = [
      [-2.2, 1.6, 2.1, 26, '#ffb26b'],
      [2.2, 4.3, 3.2, 18, '#ffb26b'],
      [-3.6, 0.7, 5, 14, '#3fb4ff'],
    ];
    for (const [x, y, z, power, color] of lamps) {
      const lamp = new PointLight(color, 0, 10, 1.8);
      lamp.position.set(x, y, z);
      lamp.userData['power'] = power;
      this.lamps.push(lamp);
      this.scene.add(lamp);
    }
  }

  private build(): void {
    this.terrain();
    this.house();
    this.poolArea();
    this.garden();
  }

  private terrain(): void {
    this.box([21, 0.7, 15.4], [0, -0.75, 0.4], this.dark);
    this.box([20.4, 0.12, 14.8], [0, -0.1, 0.4], this.leafLight);
    // Acesso da garagem e caminho de pedras.
    this.box([3.3, 0.05, 6.4], [5.6, 0.02, 4.5], this.concrete);
    for (let i = 0; i < 6; i++)
      this.box([1.5, 0.06, 0.62], [1.9, 0.02, 2.6 + i * 0.92], this.concrete);
  }

  private house(): void {
    // Térreo.
    this.box([11.2, 0.18, 6.6], [1.2, 0, -1.7], this.concrete);
    this.box([10.4, 2.6, 5.2], [1.4, 0.18, -2.1], this.wall);
    this.box([1.2, 2.7, 5.5], [-3.7, 0.18, -2], this.stone);
    this.window(-1, 1.42, 0.53, 3.9, 2.2, 4);
    this.window(1.95, 1.3, 0.53, 1.1, 2.05, 1, this.wood);
    // Portão da garagem em ripas.
    for (let i = 0; i < 8; i++) this.box([2.8, 0.24, 0.1], [5.1, 0.24 + i * 0.28, 0.55], this.wood);

    // Laje em balanço e terraço.
    this.box([11.8, 0.26, 7.4], [1.3, 2.78, -1.3], this.wall);
    this.box([0.18, 2.6, 0.18], [-4.2, 0.18, 2.1], this.dark);
    this.box([0.18, 2.6, 0.18], [0.4, 0.18, 2.1], this.dark);

    // Pavimento superior com empena, como no telhado do logotipo.
    this.box([6.4, 2.2, 5.6], [3.1, 3.04, -1.7], this.wall);
    const gable = new Shape();
    gable.moveTo(-3.2, 0);
    gable.lineTo(3.2, 0);
    gable.lineTo(0, 1.9);
    this.add(
      new ExtrudeGeometry(gable, { depth: 5.6, bevelEnabled: false }),
      this.wall,
      3.1,
      5.24,
      -4.5,
    );

    const roof = new Shape();
    roof.moveTo(-3.85, -0.38);
    roof.lineTo(0, 1.9);
    roof.lineTo(3.85, -0.38);
    roof.lineTo(3.85, -0.06);
    roof.lineTo(0, 2.24);
    roof.lineTo(-3.85, -0.06);
    this.add(
      new ExtrudeGeometry(roof, { depth: 7, bevelEnabled: false }),
      this.tile,
      3.1,
      5.26,
      -5.1,
    );
    this.box([0.75, 2.1, 0.75], [5, 5.5, -2.9], this.stone);
    this.box([0.95, 0.18, 0.95], [5, 7.6, -2.9], this.dark);

    this.window(3.1, 4.25, 1.13, 4.6, 1.8, 4);
    this.window(3.1, 5.9, 1.13, 1.1, 0.7, 1);
    const side = this.window(6.33, 4.2, -1.8, 2.2, 1.2, 2);
    side.rotation.y = Math.PI / 2;

    // Guarda-corpo do terraço.
    const rail = new MeshStandardMaterial({
      color: '#cfe4f5',
      transparent: true,
      opacity: 0.38,
      roughness: 0.05,
    });
    for (const [w, x, z, turn] of [
      [4.6, -2.2, 2.25, 0],
      [6.3, -4.5, -0.9, 1],
    ] as const) {
      const pane = this.add(new BoxGeometry(w, 0.8, 0.05), rail, x, 3.48, z);
      pane.castShadow = false;
      if (turn) pane.rotation.y = Math.PI / 2;
      const bar = this.add(new BoxGeometry(w, 0.05, 0.08), this.dark, x, 3.9, z);
      if (turn) bar.rotation.y = Math.PI / 2;
    }
    // Banco e vaso no terraço.
    this.box([2, 0.4, 0.8], [-2.4, 3.04, -1.6], this.wood);
    this.add(new IcosahedronGeometry(0.5, 2), this.leaf, -3.8, 3.5, -3.4);
  }

  /** Esquadria com vidro e montantes, centrada no ponto informado. */
  private window(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    panes: number,
    fill: Material = this.glass,
  ): Group {
    const group = new Group();
    group.position.set(x, y, z);
    this.add(new BoxGeometry(w, h, 0.08), fill, 0, 0, 0, group);
    for (const edge of [-1, 1])
      this.add(new BoxGeometry(w + 0.1, 0.09, 0.14), this.dark, 0, (edge * h) / 2, 0.02, group);
    for (let i = 0; i <= panes; i++) {
      this.add(new BoxGeometry(0.07, h, 0.14), this.dark, -w / 2 + (w / panes) * i, 0, 0.02, group);
    }
    this.scene.add(group);
    return group;
  }

  private poolArea(): void {
    // Deck em tábuas e piscina com borda.
    for (let i = 0; i < 15; i++)
      this.box([0.42, 0.1, 1.5], [-6.9 + i * 0.46, 0.02, 2.5], this.wood);
    this.box([7, 0.16, 3.6], [-3.7, 0, 5.1], this.concrete);
    this.box([6.2, 0.05, 2.8], [-3.7, 0.13, 5.1], this.water).castShadow = false;

    for (const x of [-6.3, -5]) {
      this.box([0.66, 0.16, 1.2], [x, 0.24, 2.5], this.wall);
      const back = this.box([0.66, 0.12, 0.65], [x, 0.42, 1.85], this.wall);
      back.rotation.x = 0.7;
    }
    this.add(new CylinderGeometry(0.035, 0.035, 2.2, 8), this.dark, -5.65, 1.2, 2.2);
    this.add(new ConeGeometry(1.25, 0.5, 8), this.material('#ffb286', 0.9), -5.65, 2.4, 2.2);
  }

  private garden(): void {
    this.tree(-8.2, -3.6, 1.35);
    this.tree(-6.2, -5.2, 1);
    this.tree(8.7, -4.6, 1.2);
    this.palm(-8.6, 0.8, 4.4, 0.3);
    this.palm(8.9, 0.2, 5, 2.2);
    this.palm(-9, 6.2, 3.5, 4);

    for (let i = 0; i < 7; i++)
      this.add(
        new IcosahedronGeometry(0.42, 2),
        i % 2 ? this.leaf : this.leafLight,
        8.6,
        0.3,
        2 + i * 0.78,
      );
    this.box([9, 0.75, 0.6], [2.2, 0, -6.2], this.leaf);
    for (const x of [3, 0.2]) this.add(new IcosahedronGeometry(0.42, 2), this.leaf, x, 0.4, 1.35);

    // Balizadores do caminho.
    for (const [x, z] of [
      [2.95, 3.4],
      [2.95, 5.2],
      [2.95, 7],
      [-7.6, 4],
      [-7.6, 6.4],
    ]) {
      this.box([0.12, 0.4, 0.12], [x, 0, z], this.dark);
      this.box([0.15, 0.13, 0.15], [x, 0.4, z], this.bulb);
    }
  }

  private tree(x: number, z: number, scale: number): void {
    const tree = new Group();
    tree.position.set(x, 0, z);
    tree.scale.setScalar(scale);
    this.add(new CylinderGeometry(0.12, 0.2, 2, 8), this.wood, 0, 1, 0, tree);
    this.add(new IcosahedronGeometry(1.15, 3), this.leaf, 0, 2.7, 0, tree);
    this.add(new IcosahedronGeometry(0.8, 3), this.leafLight, 0.75, 2.3, 0.4, tree);
    this.add(new IcosahedronGeometry(0.75, 3), this.leaf, -0.7, 2.25, 0.35, tree);
    this.scene.add(tree);
  }

  private palm(x: number, z: number, height: number, turn: number): void {
    const palm = new Group();
    palm.position.set(x, 0, z);
    palm.rotation.y = turn;
    const trunk = new CatmullRomCurve3([
      new Vector3(0, 0, 0),
      new Vector3(0.12, height * 0.5, 0),
      new Vector3(0.5, height, 0),
    ]);
    this.add(new TubeGeometry(trunk, 12, 0.11, 8), this.stone, 0, 0, 0, palm);

    const material = this.leaf.clone();
    material.side = DoubleSide;
    for (let i = 0; i < 9; i++) {
      const frond = this.add(this.frond(1.9), material, 0.5, height, 0, palm);
      frond.rotation.y = (i / 9) * Math.PI * 2;
    }
    this.scene.add(palm);
  }

  /** Folha de palmeira: um plano afinado e curvado para baixo. */
  private frond(length: number): BufferGeometry {
    const geometry = new PlaneGeometry(length, 0.55, 8, 2);
    const position = geometry.getAttribute('position');
    const points: number[] = [];
    for (let i = 0; i < position.count; i++) {
      const t = position.getX(i) / length + 0.5;
      const side = position.getY(i) * Math.sin(Math.PI * Math.min(1, t * 0.86 + 0.14));
      points.push(t * length * 0.95, 0.75 * t - 1.6 * t * t - Math.abs(side) * 0.5, side);
    }
    geometry.setAttribute('position', new Float32BufferAttribute(points, 3));
    geometry.computeVertexNormals();
    return geometry;
  }
}
