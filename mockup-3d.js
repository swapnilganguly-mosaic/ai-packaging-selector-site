import * as THREE from "https://unpkg.com/three@0.165.0/build/three.module.js";

const stage = document.getElementById("mockup-3d-stage");
const artwork = document.getElementById("mockup-artwork");
const labelInput = document.getElementById("mockup-label-text");

let renderer;
let scene;
let camera;
let packGroup;
let animationId;
let currentPayload = {};
let dragStart = null;
let rotationY = -0.35;
let frameCount = 0;
let activeImageTexture = null;
let renderToken = 0;

function materialProfile(match) {
  const moc = (match?.pack_moc || []).join(" ").toUpperCase();
  if (moc.includes("GLASS")) return { color: 0xdff7ff, roughness: 0.12, metalness: 0.02, transparent: true, opacity: 0.36 };
  if (moc.includes("PET")) return { color: 0xe9f6ff, roughness: 0.18, metalness: 0.01, transparent: true, opacity: 0.52 };
  if (moc.includes("HDPE")) return { color: 0xf2f4ef, roughness: 0.48, metalness: 0.02, transparent: false, opacity: 1 };
  if (moc.includes("PP")) return { color: 0xf5f0e8, roughness: 0.42, metalness: 0.01, transparent: false, opacity: 1 };
  if (moc.includes("PAPER")) return { color: 0xd7c7a5, roughness: 0.72, metalness: 0, transparent: false, opacity: 1 };
  if (moc.includes("ALUMIN")) return { color: 0xd8dde0, roughness: 0.22, metalness: 0.44, transparent: false, opacity: 1 };
  return { color: 0xf7fbff, roughness: 0.3, metalness: 0.04, transparent: false, opacity: 1 };
}

function styleFor(match, requestedStyle) {
  const category = (match?.category || "").toLowerCase();
  const type = (match?.raw?.title || match?.supplier_name || "").toLowerCase();
  if (requestedStyle && requestedStyle !== "bottle") return requestedStyle;
  if (category.includes("jar")) return "jar";
  if (category.includes("tube")) return "tube";
  if (category.includes("closure") || category.includes("cap")) return "closure";
  if (category.includes("pump") || type.includes("pump")) return "pump";
  if (category.includes("flex") || type.includes("pouch")) return "pouch";
  return "bottle";
}

function makeMaterial(match, extra = {}) {
  return new THREE.MeshPhysicalMaterial({
    ...materialProfile(match),
    clearcoat: 0.5,
    clearcoatRoughness: 0.2,
    side: THREE.DoubleSide,
    ...extra,
  });
}

function disposeMaterial(material) {
  if (!material) return;
  const materials = Array.isArray(material) ? material : [material];
  materials.forEach((entry) => {
    ["map", "normalMap", "roughnessMap", "metalnessMap", "emissiveMap", "aoMap", "alphaMap"].forEach((key) => {
      if (entry[key]) entry[key].dispose();
    });
    entry.dispose?.();
  });
}

function disposeObject(object) {
  object?.traverse?.((child) => {
    child.geometry?.dispose?.();
    disposeMaterial(child.material);
  });
}

function addCylinder(group, radiusTop, radiusBottom, height, y, material, segments = 64) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radiusTop, radiusBottom, height, segments), material);
  mesh.position.y = y;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
}

function addLoadingModelPlaceholder(group) {
  const placeholder = new THREE.Group();
  placeholder.name = "external-model-loading";
  addCylinder(placeholder, 0.82, 0.88, 2.25, -0.2, makeMaterial(null, {
    color: 0xdbe7ef,
    opacity: 0.28,
    transparent: true,
    wireframe: true,
  }), 32);
  addCylinder(placeholder, 0.32, 0.32, 0.58, 1.22, makeMaterial(null, {
    color: 0x9eb8c7,
    opacity: 0.35,
    transparent: true,
    wireframe: true,
  }), 32);
  group.add(placeholder);
  return placeholder;
}

function fitModelToStage(model) {
  const box = new THREE.Box3().setFromObject(model);
  const size = box.getSize(new THREE.Vector3());
  const maxDimension = Math.max(size.x, size.y, size.z) || 1;
  const scale = 3.25 / maxDimension;
  model.scale.multiplyScalar(scale);

  const scaledBox = new THREE.Box3().setFromObject(model);
  const center = scaledBox.getCenter(new THREE.Vector3());
  const scaledSize = scaledBox.getSize(new THREE.Vector3());
  model.position.sub(center);
  model.position.y += scaledSize.y / 2 - 1.55;
}

