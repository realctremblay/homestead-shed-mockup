(() => {
  "use strict";

  const canvasHost = document.querySelector("[data-shed-canvas]");
  const controls = document.querySelector("[data-3d-shed-controls]");

  if (!canvasHost || !controls) {
    return;
  }

  const renderStatus = document.querySelector("[data-render-status]");

  if (!window.THREE) {
    renderStatus.textContent = "The 3D library could not be loaded.";
    console.error("Three.js is required for the shed configurator.");
    return;
  }

  const cssColor = (name) =>
    getComputedStyle(document.documentElement).getPropertyValue(name).trim();

  const bodyColors = {
    red: "firebrick",
    green: "forestgreen",
    gray: "slategray",
    black: "black",
    white: "white"
  };

  const trimColors = {
    white: "white",
    black: "black"
  };

  const shutterColors = {
    black: "black",
    white: "white",
    brown: "saddlebrown",
    green: "darkgreen"
  };

  const gardenBoxColors = {
    natural: "saddlebrown",
    black: "black",
    white: "white",
    green: "darkgreen"
  };

  const doorColors = {
    black: "black",
    brown: "saddlebrown",
    green: "darkgreen",
    red: "firebrick",
    white: "white"
  };

  const doorDetailColors = {
    black: "darkslategray",
    brown: "peru",
    green: "forestgreen",
    red: "indianred",
    white: "lightgray"
  };

  const viewAngles = {
    perspective: Math.PI / 4,
    front: 0,
    right: Math.PI / 2,
    rear: Math.PI,
    left: -Math.PI / 2
  };

  let renderer;

  try {
    renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true
    });
  } catch (error) {
    renderStatus.textContent = "This browser could not start the 3D renderer.";
    console.error("Unable to initialize the shed configurator renderer.", error);
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.92;
  renderer.domElement.tabIndex = 0;
  renderer.domElement.setAttribute("aria-label", "Rotatable three-dimensional shed model");
  canvasHost.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 250);
  const shedGroup = new THREE.Group();
  scene.add(shedGroup);

  const hemisphereLight = new THREE.HemisphereLight(
    cssColor("--cp-surface"),
    cssColor("--cp-text-muted"),
    0.78
  );
  scene.add(hemisphereLight);

  const keyLight = new THREE.DirectionalLight(cssColor("--cp-surface"), 1.35);
  keyLight.position.set(12, 18, 14);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(2048, 2048);
  keyLight.shadow.camera.near = 0.5;
  keyLight.shadow.camera.far = 80;
  keyLight.shadow.camera.left = -30;
  keyLight.shadow.camera.right = 30;
  keyLight.shadow.camera.top = 30;
  keyLight.shadow.camera.bottom = -30;
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(cssColor("--cp-bg-elevated"), 0.38);
  fillLight.position.set(-12, 10, -8);
  scene.add(fillLight);

  const groundMaterial = new THREE.MeshStandardMaterial({
    color: cssColor("--cp-border"),
    roughness: 1
  });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), groundMaterial);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.02;
  ground.receiveShadow = true;
  scene.add(ground);

  let currentState;
  let cameraAngle = viewAngles.front;
  let cameraRadius = 24;
  let cameraTargetY = 3.5;
  let dragging = false;
  let pointerStartX = 0;
  let angleAtPointerStart = 0;

  const createMaterial = (color, roughness = 0.78) =>
    new THREE.MeshStandardMaterial({
      color,
      roughness,
      metalness: 0.04
    });

  const createCanvasTexture = (draw, width = 256, height = 256) => {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    draw(context, width, height);

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.anisotropy = Math.min(
      8,
      renderer.capabilities.getMaxAnisotropy()
    );
    texture.encoding = THREE.sRGBEncoding;
    return texture;
  };

  const createSidingMaterial = (color) => {
    const baseColor = new THREE.Color(color);
    const base = `#${baseColor.getHexString()}`;
    const shadowColor = `#${baseColor.clone().multiplyScalar(0.58).getHexString()}`;
    const highlightColor = `#${baseColor.clone().lerp(new THREE.Color("white"), 0.24).getHexString()}`;

    const texture = createCanvasTexture((context, width, height) => {
      context.fillStyle = base;
      context.fillRect(0, 0, width, height);

      const courseHeight = 24;
      for (let y = 0; y <= height; y += courseHeight) {
        context.fillStyle = shadowColor;
        context.fillRect(0, y, width, 3);
        context.fillStyle = highlightColor;
        context.fillRect(0, y + 3, width, 2);
      }

      context.globalAlpha = 0.08;
      for (let x = 0; x < width; x += 32) {
        context.fillStyle = highlightColor;
        context.fillRect(x, 0, 1, height);
      }
      context.globalAlpha = 1;
    });
    texture.repeat.set(3.2, 6);

    return new THREE.MeshStandardMaterial({
      color: "white",
      map: texture,
      roughness: 0.74,
      metalness: 0.02
    });
  };

  const createShingleMaterial = () => {
    const texture = createCanvasTexture((context, width, height) => {
      context.fillStyle = "#191919";
      context.fillRect(0, 0, width, height);

      const courseHeight = 28;
      const shingleWidth = 42;
      for (let row = 0; row <= height / courseHeight; row += 1) {
        const y = row * courseHeight;
        context.fillStyle = row % 2 === 0 ? "#242424" : "#1d1d1d";
        context.fillRect(0, y, width, courseHeight - 2);
        context.fillStyle = "#080808";
        context.fillRect(0, y + courseHeight - 3, width, 3);

        const offset = row % 2 === 0 ? 0 : shingleWidth / 2;
        for (let x = -offset; x < width; x += shingleWidth) {
          context.fillStyle = "#0e0e0e";
          context.fillRect(x, y, 2, courseHeight - 3);
        }
      }
    });
    texture.repeat.set(5, 4);

    return new THREE.MeshStandardMaterial({
      color: "white",
      map: texture,
      roughness: 0.96,
      metalness: 0
    });
  };

  const addBox = (parent, dimensions, position, material, rotation = {}) => {
    const geometry = new THREE.BoxGeometry(
      dimensions.x,
      dimensions.y,
      dimensions.z
    );
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(position.x, position.y, position.z);
    mesh.rotation.set(rotation.x || 0, rotation.y || 0, rotation.z || 0);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };

  const disposeObject = (object) => {
    object.traverse((child) => {
      if (child.geometry) {
        child.geometry.dispose();
      }

      if (child.material) {
        const materials = Array.isArray(child.material)
          ? child.material
          : [child.material];
        materials.forEach((material) => {
          if (material.map) {
            material.map.dispose();
          }
          material.dispose();
        });
      }
    });
  };

  const clearShed = () => {
    while (shedGroup.children.length > 0) {
      const child = shedGroup.children.pop();
      disposeObject(child);
    }
  };

  const readState = () => {
    const formData = new FormData(controls);
    return {
      width: Number(formData.get("width")),
      length: Number(formData.get("length")),
      color: String(formData.get("shedColor")),
      trimColor: String(formData.get("trimColor") || "white"),
      windows: {
        front: Number(formData.get("frontWindows")),
        right: Number(formData.get("rightWindows")),
        rear: Number(formData.get("rearWindows")),
        left: Number(formData.get("leftWindows"))
      },
      shutters: formData.get("shutters") === "on",
      shutterColor: String(formData.get("shutterColor") || "black"),
      gardenBoxes: formData.get("gardenBoxes") === "on",
      gardenBoxColor: String(formData.get("gardenBoxColor") || "natural"),
      doorWindows: formData.get("doorWindows") === "on",
      doorColor: String(formData.get("doorColor") || "black"),
      dormer: formData.get("dormer") === "on",
      sideDoor: String(formData.get("sideDoor")),
      autoRotate: formData.get("autoRotate") === "on"
    };
  };

  const addWindow = ({
    parent,
    side,
    along,
    wallY,
    width,
    shutters,
    gardenBoxes,
    frameMaterial,
    glassMaterial,
    shutterMaterial,
    gardenBoxMaterial,
    shedWidth,
    shedDepth
  }) => {
    const windowHeight = side === "front" ? 2.85 : 2.35;
    const windowWidth = width;
    const windowY = wallY;
    const frameDepth = 0.16;
    const paneDepth = 0.08;
    const shutterWidth = 0.3;
    const frontOrRear = side === "front" || side === "rear";
    const sideDirection = side === "front" || side === "right" ? 1 : -1;

    if (frontOrRear) {
      const z = sideDirection * (shedDepth / 2 + frameDepth / 2 + 0.02);
      const glassZ = z + sideDirection * 0.08;
      addBox(
        parent,
        { x: windowWidth + 0.3, y: windowHeight + 0.3, z: frameDepth },
        { x: along, y: windowY, z },
        shutterMaterial
      );
      addBox(
        parent,
        { x: windowWidth, y: windowHeight, z: paneDepth },
        { x: along, y: windowY, z: glassZ },
        glassMaterial
      );

      addBox(
        parent,
        { x: 0.07, y: windowHeight, z: 0.06 },
        { x: along, y: windowY, z: glassZ + sideDirection * 0.06 },
        shutterMaterial
      );
      [-1, 1].forEach((row) => {
        addBox(
          parent,
          { x: windowWidth, y: 0.07, z: 0.06 },
          {
            x: along,
            y: windowY + row * (windowHeight / 6),
            z: glassZ + sideDirection * 0.06
          },
          frameMaterial
        );
      });

      if (shutters) {
        const offset = windowWidth / 2 + shutterWidth / 2 + 0.16;
        [-1, 1].forEach((direction) => {
          const shutterX = along + direction * offset;
          const shutterZ = z + sideDirection * 0.06;
          addBox(
            parent,
            { x: shutterWidth, y: windowHeight + 0.1, z: 0.12 },
            {
              x: shutterX,
              y: windowY,
              z: shutterZ
            },
            shutterMaterial
          );
          [-1, 1].forEach((rail) => {
            addBox(
              parent,
              { x: shutterWidth + 0.03, y: 0.09, z: 0.07 },
              {
                x: shutterX,
                y: windowY + rail * windowHeight * 0.28,
                z: shutterZ + sideDirection * 0.08
              },
              frameMaterial
            );
          });
        });

      }

      if (side === "front" && gardenBoxes) {
        const foliageMaterial = createMaterial("forestgreen", 0.8);
        const flowerMaterial = createMaterial("goldenrod", 0.7);
        const planterY = windowY - windowHeight / 2 - 0.28;
        const planterZ = z + sideDirection * 0.28;

        addBox(
          parent,
          { x: windowWidth + 0.5, y: 0.32, z: 0.42 },
          { x: along, y: planterY, z: planterZ },
          gardenBoxMaterial
        );

        [-0.32, 0, 0.32].forEach((plantOffset, index) => {
          addBox(
            parent,
            { x: 0.22, y: 0.32 + index * 0.04, z: 0.2 },
            {
              x: along + plantOffset * windowWidth,
              y: planterY + 0.27,
              z: planterZ + sideDirection * 0.04
            },
            index === 1 ? flowerMaterial : foliageMaterial
          );
        });
      }
      return;
    }

    const x = sideDirection * (shedWidth / 2 + frameDepth / 2 + 0.02);
    const glassX = x + sideDirection * 0.08;
    addBox(
      parent,
      { x: frameDepth, y: windowHeight + 0.3, z: windowWidth + 0.3 },
      { x, y: windowY, z: along },
      frameMaterial
    );
    addBox(
      parent,
      { x: paneDepth, y: windowHeight, z: windowWidth },
      { x: glassX, y: windowY, z: along },
      glassMaterial
    );

    addBox(
      parent,
      { x: 0.06, y: windowHeight, z: 0.07 },
      { x: glassX + sideDirection * 0.06, y: windowY, z: along },
      frameMaterial
    );
    [-1, 1].forEach((row) => {
      addBox(
        parent,
        { x: 0.06, y: 0.07, z: windowWidth },
        {
          x: glassX + sideDirection * 0.06,
          y: windowY + row * (windowHeight / 6),
          z: along
        },
        frameMaterial
      );
    });

    if (shutters) {
      const offset = windowWidth / 2 + shutterWidth / 2 + 0.16;
      [-1, 1].forEach((direction) => {
        const shutterX = x + sideDirection * 0.06;
        const shutterZ = along + direction * offset;
        addBox(
          parent,
          { x: 0.12, y: windowHeight + 0.1, z: shutterWidth },
          {
            x: shutterX,
            y: windowY,
            z: shutterZ
          },
          shutterMaterial
        );
        [-1, 1].forEach((rail) => {
          addBox(
            parent,
            { x: 0.07, y: 0.09, z: shutterWidth + 0.03 },
            {
              x: shutterX + sideDirection * 0.08,
              y: windowY + rail * windowHeight * 0.28,
              z: shutterZ
            },
            frameMaterial
          );
        });
      });
    }
  };

  const addDoor = ({
    parent,
    side,
    doubleDoor,
    wallBase,
    bodyMaterial,
    trimMaterial,
    glassMaterial,
    doorWindows,
    doorColor,
    shedWidth,
    shedDepth
  }) => {
    const doorHeight = 5.15;
    const doorWidth = doubleDoor ? Math.min(4.8, shedWidth * 0.39) : 2.6;
    const doorY = wallBase + doorHeight / 2;
    const doorMaterial = createMaterial(doorColors[doorColor], 0.78);
    const panelMaterial = createMaterial(doorDetailColors[doorColor], 0.7);
    const hardwareMaterial = createMaterial("black", 0.45);

    if (side === "front") {
      const z = shedDepth / 2 + 0.1;
      addBox(
        parent,
        { x: doorWidth + 0.28, y: doorHeight + 0.2, z: 0.16 },
        { x: 0, y: doorY, z },
        trimMaterial
      );
      addBox(
        parent,
        { x: doorWidth, y: doorHeight, z: 0.12 },
        { x: 0, y: doorY, z: z + 0.08 },
        doorMaterial
      );

      if (doubleDoor) {
        const leafWidth = doorWidth / 2;
        const glassHeight = 0.76;
        const glassWidth = leafWidth - 0.28;
        const glassY = wallBase + doorHeight - glassHeight / 2 - 0.14;

        addBox(
          parent,
          { x: 0.1, y: doorHeight, z: 0.08 },
          { x: 0, y: doorY, z: z + 0.16 },
          trimMaterial
        );

        [-1, 1].forEach((leafDirection) => {
          const leafCenter = leafDirection * leafWidth / 2;

          if (doorWindows) {
            addBox(
              parent,
              { x: glassWidth + 0.12, y: glassHeight + 0.12, z: 0.08 },
              { x: leafCenter, y: glassY, z: z + 0.16 },
              trimMaterial
            );
            addBox(
              parent,
              { x: glassWidth, y: glassHeight, z: 0.06 },
              { x: leafCenter, y: glassY, z: z + 0.21 },
              glassMaterial
            );

            [-1.5, -0.5, 0.5, 1.5].forEach((panePosition) => {
              addBox(
                parent,
                { x: 0.045, y: glassHeight, z: 0.05 },
                {
                  x: leafCenter + panePosition * (glassWidth / 4),
                  y: glassY,
                  z: z + 0.26
                },
                trimMaterial
              );
            });
          }

          const plankTop = doorWindows
            ? glassY - glassHeight / 2 - 0.12
            : wallBase + doorHeight - 0.14;
          const plankBottom = wallBase + 0.08;
          const plankHeight = plankTop - plankBottom;
          const plankCenterY = plankBottom + plankHeight / 2;
          const plankCount = 4;

          for (let index = 1; index < plankCount; index += 1) {
            addBox(
              parent,
              { x: 0.045, y: plankHeight, z: 0.055 },
              {
                x:
                  leafCenter -
                  leafWidth / 2 +
                  (leafWidth / plankCount) * index,
                y: plankCenterY,
                z: z + 0.19
              },
              panelMaterial
            );
          }

          [wallBase + 1.5, wallBase + 3.15].forEach((railY) => {
            addBox(
              parent,
              { x: leafWidth - 0.16, y: 0.16, z: 0.075 },
              { x: leafCenter, y: railY, z: z + 0.21 },
              panelMaterial
            );
          });

          [1.05, 2.75, 4.25].forEach((hingeY) => {
            addBox(
              parent,
              { x: 0.22, y: 0.08, z: 0.1 },
              {
                x: leafDirection * (doorWidth / 2 - 0.08),
                y: wallBase + hingeY,
                z: z + 0.23
              },
              hardwareMaterial
            );
          });
        });

        addBox(
          parent,
          { x: 0.1, y: 0.24, z: 0.12 },
          { x: -0.14, y: wallBase + 2.15, z: z + 0.26 },
          hardwareMaterial
        );
        addBox(
          parent,
          { x: 0.1, y: 0.24, z: 0.12 },
          { x: 0.14, y: wallBase + 2.15, z: z + 0.26 },
          hardwareMaterial
        );
      }
      return;
    }

    const direction = side === "right" ? 1 : -1;
    const x = direction * (shedWidth / 2 + 0.1);
    addBox(
      parent,
      { x: 0.16, y: doorHeight + 0.2, z: doorWidth + 0.28 },
      { x, y: doorY, z: 0 },
      trimMaterial
    );
    addBox(
      parent,
      { x: 0.12, y: doorHeight, z: doorWidth },
      { x: x + direction * 0.08, y: doorY, z: 0 },
      doorMaterial
    );

    if (doorWindows) {
      const windowY = wallBase + doorHeight - 1.0;
      addBox(
        parent,
        { x: 0.08, y: 1.15, z: 1.35 },
        { x: x + direction * 0.16, y: windowY, z: 0 },
        trimMaterial
      );
      addBox(
        parent,
        { x: 0.06, y: 0.95, z: 1.15 },
        { x: x + direction * 0.21, y: windowY, z: 0 },
        glassMaterial
      );
      addBox(
        parent,
        { x: 0.05, y: 0.95, z: 0.06 },
        { x: x + direction * 0.26, y: windowY, z: 0 },
        trimMaterial
      );
      addBox(
        parent,
        { x: 0.05, y: 0.06, z: 1.15 },
        { x: x + direction * 0.26, y: windowY, z: 0 },
        trimMaterial
      );
    }
    [1.0, 2.35].forEach((railY) => {
      addBox(
        parent,
        { x: 0.06, y: 0.1, z: doorWidth - 0.32 },
        { x: x + direction * 0.18, y: wallBase + railY, z: 0 },
        panelMaterial
      );
    });
  };

  const addDormer = ({
    parent,
    wallTop,
    roofRise,
    shedWidth,
    shedDepth,
    bodyMaterial,
    roofMaterial,
    trimMaterial,
    glassMaterial
  }) => {
    const dormerWidth = THREE.MathUtils.clamp(shedWidth * 0.72, 5.8, 12);
    const dormerHeight = 0.9;
    const dormerDepth = 1.6;
    const roofRun = shedDepth / 2;
    const frontZ = Math.min(shedDepth / 2 - 0.7, shedDepth * 0.3);
    const backZ = frontZ - dormerDepth;
    const baseFrontY =
      wallTop + roofRise * (1 - frontZ / roofRun);
    const baseBackY =
      wallTop + roofRise * (1 - backZ / roofRun);
    const topFrontY = baseFrontY + dormerHeight;
    const topBackY = baseBackY + 0.18;
    const centerY = (baseFrontY + topFrontY) / 2;
    const centerZ = (frontZ + backZ) / 2;
    const windowZ = frontZ + 0.1;

    addBox(
      parent,
      { x: dormerWidth, y: dormerHeight, z: 0.1 },
      { x: 0, y: centerY, z: windowZ },
      bodyMaterial
    );
    addBox(
      parent,
      { x: dormerWidth, y: dormerHeight - 0.14, z: 0.07 },
      { x: 0, y: centerY, z: windowZ + 0.09 },
      glassMaterial
    );

    const casingWidth = 0.14;
    const casingZ = windowZ + 0.16;
    [-1, 1].forEach((direction) => {
      addBox(
        parent,
        {
          x: casingWidth,
          y: dormerHeight + casingWidth * 2,
          z: 0.12
        },
        {
          x: direction * (dormerWidth / 2 + casingWidth / 2),
          y: centerY,
          z: casingZ
        },
        trimMaterial
      );
    });
    [-1, 1].forEach((direction) => {
      addBox(
        parent,
        {
          x: dormerWidth + casingWidth * 2,
          y: casingWidth,
          z: 0.12
        },
        {
          x: 0,
          y: centerY + direction * (dormerHeight / 2 + casingWidth / 2),
          z: casingZ
        },
        trimMaterial
      );
    });

    const cheekMaterial = bodyMaterial.clone();
    cheekMaterial.side = THREE.DoubleSide;
    const cheekGeometry = (x) => {
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute(
        "position",
        new THREE.Float32BufferAttribute(
          [
            x, baseFrontY, frontZ,
            x, topFrontY, frontZ,
            x, topBackY, backZ,
            x, baseBackY, backZ
          ],
          3
        )
      );
      geometry.setIndex([0, 1, 2, 0, 2, 3]);
      geometry.computeVertexNormals();
      const mesh = new THREE.Mesh(geometry, cheekMaterial);
      mesh.castShadow = true;
      parent.add(mesh);
    };
    cheekGeometry(-dormerWidth / 2);
    cheekGeometry(dormerWidth / 2);

    const roofDelta = topBackY - topFrontY;
    const dormerRoofLength = Math.sqrt(
      dormerDepth ** 2 + roofDelta ** 2
    );
    const dormerRoofAngle = Math.atan2(roofDelta, dormerDepth);
    addBox(
      parent,
      {
        x: dormerWidth + 0.5,
        y: 0.12,
        z: dormerRoofLength + 0.35
      },
      {
        x: 0,
        y: (topFrontY + topBackY) / 2 + 0.08,
        z: centerZ
      },
      roofMaterial,
      { x: dormerRoofAngle }
    );

    const paneCount = THREE.MathUtils.clamp(
      Math.round(dormerWidth / 0.7),
      8,
      14
    );
    const paneWidth = dormerWidth / paneCount;
    for (let index = 1; index < paneCount; index += 1) {
      addBox(
        parent,
        { x: 0.05, y: dormerHeight - 0.14, z: 0.05 },
        {
          x: -dormerWidth / 2 + paneWidth * index,
          y: centerY,
          z: casingZ + 0.05
        },
        trimMaterial
      );
    }

    addBox(
      parent,
      { x: dormerWidth + 0.55, y: 0.16, z: 0.22 },
      {
        x: 0,
        y: topFrontY + 0.13,
        z: frontZ + 0.02
      },
      trimMaterial
    );

    const roofBaseDelta = baseBackY - baseFrontY;
    const flashingLength = Math.sqrt(
      dormerDepth ** 2 + roofBaseDelta ** 2
    );
    const flashingAngle = Math.atan2(roofBaseDelta, dormerDepth);
    [-1, 1].forEach((direction) => {
      addBox(
        parent,
        { x: 0.14, y: 0.1, z: flashingLength },
        {
          x: direction * (dormerWidth / 2 + 0.05),
          y: (baseFrontY + baseBackY) / 2 + 0.04,
          z: centerZ
        },
        trimMaterial,
        { x: flashingAngle }
      );
    });
  };

  const buildShed = (state) => {
    clearShed();

    const facadeWidth = state.length;
    const sideDepth = state.width;
    const foundationHeight = 0.34;
    const wallHeight = 6.3;
    const wallBase = foundationHeight;
    const wallTop = wallBase + wallHeight;
    const roofRise = THREE.MathUtils.clamp(sideDepth * 0.24, 2.2, 4.0);
    const bodyMaterial = createSidingMaterial(bodyColors[state.color]);
    const trimMaterial = createMaterial(trimColors[state.trimColor], 0.62);
    const roofMaterial = createShingleMaterial();
    const glassMaterial = createMaterial(cssColor("--cp-link"), 0.3);
    const shutterMaterial = createMaterial(
      shutterColors[state.shutterColor],
      0.72
    );
    const gardenBoxMaterial = createMaterial(
      gardenBoxColors[state.gardenBoxColor],
      0.84
    );
    const foundationMaterial = createMaterial(cssColor("--cp-border-strong"), 0.95);

    addBox(
      shedGroup,
      {
        x: facadeWidth + 0.5,
        y: foundationHeight,
        z: sideDepth + 0.5
      },
      {
        x: 0,
        y: foundationHeight / 2,
        z: 0
      },
      foundationMaterial
    );

    addBox(
      shedGroup,
      {
        x: facadeWidth,
        y: wallHeight,
        z: sideDepth
      },
      {
        x: 0,
        y: wallBase + wallHeight / 2,
        z: 0
      },
      bodyMaterial
    );

    [-1, 1].forEach((xDirection) => {
      [-1, 1].forEach((zDirection) => {
        addBox(
          shedGroup,
          { x: 0.24, y: wallHeight + 0.08, z: 0.24 },
          {
            x: xDirection * (facadeWidth / 2 + 0.03),
            y: wallBase + wallHeight / 2,
            z: zDirection * (sideDepth / 2 + 0.03)
          },
          trimMaterial
        );
      });
    });

    const gableShape = new THREE.Shape();
    gableShape.moveTo(-sideDepth / 2, 0);
    gableShape.lineTo(sideDepth / 2, 0);
    gableShape.lineTo(0, roofRise);
    gableShape.closePath();

    const rightGable = new THREE.Mesh(
      new THREE.ShapeGeometry(gableShape),
      bodyMaterial
    );
    rightGable.position.set(facadeWidth / 2 + 0.01, wallTop, 0);
    rightGable.rotation.y = Math.PI / 2;
    rightGable.castShadow = true;
    shedGroup.add(rightGable);

    const leftGable = new THREE.Mesh(
      new THREE.ShapeGeometry(gableShape),
      bodyMaterial
    );
    leftGable.position.set(-facadeWidth / 2 - 0.01, wallTop, 0);
    leftGable.rotation.y = -Math.PI / 2;
    leftGable.castShadow = true;
    shedGroup.add(leftGable);

    const roofRun = sideDepth / 2 + 0.45;
    const roofSlope = Math.sqrt(roofRun ** 2 + roofRise ** 2);
    const roofAngle = Math.atan2(roofRise, roofRun);

    addBox(
      shedGroup,
      {
        x: facadeWidth + 0.9,
        y: 0.18,
        z: roofSlope + 0.12
      },
      {
        x: 0,
        y: wallTop + roofRise / 2,
        z: roofRun / 2
      },
      roofMaterial,
      { x: roofAngle }
    );

    addBox(
      shedGroup,
      {
        x: facadeWidth + 0.9,
        y: 0.18,
        z: roofSlope + 0.12
      },
      {
        x: 0,
        y: wallTop + roofRise / 2,
        z: -roofRun / 2
      },
      roofMaterial,
      { x: -roofAngle }
    );

    [-1, 1].forEach((xDirection) => {
      addBox(
        shedGroup,
        { x: 0.18, y: 0.16, z: roofSlope + 0.16 },
        {
          x: xDirection * (facadeWidth / 2 + 0.46),
          y: wallTop + roofRise / 2,
          z: roofRun / 2
        },
        trimMaterial,
        { x: roofAngle }
      );
      addBox(
        shedGroup,
        { x: 0.18, y: 0.16, z: roofSlope + 0.16 },
        {
          x: xDirection * (facadeWidth / 2 + 0.46),
          y: wallTop + roofRise / 2,
          z: -roofRun / 2
        },
        trimMaterial,
        { x: -roofAngle }
      );
    });

    addBox(
      shedGroup,
      { x: facadeWidth + 1.0, y: 0.2, z: 0.22 },
      { x: 0, y: wallTop + roofRise + 0.05, z: 0 },
      roofMaterial
    );

    [-1, 1].forEach((zDirection) => {
      addBox(
        shedGroup,
        { x: facadeWidth + 0.95, y: 0.24, z: 0.22 },
        {
          x: 0,
          y: wallTop + 0.03,
          z: zDirection * (sideDepth / 2 + 0.46)
        },
        trimMaterial
      );

      [-1, 1].forEach((xDirection) => {
        addBox(
          shedGroup,
          { x: 0.28, y: 0.3, z: 0.28 },
          {
            x: xDirection * (facadeWidth / 2 + 0.46),
            y: wallTop + 0.04,
            z: zDirection * (sideDepth / 2 + 0.46)
          },
          trimMaterial
        );
      });
    });

    addDoor({
      parent: shedGroup,
      side: "front",
      doubleDoor: true,
      wallBase,
      bodyMaterial,
      trimMaterial,
      glassMaterial,
      doorWindows: state.doorWindows,
      doorColor: state.doorColor,
      shedWidth: facadeWidth,
      shedDepth: sideDepth
    });

    if (state.sideDoor === "left" || state.sideDoor === "both") {
      addDoor({
        parent: shedGroup,
        side: "left",
        doubleDoor: false,
        wallBase,
        bodyMaterial,
        trimMaterial,
        glassMaterial,
        doorWindows: state.doorWindows,
        doorColor: state.doorColor,
        shedWidth: facadeWidth,
        shedDepth: sideDepth
      });
    }

    if (state.sideDoor === "right" || state.sideDoor === "both") {
      addDoor({
        parent: shedGroup,
        side: "right",
        doubleDoor: false,
        wallBase,
        bodyMaterial,
        trimMaterial,
        glassMaterial,
        doorWindows: state.doorWindows,
        doorColor: state.doorColor,
        shedWidth: facadeWidth,
        shedDepth: sideDepth
      });
    }

    const windowY = wallBase + 3.45;
    const frontDoorWidth = Math.min(4.8, facadeWidth * 0.39);
    const frontWindowWidth = Math.min(
      1.3,
      Math.max(1.1, facadeWidth * 0.14)
    );

    const positionsFor = (side, count) => {
      if (count === 0) {
        return [];
      }

      if (side === "front") {
        const doorEdge = frontDoorWidth / 2;
        const wallEdge = facadeWidth / 2;
        const offset = (doorEdge + wallEdge) / 2;
        return count === 1 ? [-offset] : [-offset, offset];
      }

      if (side === "rear") {
        return count === 1 ? [0] : [-facadeWidth * 0.25, facadeWidth * 0.25];
      }

      const sideHasDoor =
        state.sideDoor === side || state.sideDoor === "both";

      if (sideHasDoor) {
        return count === 1
          ? [-sideDepth * 0.28]
          : [-sideDepth * 0.3, sideDepth * 0.3];
      }

      return count === 1
        ? [0]
        : [-sideDepth * 0.25, sideDepth * 0.25];
    };

    ["front", "right", "rear", "left"].forEach((side) => {
      const windowWidth =
        side === "front"
          ? frontWindowWidth
          : Math.min(1.45, sideDepth * 0.16);

      positionsFor(side, state.windows[side]).forEach((position) => {
        addWindow({
          parent: shedGroup,
          side,
          along: position,
          wallY: windowY,
          width: windowWidth,
          shutters: state.shutters,
          gardenBoxes: state.gardenBoxes,
          frameMaterial: trimMaterial,
          glassMaterial,
          shutterMaterial,
          gardenBoxMaterial,
          shedWidth: facadeWidth,
          shedDepth: sideDepth
        });
      });
    });

    if (state.dormer) {
      addDormer({
        parent: shedGroup,
        wallTop,
        roofRise,
        shedWidth: facadeWidth,
        shedDepth: sideDepth,
        bodyMaterial,
        roofMaterial,
        trimMaterial,
        glassMaterial
      });
    }

    cameraRadius = Math.max(state.width, state.length) * 1.35 + 8;
    cameraTargetY = (wallTop + roofRise) * 0.48;
  };

  const setCameraPosition = () => {
    camera.position.set(
      Math.sin(cameraAngle) * cameraRadius,
      cameraTargetY + cameraRadius * 0.28,
      Math.cos(cameraAngle) * cameraRadius
    );
    camera.lookAt(0, cameraTargetY, 0);
  };

  const updateSummary = (state) => {
    const totalWindows = Object.values(state.windows).reduce(
      (total, count) => total + count,
      0
    );
    const optionalWindows =
      state.windows.right + state.windows.rear + state.windows.left;
    const sideDoorCount =
      state.sideDoor === "both" ? 2 : state.sideDoor === "none" ? 0 : 1;
    const colorName =
      state.color.charAt(0).toUpperCase() + state.color.slice(1);
    const doorLabel = {
      none: "None",
      left: "Left side",
      right: "Right side",
      both: "Both sides"
    }[state.sideDoor];

    document.querySelector("[data-width-output]").textContent = `${state.width} ft`;
    document.querySelector("[data-length-output]").textContent = `${state.length} ft`;
    document.querySelector("[data-builder-size]").textContent =
      `${state.width}′ W × ${state.length}′ L`;
    document.querySelector("[data-builder-color]").textContent = colorName;
    document.querySelector("[data-builder-trim]").textContent =
      state.trimColor.charAt(0).toUpperCase() + state.trimColor.slice(1);
    document.querySelector("[data-builder-front-door]").textContent =
      `${state.doorColor.charAt(0).toUpperCase() + state.doorColor.slice(1)} · ${state.doorWindows ? "transoms" : "solid"}`;
    document.querySelector("[data-builder-windows]").textContent =
      optionalWindows > 0
        ? `${state.windows.front} front + ${optionalWindows} other`
        : `${state.windows.front} front`;
    document.querySelector("[data-builder-shutters]").textContent =
      state.shutters
        ? `Yes · ${state.shutterColor.charAt(0).toUpperCase() + state.shutterColor.slice(1)}`
        : "No";
    document.querySelector("[data-builder-boxes]").textContent =
      state.gardenBoxes
        ? `Yes · ${state.gardenBoxColor === "natural" ? "Natural wood" : state.gardenBoxColor.charAt(0).toUpperCase() + state.gardenBoxColor.slice(1)}`
        : "No";
    document.querySelector("[data-builder-dormer]").textContent =
      state.dormer ? "Yes" : "No";
    document.querySelector("[data-builder-door]").textContent = doorLabel;

    const featureParts = [
      `${colorName} ${state.width}-foot-wide × ${state.length}-foot-long shed`,
      `${state.trimColor} trim`,
      `${state.doorColor} double doors ${state.doorWindows ? "with transom windows" : "without door windows"}`,
      `${state.windows.front} front ${state.windows.front === 1 ? "window" : "windows"}`,
      optionalWindows > 0
        ? `${optionalWindows} optional side or rear ${optionalWindows === 1 ? "window" : "windows"}`
        : "no optional side or rear windows",
      state.shutters ? "with shutters" : "without shutters",
      state.gardenBoxes ? "with front flower boxes" : "without flower boxes",
      state.dormer ? "with a dormer" : "without a dormer",
      sideDoorCount > 0 ? `${doorLabel.toLowerCase()} door configuration` : "no side door"
    ];
    document.querySelector("[data-shed-description]").textContent =
      `${featureParts.join(", ")}.`;
  };

  const updateActiveView = (view) => {
    document.querySelectorAll("[data-shed-view]").forEach((button) => {
      button.classList.toggle("active", button.dataset.shedView === view);
    });
  };

  const rebuild = () => {
    currentState = readState();

    const totalWindows = Object.values(currentState.windows).reduce(
      (total, count) => total + count,
      0
    );

    if (currentState.windows.front === 0 && currentState.gardenBoxes) {
      controls.elements.gardenBoxes.checked = false;
      currentState.gardenBoxes = false;
    }

    if (totalWindows === 0 && currentState.shutters) {
      controls.elements.shutters.checked = false;
      currentState.shutters = false;
    }

    controls.elements.gardenBoxes.disabled =
      currentState.windows.front === 0;
    controls.elements.gardenBoxColor.disabled =
      !currentState.gardenBoxes;
    controls.elements.shutters.disabled = totalWindows === 0;
    controls.elements.shutterColor.disabled =
      !currentState.shutters;

    buildShed(currentState);
    updateSummary(currentState);
    setCameraPosition();
  };

  const resizeRenderer = () => {
    const width = Math.max(1, canvasHost.clientWidth);
    const height = Math.max(1, canvasHost.clientHeight);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  };

  controls.addEventListener("change", rebuild);
  controls.addEventListener("input", (event) => {
    if (event.target.matches('input[type="range"]')) {
      rebuild();
    }
  });
  controls.addEventListener("reset", () => {
    window.setTimeout(() => {
      cameraAngle = viewAngles.front;
      updateActiveView("front");
      rebuild();
    }, 0);
  });

  document.querySelectorAll("[data-shed-view]").forEach((button) => {
    button.addEventListener("click", () => {
      const view = button.dataset.shedView;
      cameraAngle = viewAngles[view];
      controls.elements.autoRotate.checked = false;
      currentState.autoRotate = false;
      updateActiveView(view);
      setCameraPosition();
    });
  });

  renderer.domElement.addEventListener("pointerdown", (event) => {
    dragging = true;
    pointerStartX = event.clientX;
    angleAtPointerStart = cameraAngle;
    controls.elements.autoRotate.checked = false;
    if (currentState) {
      currentState.autoRotate = false;
    }
    updateActiveView("");
    renderer.domElement.setPointerCapture(event.pointerId);
  });

  renderer.domElement.addEventListener("pointermove", (event) => {
    if (!dragging) {
      return;
    }
    cameraAngle = angleAtPointerStart + (event.clientX - pointerStartX) * 0.012;
    setCameraPosition();
  });

  const finishDrag = (event) => {
    dragging = false;
    if (renderer.domElement.hasPointerCapture(event.pointerId)) {
      renderer.domElement.releasePointerCapture(event.pointerId);
    }
  };

  renderer.domElement.addEventListener("pointerup", finishDrag);
  renderer.domElement.addEventListener("pointercancel", finishDrag);

  renderer.domElement.addEventListener(
    "wheel",
    (event) => {
      event.preventDefault();
      cameraRadius = THREE.MathUtils.clamp(
        cameraRadius + event.deltaY * 0.015,
        12,
        58
      );
      setCameraPosition();
    },
    { passive: false }
  );

  const resizeObserver = new ResizeObserver(resizeRenderer);
  resizeObserver.observe(canvasHost);

  const animate = () => {
    window.requestAnimationFrame(animate);

    if (currentState?.autoRotate && !dragging) {
      cameraAngle += 0.0035;
      setCameraPosition();
      updateActiveView("");
    }

    renderer.render(scene, camera);
  };

  resizeRenderer();
  rebuild();
  updateActiveView("front");
  renderStatus.hidden = true;
  animate();
})();
