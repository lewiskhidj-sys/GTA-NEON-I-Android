// Small, render-only scene polish for the playable character and the vehicle
// they are driving. A pair of tiny procedural textures supplies soft grounding
// and a subtle neon underglow without a post-processing pass, extra lights,
// external assets, or changes to collision/gameplay geometry.
GAME.visuals = (function () {
  var playerShadow = null, vehicleShadow = null, vehicleGlow = null;

  function radialTexture(neon) {
    var canvas = document.createElement('canvas');
    canvas.width = canvas.height = 64;
    var ctx = canvas.getContext('2d');
    var gradient = ctx.createRadialGradient(32, 32, 2, 32, 32, 32);
    if (neon) {
      gradient.addColorStop(0, 'rgba(48,225,255,0.48)');
      gradient.addColorStop(0.24, 'rgba(66,206,255,0.34)');
      gradient.addColorStop(0.55, 'rgba(255,57,166,0.18)');
      gradient.addColorStop(1, 'rgba(255,57,166,0)');
    } else {
      gradient.addColorStop(0, 'rgba(3,5,15,0.58)');
      gradient.addColorStop(0.38, 'rgba(3,5,15,0.38)');
      gradient.addColorStop(0.78, 'rgba(3,5,15,0.10)');
      gradient.addColorStop(1, 'rgba(3,5,15,0)');
    }
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 64, 64);
    var texture = new THREE.CanvasTexture(canvas);
    texture.minFilter = THREE.LinearFilter;
    texture.magFilter = THREE.LinearFilter;
    texture.generateMipmaps = false;
    texture.needsUpdate = true;
    return texture;
  }

  function makeGroundPlane(scene, texture, materialOptions, order) {
    var mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial(materialOptions));
    mesh.rotation.order = 'YXZ';
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.y = 0.045;
    mesh.renderOrder = order;
    mesh.frustumCulled = false;
    scene.add(mesh);
    return mesh;
  }

  function init(scene) {
    var ground = radialTexture(false);
    var neon = radialTexture(true);
    playerShadow = makeGroundPlane(scene, ground, {
      map: ground, transparent: true, opacity: 0.38, depthWrite: false,
      polygonOffset: true, polygonOffsetFactor: -1, toneMapped: false
    }, 2);
    vehicleShadow = makeGroundPlane(scene, ground, {
      map: ground, transparent: true, opacity: 0.44, depthWrite: false,
      polygonOffset: true, polygonOffsetFactor: -1, toneMapped: false
    }, 2);
    vehicleGlow = makeGroundPlane(scene, neon, {
      map: neon, transparent: true, opacity: 0, blending: THREE.AdditiveBlending,
      depthWrite: false, toneMapped: false
    }, 3);
    playerShadow.visible = vehicleShadow.visible = vehicleGlow.visible = false;
  }

  function hideAll() {
    if (playerShadow) playerShadow.visible = false;
    if (vehicleShadow) vehicleShadow.visible = false;
    if (vehicleGlow) vehicleGlow.visible = false;
  }

  function placeShadow(mesh, x, z, floorY, height, width, length, baseOpacity, heading) {
    var spread = 1 + Math.min(height * 0.045, 0.6);
    mesh.visible = true;
    mesh.position.set(x, floorY + 0.045, z);
    mesh.rotation.set(-Math.PI / 2, heading || 0, 0);
    mesh.scale.set(width * spread, length * spread, 1);
    mesh.material.opacity = baseOpacity / (1 + height * 0.18);
  }

  function update() {
    var P = GAME.player;
    if (!playerShadow || !P || !GAME.started || P.state !== 'alive' || P.swimming || P.mesh && !P.inCar && !P.mesh.visible) {
      hideAll();
      return;
    }

    var car = P.inCar && P.car ? P.car : null;
    var actor = car ? car.pos : P.pos;
    if (!actor || P.interior) {
      hideAll();
      return;
    }

    var x = actor.x, z = actor.z;
    var inWater = GAME.city.isInWater(x, z, actor.y);
    var floorY = inWater ? GAME.city.seaY(x, z) : GAME.city.groundY(x, z);
    var offset = car ? (car.spec.wheelH || (car.spec.boat ? 0.22 : 0.12)) : 0.08;
    var height = Math.max(0, actor.y - floorY - offset);

    if (car) {
      var spec = car.spec || {};
      var width = Math.max(0.65, Math.min(4.2, (spec.w || 1.7) * 1.35));
      var length = Math.max(1.1, Math.min(11, (spec.l || 3.8) * 0.78));
      var heading = car.heading || 0;
      placeShadow(vehicleShadow, x, z, floorY, height, width, length, inWater ? 0.12 : 0.44, heading);
      playerShadow.visible = false;
      vehicleGlow.visible = true;
      vehicleGlow.position.set(x, floorY + 0.065, z);
      vehicleGlow.rotation.set(-Math.PI / 2, heading, 0);
      vehicleGlow.scale.set(width * (1.65 + Math.min(height * 0.03, 0.5)), length * (1.65 + Math.min(height * 0.03, 0.5)), 1);
      var night = U.clamp((0.68 - GAME.timeOfDay) / 0.58, 0, 1);
      vehicleGlow.material.opacity = night * (inWater ? 0.30 : 0.24) / (1 + height * 0.12);
      vehicleGlow.visible = vehicleGlow.material.opacity > 0.01;
    } else {
      placeShadow(playerShadow, x, z, floorY, height, 0.9, 1.25, inWater ? 0.12 : 0.38, P.heading || 0);
      vehicleShadow.visible = false;
      vehicleGlow.visible = false;
    }
  }

  return { init: init, update: update };
})();