function componentConfig(componentType) {
  const configs = {
    5120: { ArrayType: Int8Array, bytes: 1 },
    5121: { ArrayType: Uint8Array, bytes: 1 },
    5122: { ArrayType: Int16Array, bytes: 2 },
    5123: { ArrayType: Uint16Array, bytes: 2 },
    5125: { ArrayType: Uint32Array, bytes: 4 },
    5126: { ArrayType: Float32Array, bytes: 4 },
  };
  return configs[componentType];
}

function typeSize(type) {
  return { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 }[type] || 1;
}

function accessorArray(gltf, buffers, accessorIndex) {
  const accessor = gltf.accessors?.[accessorIndex];
  const view = gltf.bufferViews?.[accessor?.bufferView];
  const config = componentConfig(accessor?.componentType);
  if (!accessor || !view || !config) return null;

  const itemSize = typeSize(accessor.type);
  const count = accessor.count * itemSize;
  const byteOffset = (view.byteOffset || 0) + (accessor.byteOffset || 0);
  const stride = view.byteStride || itemSize * config.bytes;
  const source = buffers[view.buffer || 0];

  if (stride === itemSize * config.bytes) {
    return new config.ArrayType(source, byteOffset, count);
  }

  const output = new config.ArrayType(count);
  const dataView = new DataView(source, byteOffset, accessor.count * stride);
  for (let row = 0; row < accessor.count; row += 1) {
    for (let col = 0; col < itemSize; col += 1) {
      const offset = row * stride + col * config.bytes;
      const target = row * itemSize + col;
      if (accessor.componentType === 5126) output[target] = dataView.getFloat32(offset, true);
      if (accessor.componentType === 5125) output[target] = dataView.getUint32(offset, true);
      if (accessor.componentType === 5123) output[target] = dataView.getUint16(offset, true);
      if (accessor.componentType === 5121) output[target] = dataView.getUint8(offset);
      if (accessor.componentType === 5122) output[target] = dataView.getInt16(offset, true);
      if (accessor.componentType === 5120) output[target] = dataView.getInt8(offset);
    }
  }
  return output;
}

function materialForPrimitive(gltf, primitive) {
  const material = gltf.materials?.[primitive.material];
  const pbr = material?.pbrMetallicRoughness || {};
  const factor = pbr.baseColorFactor || [0.82, 0.9, 0.95, 1];
  return new THREE.MeshStandardMaterial({
    color: new THREE.Color(factor[0], factor[1], factor[2]),
    metalness: pbr.metallicFactor ?? 0.08,
    opacity: factor[3] ?? 1,
    roughness: pbr.roughnessFactor ?? 0.42,
    side: THREE.DoubleSide,
    transparent: (factor[3] ?? 1) < 1,
  });
}

