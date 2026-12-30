import { cue } from "./audio";
import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { ribbonPrint, polishedSteel } from "./print";

export function mountPass(host, button, front, back, onFlip) {
  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true });
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(26, 1, 100, 8000);
  const canvas = renderer.domElement;
  host.prepend(canvas);
  const orbit = host.querySelector(".pass-orbit");
  const group = new T.Group();
  scene.add(group);
  const maps = [],
    mats = new Set(),
    geos = new Set();
  function texture(source) {
    const map = new T.CanvasTexture(source);
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    maps.push(map);
    return map;
  }
  const metal = new T.MeshMatcapMaterial({ matcap: texture(polishedSteel()) });
  const plastic = new T.MeshPhongMaterial({
    color: 0x242426,
    specular: 0x666666,
    shininess: 25,
  });
  function mesh(geo, mat, x = 0, y = 0, z = 0, parent = group) {
    geos.add(geo);
    mats.add(mat);
    const obj = new T.Mesh(geo, mat);
    parent.add(obj);
    obj.position.set(x, y, z);
    return obj;
  }
  const lamp = new T.DirectionalLight(0xffffff, 1.3);
  lamp.position.set(-5, 8, 10);
  scene.add(lamp, new T.AmbientLight(0xffffff, 2.27));
  const w = 320,
    h = 459,
    hook = h / 2 - 28;
  const outline = new T.Shape();
  function rounded(path, width, height, r, y = 0) {
    const l = -width / 2,
      a = width / 2,
      b = y - height / 2,
      t = y + height / 2;
    path.moveTo(l + r, b);
    path.lineTo(a - r, b);
    path.quadraticCurveTo(a, b, a, b + r);
    path.lineTo(a, t - r);
    path.quadraticCurveTo(a, t, a - r, t);
    path.lineTo(l + r, t);
    path.quadraticCurveTo(l, t, l, t - r);
    path.lineTo(l, b + r);
    path.quadraticCurveTo(l, b, l + r, b);
  }
  rounded(outline, w, h, 19);
  const hole = new T.Path();
  rounded(hole, 73, 15, 7, hook);
  outline.holes.push(hole);
  mesh(
    new T.ExtrudeGeometry(outline, {
      depth: 5,
      bevelSize: 1.4,
      bevelThickness: 1.4,
      bevelSegments: 4,
    }),
    plastic,
    0,
    0,
    -2.5,
  );
  const face = new T.ShapeGeometry(outline);
  const uv = face.attributes.uv;
  for (let i = 0; i < uv.count; i++)
    uv.setXY(i, uv.getX(i) / w + 0.5, uv.getY(i) / h + 0.5);
  const lightPos = { value: new T.Vector2(0.55, 0.34) };
  const mouse = new T.Vector2(0.55, 0.34);
  for (let side of [1, -1]) {
    let panel = mesh(
      face,
      new T.MeshPhongMaterial({
        map: texture(side === 1 ? front : back),
        shininess: 34,
        specular: 0x222222,
      }),
      0,
      0,
      side * 4,
    );
    if (side === -1) panel.rotation.y = Math.PI;
    else
      panel.material.onBeforeCompile = (shader) => {
        shader.uniforms.lightPos = lightPos;
        shader.fragmentShader =
          "uniform vec2 lightPos;\n" +
          shader.fragmentShader.replace(
            "#include <opaque_fragment>",
            `
      vec2 p=vec2(vMapUv.x,1.-vMapUv.y);
      vec2 delta=(p-lightPos)*vec2(1.,1.43);
      float gloss=exp(-pow(abs(delta.x+.62*delta.y)*4.,2.))*0.065;
      outgoingLight+=vec3(gloss*.85,gloss*.95,gloss);
      vec2 seal=(p-vec2(.873,.9302))*vec2(1.,1.433);
      float a=atan(seal.y,seal.x)+lightPos.x*8.+lightPos.y*5.;
      vec3 foil=.5+.5*cos(a*2.+length(seal)*65.+vec3(.1,2.1,4.2));
      outgoingLight*=mix(vec3(1.),.38+foil*1.15,1.-smoothstep(.067,.072,length(seal)));
      #include <opaque_fragment>
      `,
          );
      };
  }
  function box(x, y, z, width, height, depth, rad, mat = metal) {
    return mesh(
      new RoundedBoxGeometry(width, height, depth, 4, rad),
      mat,
      x,
      y + hook,
      z,
    );
  }
  function ring(points, r) {
    return mesh(
      new T.TubeGeometry(
        new T.CatmullRomCurve3(
          points.map((p) => new T.Vector3(...p)),
          true,
        ),
        72,
        r,
        12,
        true,
      ),
      metal,
      0,
      hook,
      0,
    );
  }
  ring(
    [
      [-10, 6, 10],
      [-10, 2, -7],
      [-9, 45, -8],
      [0, 55, -4],
      [9, 45, -8],
      [10, 2, -7],
      [10, 6, 10],
      [0, 2, 11],
    ],
    3.4,
  );
  box(0, 33, 10, 24, 45, 5, 4);
  box(0, 29, 14, 18, 27, 4, 3);
  mesh(
    new T.CylinderGeometry(4, 4, 3, 20),
    metal,
    0,
    hook + 35,
    16,
  ).rotation.x = Math.PI / 2;
  for (let i = 0; i < 4; i++) box(0, 19 + i * 3, 16, 15, 1.25, 1.5, 0.5);
  // Rear keeper plate and rivet close the clip behind the strap.
  box(0, 33, -8, 22, 41, 5, 3);
  mesh(
    new T.CylinderGeometry(5, 5, 3, 24),
    metal,
    0,
    hook + 36,
    -11,
  ).rotation.x = Math.PI / 2;
  box(0, 57, 0, 15, 19, 14, 5);
  const swivel = ring(
    [
      [-31, 97, 0],
      [-32, 85, 0],
      [-20, 73, 0],
      [0, 65, 0],
      [20, 73, 0],
      [32, 85, 0],
      [31, 97, 0],
      [0, 98, 0],
    ],
    4.5,
  );
  const strap = texture(ribbonPrint());
  strap.wrapT = T.RepeatWrapping;
  const barRadius = 6;
  const rows = 64,
    foldRows = 10;
  const band = new T.PlaneGeometry(1, 1, 10, rows + foldRows);
  const fabric = mesh(
    band,
    new T.MeshLambertMaterial({ map: strap, side: T.DoubleSide }),
    0,
    0,
    0,
    scene,
  );
  fabric.frustumCulled = false;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  let width,
    height,
    scale,
    cx,
    cy,
    frame = 0,
    visible = true,
    pointer = null,
    dx = 0,
    dy = 0,
    x = 0,
    y = 0,
    vx = 0,
    vy = 0,
    yaw = 0,
    spin = 0,
    flip = 0,
    hover = 0,
    previousY = window.scrollY,
    sway = 0,
    old = 0,
    t = 0;
  let physical = null,
    disposed = false;
  // Keep the lightweight spring active while the first drag loads Rapier.
  let loading = false;
  function enablePhysics() {
    if (loading || physical || reduce.matches) return;
    loading = true;
    import("./physics")
      .then((p) => p.pendulum())
      .then((sim) => {
        if (disposed) sim.free();
        else {
          sim.reset(x, y, vx, vy);
          physical = sim;
        }
      })
      .catch(() => {})
      .finally(() => {
        loading = false;
      });
  }
  const anchor = new T.Vector3(),
    edge = new T.Vector3();
  function draw(time) {
    frame = 0;
    if (
      !pointer &&
      !reduce.matches &&
      visible &&
      time - old < 29 &&
      Math.abs(yaw - flip - hover) < 0.16 &&
      Math.abs(vx) + Math.abs(vy) + Math.abs(spin) < 0.25
    ) {
      request();
      return;
    }
    const dt = Math.max(0.001, Math.min(0.035, (time - old) / 1000 || 0.016));
    old = time;
    const still = reduce.matches;
    if (!still) t += dt;
    function spring(a, v, target, k, d) {
      v = (v + (target - a) * dt * k) * Math.exp(-d * dt);
      return [a + v * dt, v];
    }
    if (!still) lightPos.value.lerp(mouse, 1 - Math.exp(-dt * 6));
    if (physical && !still) [x, y, vx, vy] = physical.step(dt, pointer, dx, dy);
    else {
      [x, vx] = spring(x, vx, dx, pointer ? 780 : 82, pointer ? 34 : 6.6);
      [y, vy] = spring(y, vy, dy, pointer ? 780 : 125, pointer ? 34 : 9);
    }
    [yaw, spin] = spring(
      yaw,
      spin,
      flip +
        hover -
        (still || flip ? 0 : 0.095 + 0.055 * Math.sin(t * 1.24)) +
        x * 0.0012,
      110,
      15,
    );
    if (still) {
      x = dx;
      y = dy;
      yaw = flip;
      vx = vy = spin = 0;
    }
    // Ease the rear face into a stable, nearly frontal scanning position.
    const frontWeight = (1 + Math.cos(yaw)) * 0.5;
    const delta = window.scrollY - previousY;
    previousY = window.scrollY;
    sway =
      still || pointer
        ? 0
        : Math.max(-0.08, Math.min(0.08, sway + delta * 0.00042)) *
          Math.exp(-dt * 5);
    let roll =
      (-0.115 + sway + (still ? 0 : 0.023 * Math.sin(t * 1.6))) * frontWeight +
      x * 0.0023 -
      vx * 0.00018;
    group.rotation.set(
      (0.045 + 0.024 * Math.cos(t * 1.46)) * frontWeight,
      yaw,
      roll,
      "ZXY",
    );
    group.position.set(
      cx + x,
      cy + y + (still ? 0 : 4 * Math.sin(t * 1.6) * frontWeight),
      0,
    );
    // Match the camera and ZXY order in CSS, where Y points down.
    // The rear graphic can animate independently while WebGL sleeps.
    orbit.classList.toggle("in-view", visible && Math.cos(yaw) < 0);
    if (flip || Math.cos(yaw) < 0) {
      const { position, rotation } = group;
      orbit.style.transform = `perspective(${camera.position.z * scale}px)
        scale3d(${scale},${scale},${scale})
        translate3d(${position.x}px,${-position.y}px,0)
        rotateZ(${-roll}rad) rotateX(${-rotation.x}rad)
        rotateY(${yaw - Math.PI}rad) translateZ(4px)`;
    }
    // The lower clip turns with the pass, the D-ring stays with the webbing.
    swivel.rotation.y = -yaw;
    group.updateMatrixWorld();
    anchor.set(0, hook + 98, 0).applyMatrix4(group.matrixWorld);
    const attr = band.attributes.position,
      tex = band.attributes.uv;
    // Bend the textured ribbon between its fixed support and the moving clip.
    const length = Math.max(65, height / 2 - anchor.y + 65);
    const tx = cx + 12 - anchor.x;
    const slope = Math.tan(T.MathUtils.clamp(-roll, -1.05, 1.05)) * length;
    let distance = 0,
      lastX = anchor.x,
      lastY = anchor.y;
    // Start tangent to the crossbar, then ease toward the fixed support.
    for (let j = 0; j <= rows + foldRows; j++) {
      const p = Math.max(0, (j - foldRows) / rows);
      const bend = p * (1 - p) * (1 - p);
      const bx = anchor.x + tx * p + (slope - tx) * bend;
      const by = anchor.y + length * p;
      distance += Math.hypot(bx - lastX, by - lastY);
      lastX = bx;
      lastY = by;
      const angle = Math.atan2(
        tx + (slope - tx) * (1 - p) * (1 - 3 * p),
        length,
      );
      const twist =
        (0.09 + Math.min(0.26, Math.abs(x) * 0.001)) * Math.sin(Math.PI * p);
      for (let i = 0; i <= 10; i++) {
        const u = i / 10 - 0.5,
          v = u * 54,
          idx = (rows + foldRows - j) * 11 + i;
        edge.set(
          bx + v * Math.cos(angle) * Math.cos(twist),
          by - v * Math.sin(angle) * Math.cos(twist),
          anchor.z * (1 - p) +
            barRadius +
            Math.sin(Math.PI * p) * (4 + v * Math.sin(twist) - 6 * u * u),
        );
        if (j < foldRows) {
          const a = (1 - j / foldRows) * Math.PI;
          edge
            .set(v, 98 - barRadius * Math.sin(a), barRadius * Math.cos(a))
            .applyMatrix4(swivel.matrixWorld);
        }
        attr.setXYZ(idx, edge.x, edge.y, edge.z);
        tex.setXY(
          idx,
          i / 10,
          (distance + Math.min(j / foldRows, 1) * Math.PI * barRadius) / 540,
        );
      }
    }
    attr.needsUpdate = tex.needsUpdate = true;
    band.computeVertexNormals();
    renderer.render(scene, camera);
    button.style.transform =
      "translate(-50%,-50%) translate(" +
      x * scale +
      "px," +
      -y * scale +
      "px) rotate(" +
      -roll +
      "rad)";
    // Once facing the scanner the card is stationary until the next input.
    const settled =
      flip &&
      !pointer &&
      Math.abs(flip - yaw) + Math.abs(spin) < 0.001 &&
      Math.abs(x) + Math.abs(y) + Math.abs(vx) + Math.abs(vy) < 0.1;
    if (!still && visible && !settled) request();
  }
  function request() {
    if (!frame) frame = requestAnimationFrame(draw);
  }
  // Project world units onto CSS pixels so the accessible button follows the mesh.
  function fit() {
    const W = host.clientWidth,
      H = host.clientHeight,
      small = W <= 760;
    if (!W || !H) return;
    scale =
      Math.min(
        W * (small ? 0.48 : W / H < 1.2 ? 0.277 : 0.255),
        H * (small ? 0.55 : 0.41),
        410,
      ) / w;
    width = W / scale;
    height = H / scale;
    cx = width * (small ? 0.025 : 0.233);
    cy = height * (small ? -0.063 : W / H < 1.2 ? 0.004 : -0.017);
    camera.aspect = W / H;
    camera.position.z = height / 2 / Math.tan((13 * Math.PI) / 180);
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(2, devicePixelRatio));
    renderer.setSize(W, H);
    Object.assign(button.style, {
      width: w * scale + "px",
      height: h * scale + "px",
      left: W / 2 + cx * scale + "px",
      top: H / 2 - cy * scale + "px",
    });
    request();
  }
  const size = new ResizeObserver(fit),
    observer = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) request();
      else orbit.classList.remove("in-view");
    });
  size.observe(host);
  observer.observe(host);
  fit();
  // fit() already queued the first draw. Keep a single RAF chain.
  const controller = new AbortController();
  function on(type, fn) {
    button.addEventListener(type, fn, { signal: controller.signal });
  }
  window.addEventListener(
    "pointermove",
    (e) => {
      if (!visible || reduce.matches) return;
      const r = button.getBoundingClientRect();
      mouse.set(
        T.MathUtils.clamp(
          0.5 + ((e.clientX - r.left - r.width / 2) / innerWidth) * 1.4,
          -0.3,
          1.15,
        ),
        e.clientY / innerHeight,
      );
    },
    { signal: controller.signal },
  );
  function position() {
    return (2 * (cx + x)) / width;
  }
  function turn() {
    flip = flip ? 0 : Math.PI;
    onFlip(!!flip);
    cue("flip", 1, position());
    request();
  }
  on("pointerdown", (e) => {
    if (pointer || e.button !== 0) return;
    pointer = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      startX: x,
      startY: y,
      drag: false,
      time: e.timeStamp,
    };
    dx = x;
    dy = y;
    button.setPointerCapture(e.pointerId);
    hover = 0;
  });
  on("pointermove", (e) => {
    if (!pointer) {
      hover = flip ? 0 : (e.offsetX / button.offsetWidth - 0.5) * -0.42;
      return;
    }
    if (pointer.id !== e.pointerId) return;
    const moveX = e.clientX - pointer.x,
      moveY = pointer.y - e.clientY;
    if (!pointer.drag && Math.hypot(moveX, moveY) < 6) return;
    const prevX = dx,
      prevY = dy;
    dx = T.MathUtils.clamp(
      pointer.startX + moveX / scale,
      -Math.min(290, width * 0.23, width / 2 + cx - 186),
      Math.min(290, width / 2 - cx - 186),
    );
    dy = T.MathUtils.clamp(
      pointer.startY + moveY / scale,
      Math.min(0, -height / 2 - cy + 245),
      Math.max(10, height * 0.49 - cy - 290),
    );
    const speed =
      Math.hypot(dx - prevX, dy - prevY) /
      Math.max(1, e.timeStamp - pointer.time);
    pointer.time = e.timeStamp;
    if (!pointer.drag) {
      pointer.drag = true;
      enablePhysics();
      cue("grab", 1, position());
    } else if (pointer.drag && speed > 0.08)
      cue("rub", 0.25 + speed * 0.55, position());
    request();
  });
  on("pointerleave", () => {
    hover = 0;
  });
  function release(e) {
    if (pointer?.id !== e.pointerId) return;
    if (e.type === "pointerup" && !pointer.drag) turn();
    if (pointer.drag && e.type === "pointerup")
      cue("release", 0.38 + Math.hypot(dx, dy) / 265, position());
    pointer = null;
    dx = dy = hover = 0;
    request();
  }
  for (let event of ["pointerup", "pointercancel", "lostpointercapture"])
    on(event, release);
  on("click", (e) => {
    if (e.detail === 0) turn();
  });
  reduce.addEventListener(
    "change",
    () => {
      physical?.reset(dx, dy, 0, 0);
      request();
    },
    { signal: controller.signal },
  );
  host.classList.add("ready");
  return () => {
    disposed = true;
    physical?.free();
    controller.abort();
    size.disconnect();
    observer.disconnect();
    cancelAnimationFrame(frame);
    for (let resource of [...maps, ...mats, ...geos]) resource.dispose();
    renderer.dispose();
    canvas.remove();
    host.classList.remove("ready");
  };
}