function meshFromPrimitive(gltf, buffers, primitive) {
  const geometry = new THREE.BufferGeometry();
  const attributes = primitive.attributes || {};
  const position = accessorArray(gltf, buffers, attributes.POSITION);
  if (!position) return null;
  geometry.setAttribute("position", new THREE.BufferAttribute(position, 3));

  const normal = accessorArray(gltf, buffers, attributes.NORMAL);
  if (normal) geometry.setAttribute("normal", new THREE.BufferAttribute(normal, 3));

  const uv = accessorArray(gltf, buffers, attributes.TEXCOORD_0);
  if (uv) geometry.setAttribute("uv", new THREE.BufferAttribute(uv, 2));

  const index = primitive.indices === undefined ? null : accessorArray(gltf, buffers, primitive.indices);
  if (index) geometry.setIndex(new THREE.BufferAttribute(index, 1));
  if (!normal) geometry.computeVertexNormals();
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();

  const mesh = new THREE.Mesh(geometry, materialForPrimitive(gltf, primitive));
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function applyNodeTransform(object, node) {
  if (node.matrix?.length === 16) {
    object.matrix.fromArray(node.matrix);
    object.matrix.decompose(object.position, object.quaternion, object.scale);
    return;
  }
  if (node.translation) object.position.fromArray(node.translation);
  if (node.rotation) object.quaternion.fromArray(node.rotation);
  if (node.scale) object.scale.fromArray(node.scale);
}

function nodeObject(gltf, buffers, nodeIndex) {
  const node = gltf.nodes?.[nodeIndex] || {};
  const object = new THREE.Group();
  object.name = node.name || `node-${nodeIndex}`;
  applyNodeTransform(object, node);

  const mesh = gltf.meshes?.[node.mesh];
  if (mesh) {
    (mesh.primitives || []).forEach((primitive) => {
      const child = meshFromPrimitive(gltf, buffers, primitive);
      if (child) object.add(child);
    });
  }

  (node.children || []).forEach((childIndex) => {
    object.add(nodeObject(gltf, buffers, childIndex));
  });
  return object;
}

function parseGlb(arrayBuffer) {
  const view = new DataView(arrayBuffer);
  if (view.getUint32(0, true) !== 0x46546c67) throw new Error("Not a GLB file.");
  let offset = 12;
  let gltf = null;
  let bin = null;
  while (offset < arrayBuffer.byteLength) {
    const chunkLength = view.getUint32(offset, true);
    const chunkType = view.getUint32(offset + 4, true);
    const chunk = arrayBuffer.slice(offset + 8, offset + 8 + chunkLength);
    if (chunkType === 0x4e4f534a) {
      gltf = JSON.parse(new TextDecoder().decode(chunk));
    }
    if (chunkType === 0x004e4942) {
      bin = chunk;
    }
    offset += 8 + chunkLength;
  }
  if (!gltf || !bin) throw new Error("GLB is missing JSON or BIN chunks.");
  return { gltf, buffers: [bin] };
}

function dataUriToArrayBuffer(uri) {
  const [, payload = ""] = uri.split(",");
  const binary = atob(payload);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }
  return bytes.buffer;
}

async function parseGltf(url, text) {
  const gltf = JSON.parse(text);
  const buffers = await Promise.all((gltf.buffers || []).map(async (buffer) => {
    if (buffer.uri?.startsWith("data:")) return dataUriToArrayBuffer(buffer.uri);
    if (!buffer.uri) throw new Error("Only GLB or GLTF with URI buffers is supported.");
    const bufferUrl = new URL(buffer.uri, url).href;
    const response = await fetch(bufferUrl);
    if (!response.ok) throw new Error(`Buffer load failed: ${response.status}`);
    return response.arrayBuffer();
  }));
  return { gltf, buffers };
}

async function loadModel(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Model load failed: ${response.status}`);
  const arrayBuffer = await response.arrayBuffer();
  const view = new DataView(arrayBuffer);
  const parsed = view.byteLength >= 4 && view.getUint32(0, true) === 0x46546c67
    ? parseGlb(arrayBuffer)
    : await parseGltf(url, new TextDecoder().decode(arrayBuffer));

  const scene = new THREE.Group();
  const sceneDef = parsed.gltf.scenes?.[parsed.gltf.scene || 0];
  const nodeIndexes = sceneDef?.nodes?.length ? sceneDef.nodes : parsed.gltf.nodes?.map((_, index) => index) || [];
  nodeIndexes.forEach((nodeIndex) => {
    scene.add(nodeObject(parsed.gltf, parsed.buffers, nodeIndex));
  });
  return scene;
}

function buildExternalModel(match) {
  const group = new THREE.Group();
  const token = currentPayload.renderToken;
  const modelUrl = currentPayload.modelUrl;
  const placeholder = addLoadingModelPlaceholder(group);
  stage.dataset.modelStatus = "loading";
  stage.dataset.modelMode = "external-model";

  loadModel(modelUrl)
    .then((model) => {
      if (token !== renderToken) {
        disposeObject(model);
        return;
      }
      group.remove(placeholder);
      disposeObject(placeholder);
      model.traverse((child) => {
        if (!child.isMesh) return;
        child.castShadow = true;
        child.receiveShadow = true;
        if (child.material) {
          child.material.side = THREE.DoubleSide;
          child.material.needsUpdate = true;
        }
      });
      fitModelToStage(model);
      group.add(model);
      stage.dataset.modelStatus = "loaded";
      stage.dataset.modelMode = "external-model";
      updateDiagnostics();
    })
    .catch((error) => {
      if (token !== renderToken) return;
      stage.dataset.modelStatus = "failed";
      stage.dataset.modelMode = "external-model-failed";
      stage.dataset.modelError = error?.message || "load-failed";
      group.remove(placeholder);
      disposeObject(placeholder);
      const fallback = buildPack(match, currentPayload.style, true);
      fallback.name = "external-model-fallback";
      group.add(fallback);
      updateDiagnostics();
    });
  return group;
}

function addLabel(group, match, width, height, y, z, radiusHint = 1.05) {
  const canvas = document.createElement("canvas");
  canvas.width = 768;
  canvas.height = 480;
  const ctx = canvas.getContext("2d");
  const brand = currentPayload.brand || "Brand";
  const title = labelInput?.value || currentPayload.project || "Project";
  const supplier = match?.supplier_name || "Selected pack";

  ctx.fillStyle = "#fffdf8";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#10233f";
  ctx.font = "bold 58px Arial";
  ctx.textAlign = "center";
  ctx.fillText(brand, canvas.width / 2, 150);
  ctx.fillStyle = "#1f7a5a";
  ctx.font = "bold 38px Arial";
  wrapText(ctx, title, canvas.width / 2, 230, 620, 46);
  ctx.fillStyle = "#5f6d64";
  ctx.font = "28px Arial";
  wrapText(ctx, supplier, canvas.width / 2, 360, 620, 34);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const label = new THREE.Mesh(
    new THREE.PlaneGeometry(width, height),
    new THREE.MeshBasicMaterial({ map: texture, transparent: true }),
  );
  label.position.set(0, y, z || radiusHint);
  label.rotation.x = 0;
  group.add(label);
  addPackArtwork(group, width * 0.58, height * 0.62, y - height * 0.05, (z || radiusHint) + 0.012);

  if (artwork?.src && !artwork.hidden) {
    const loader = new THREE.TextureLoader();
    loader.load(artwork.src, (map) => {
      map.colorSpace = THREE.SRGBColorSpace;
      const art = new THREE.Mesh(
        new THREE.PlaneGeometry(width * 0.52, height * 0.32),
        new THREE.MeshBasicMaterial({ map, transparent: true }),
      );
      art.position.set(0, y + height * 0.12, (z || radiusHint) + 0.01);
      group.add(art);
    });
  }
}

function addPackArtwork(group, width, height, y, z) {
  const src = currentPayload.packImage;
  const token = currentPayload.renderToken;
  if (!src) return;

  const loader = new THREE.TextureLoader();
  loader.setCrossOrigin("anonymous");
  loader.load(
    src,
    (map) => {
      if (token !== renderToken) {
        map.dispose();
        return;
      }
      const { texture, ratio } = makeCutoutTexture(map.image || {});
      map.dispose();
      if (activeImageTexture && activeImageTexture !== texture) {
        activeImageTexture.dispose();
      }
      activeImageTexture = texture;
      const planeWidth = ratio >= 1 ? width : width * ratio;
      const planeHeight = ratio >= 1 ? height / ratio : height;
      const art = new THREE.Mesh(
        new THREE.PlaneGeometry(planeWidth, planeHeight),
        new THREE.MeshBasicMaterial({
          alphaTest: 0.04,
          map: texture,
          side: THREE.DoubleSide,
          transparent: true,
        }),
      );
      art.position.set(0, y, z);
      art.name = "selected-pack-artwork";
      group.add(art);
      stage.dataset.imageTexture = "mapped-to-3d-pack";
      updateDiagnostics();
    },
    undefined,
    () => {
      stage.dataset.imageTexture = "failed";
    },
  );
}

function makeCutoutTexture(image) {
  const canvas = document.createElement("canvas");
  canvas.width = image.naturalWidth || image.width || 640;
  canvas.height = image.naturalHeight || image.height || 860;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
  const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = pixels.data;
  for (let index = 0; index < data.length; index += 4) {
    const red = data[index];
    const green = data[index + 1];
    const blue = data[index + 2];
    const max = Math.max(red, green, blue);
    const min = Math.min(red, green, blue);
    const isNeutral = max - min < 22;
    const whiteDistance = 255 - max;
    if (isNeutral && max > 236) {
      data[index + 3] = 0;
    } else if (isNeutral && max > 214) {
      data[index + 3] = Math.max(0, Math.min(255, whiteDistance * 10));
    }
  }
  ctx.putImageData(pixels, 0, 0);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return {
    texture,
    ratio: canvas.width && canvas.height ? canvas.width / canvas.height : 1,
  };
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = String(text || "").split(/\s+/);
  let line = "";
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, y);
      line = word;
      y += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, y);
}

function buildBottle(match) {
  const group = new THREE.Group();
  const material = makeMaterial(match);
  addCylinder(group, 0.92, 0.98, 2.6, -0.25, material);
  addCylinder(group, 0.52, 0.9, 0.42, 1.26, material);
  addCylinder(group, 0.34, 0.34, 0.78, 1.82, material);
  addCylinder(group, 0.38, 0.38, 0.22, 2.32, makeMaterial(match, { color: 0x123257, roughness: 0.38, transparent: false, opacity: 1 }));
  addLabel(group, match, 1.42, 0.86, -0.22, 1.02, 1.02);
  return group;
}

function buildJar(match) {
  const group = new THREE.Group();
  const material = makeMaterial(match);
  addCylinder(group, 1.18, 1.12, 1.7, -0.35, material);
  addCylinder(group, 1.06, 1.08, 0.32, 0.68, makeMaterial(match, { color: 0x263847, roughness: 0.34, transparent: false, opacity: 1 }));
  addCylinder(group, 1.18, 1.18, 0.12, -1.28, makeMaterial(match, { color: 0xd9e4ea, roughness: 0.24, transparent: false, opacity: 1 }));
  addLabel(group, match, 1.55, 0.72, -0.38, 1.16, 1.16);
  return group;
}

function buildTube(match) {
  const group = new THREE.Group();
  const material = makeMaterial(match, { roughness: 0.38 });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.9, 2.9, 64), material);
  body.position.y = -0.2;
  body.scale.x = 0.86;
  body.castShadow = true;
  group.add(body);
  addCylinder(group, 0.72, 0.72, 0.26, -1.78, makeMaterial(match, { color: 0x112f4f, roughness: 0.3, transparent: false, opacity: 1 }));
  addLabel(group, match, 1.05, 0.96, -0.22, 0.78, 0.78);
  return group;
}

function buildPouch(match) {
  const group = new THREE.Group();
  const material = makeMaterial(match, { color: 0xf6f2ea, roughness: 0.56, transparent: false, opacity: 1 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.75, 2.65, 0.22, 8, 18, 2), material);
  body.position.y = -0.1;
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);
  addLabel(group, match, 1.36, 1.18, -0.12, 0.13, 0.13);
  return group;
}

function buildClosure(match) {
  const group = new THREE.Group();
  const material = makeMaterial(match, { color: 0x18324f, roughness: 0.36, transparent: false, opacity: 1 });
  addCylinder(group, 1.05, 1.05, 0.75, 0.1, material);
  addCylinder(group, 0.88, 0.92, 0.25, 0.62, makeMaterial(match, { color: 0xeff6f8, roughness: 0.28, transparent: false, opacity: 1 }));
  addLabel(group, match, 1.18, 0.42, 0.12, 1.06, 1.06);
  return group;
}

function buildPump(match) {
  const group = buildBottle(match);
  addCylinder(group, 0.13, 0.13, 0.72, 2.72, makeMaterial(match, { color: 0xf2f5f8, metalness: 0.22, transparent: false, opacity: 1 }), 32);
  const spout = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.14, 0.16), makeMaterial(match, { color: 0xf2f5f8, metalness: 0.22, transparent: false, opacity: 1 }));
  spout.position.set(0.36, 3.08, 0);
  group.add(spout);
  return group;
}

function buildPack(match, requestedStyle, skipExternal = false) {
  if (!skipExternal && currentPayload.modelUrl) return buildExternalModel(match);
  const style = styleFor(match, requestedStyle);
  if (style === "jar") return buildJar(match);
  if (style === "tube") return buildTube(match);
  if (style === "pouch") return buildPouch(match);
  if (style === "closure") return buildClosure(match);
  if (style === "pump") return buildPump(match);
  return buildBottle(match);
}

function init() {
  if (!stage || renderer) return;
  document.body.classList.add("three-mockup-ready");

  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  stage.appendChild(renderer.domElement);

  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  camera.position.set(0, 0.8, 6.2);

  scene.add(new THREE.HemisphereLight(0xeaf7ff, 0x24384c, 2.4));
  const key = new THREE.DirectionalLight(0xffffff, 2.4);
  key.position.set(4, 6, 5);
  key.castShadow = true;
  scene.add(key);

  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(2.4, 64),
    new THREE.MeshStandardMaterial({ color: 0x163a60, roughness: 0.78, metalness: 0.02 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -1.58;
  floor.receiveShadow = true;
  scene.add(floor);

  stage.addEventListener("pointerdown", (event) => {
    dragStart = { x: event.clientX, rotation: rotationY };
    stage.setPointerCapture(event.pointerId);
  });
  stage.addEventListener("pointermove", (event) => {
    if (!dragStart) return;
    rotationY = dragStart.rotation + (event.clientX - dragStart.x) * 0.012;
  });
  stage.addEventListener("pointerup", () => {
    dragStart = null;
  });

  window.addEventListener("resize", resize);
  resize();
  renderPayload(currentPayload);
  animate();
}

function resize() {
  if (!renderer || !stage) return;
  const rect = stage.getBoundingClientRect();
  const width = Math.max(260, Math.floor(rect.width));
  const height = Math.max(320, Math.floor(rect.height));
  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
}

function renderPayload(payload) {
  renderToken += 1;
  currentPayload = { ...(payload || {}), renderToken };
  if (!scene) return;
  stage.dataset.modelMode = "";
  stage.dataset.modelStatus = currentPayload.modelUrl ? "loading" : "procedural";
  stage.dataset.modelError = "";
  if (packGroup) {
    scene.remove(packGroup);
    disposeObject(packGroup);
  }
  if (activeImageTexture) {
    activeImageTexture.dispose();
    activeImageTexture = null;
  }
  packGroup = buildPack(currentPayload.match, currentPayload.style);
  packGroup.rotation.y = rotationY;
  scene.add(packGroup);
  resize();
}

function animate() {
  animationId = requestAnimationFrame(animate);
  if (packGroup) {
    if (!dragStart) rotationY += 0.004;
    packGroup.rotation.y = rotationY;
  }
  renderer.render(scene, camera);
  frameCount += 1;
  if (frameCount % 30 === 0) updateDiagnostics();
}

function updateDiagnostics() {
  const canvas = renderer?.domElement;
  const gl = renderer?.getContext();
  if (!stage || !gl || !canvas) return;
  let nonBlankSamples = 0;
  renderer.render(scene, camera);
  const w = gl.drawingBufferWidth;
  const h = gl.drawingBufferHeight;
  for (let y = 0; y < 5; y += 1) {
    for (let x = 0; x < 5; x += 1) {
      const px = Math.floor((x + 0.5) * w / 5);
      const py = Math.floor((y + 0.5) * h / 5);
      const one = new Uint8Array(4);
      gl.readPixels(px, py, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, one);
      if (one[3] > 0 && (one[0] > 8 || one[1] > 8 || one[2] > 8)) {
        nonBlankSamples += 1;
      }
    }
  }
  stage.dataset.ready = "true";
  stage.dataset.canvasWidth = String(canvas.width || 0);
  stage.dataset.canvasHeight = String(canvas.height || 0);
  stage.dataset.packChildren = String(packGroup?.children?.length || 0);
  stage.dataset.nonBlankSamples = String(nonBlankSamples);
  stage.dataset.packImage = currentPayload.packImage ? "true" : "false";
  if (!stage.dataset.modelMode || !stage.dataset.modelMode.startsWith("external-model")) {
    stage.dataset.modelMode = currentPayload.modelUrl
      ? "external-model"
      : currentPayload.packImage
        ? "procedural-pack-with-image"
        : "procedural";
  }
  stage.dataset.modelUrl = currentPayload.modelUrl ? "true" : "false";
}

window.addEventListener("ai-packaging:render-mockup", (event) => {
  renderPayload(event.detail || {});
  updateDiagnostics();
});

window.__packagingMockup3d = { updateDiagnostics, renderPayload };
globalThis.__packagingMockup3d = window.__packagingMockup3d;

try {
  if (stage) {
    init();
  }
} catch (error) {
  if (stage) {
    stage.dataset.modelStatus = "init-failed";
    stage.dataset.modelError = error?.message || "init-failed";
  }
}

window.addEventListener("beforeunload", () => {
  if (animationId) cancelAnimationFrame(animationId);
});
