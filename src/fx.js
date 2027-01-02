// 화면 효과 14가지: 풀과 꽃, 쌓인 눈, 창문 빛(dressing.js), 낮은 해의 그림자, 구석 그늘, 땅 얼룩, 바다 비침, 젖은 반짝임, 각진 요철,
// 등불 번짐, 얕은 물 빛무늬, 잎 역광, 뱃사공 윤곽광, 먼 안개.
// 콘솔에서 game.fx.set(false, 'ao') 처럼 하나씩 끄고 켤 수 있다.
const FX = (() => {
  const NAMES = ['shadow', 'ao', 'noise', 'reflect', 'rough', 'normal', 'bloom', 'caustic', 'sss', 'rim', 'fog', 'grass', 'snow', 'pane'];
  // 느린 기기에서는 무거운 것부터 차례로 끈다
  const HEAVY = ['reflect', 'ao', 'shadow'];
  const ladder = () => {
    const on = Object.fromEntries(NAMES.map(n => [n, true]));
    let tier = 0;
    return {
      on,
      get tier() { return tier; },
      has: n => on[n] && !HEAVY.slice(0, tier).includes(n),
      set: (v, ...names) => (names.length ? names : NAMES).forEach(n => { if (n in on) on[n] = v; }),
      // 꺼 둔 효과는 건너뛰고, 실제로 하나를 껐거나 되살렸을 때만 true
      lower: () => { while (tier < HEAVY.length) if (on[HEAVY[tier++]]) return true; return false; },
      // 설정에서 직접 켜면 느려서 꺼 둔 것도 다시 켠다
      reset: () => { tier = 0; },
      raise: () => { while (tier > 0) if (on[HEAVY[--tier]]) return true; return false; },
      get left() { return HEAVY.slice(tier).some(n => on[n]); },
    };
  };

  // 바다 셰이더가 함께 쓰는 값 (world.js 가 seaU 에 넣는다)
  const SEA = { uRefOn: { value: 0 }, uCaus: { value: 0 }, uRef: { value: null }, uRefMat: { value: null } };
  // 섬의 물 색. newlands.js, farlands.js, scenery.js 에서 물에 쓴다
  const WATER = [0x8fd8d8, 0x4fb8d4, 0x7fb8e0, 0x5ab0b8];
  // 눈이 쌓인 정도 (dressing.js 가 넣는다)
  const SNOW = { uSnow: { value: 0 } };

  const NOISE = `float fxh(vec3 p){ p=fract(p*.3183+vec3(.1,.2,.3)); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
    float fxn(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.-2.*f);
      return mix(mix(mix(fxh(i),fxh(i+vec3(1,0,0)),f.x),mix(fxh(i+vec3(0,1,0)),fxh(i+vec3(1,1,0)),f.x),f.y),
                 mix(mix(fxh(i+vec3(0,0,1)),fxh(i+vec3(1,0,1)),f.x),mix(fxh(i+vec3(0,1,1)),fxh(i+vec3(1,1,1)),f.x),f.y),f.z); }`;

  // kind: ground(땅), rock(바위), leaf(잎·풀), hero(뱃사공)
  // snow: 눈이 쌓이는 것. 'land' 는 섬, 'ship' 은 배 (배는 움직여도 무늬가 따라가게 제 좌표를 쓴다)
  const patch = (mat, kind, U, snow) => {
    const floor = kind === 'floor', ground = kind === 'ground' || floor, rock = kind === 'rock';
    mat.onBeforeCompile = s => {
      Object.assign(s.uniforms, U, SNOW);
      s.vertexShader = 'varying vec3 vFxW,vFxL;\n' + s.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
        vFxL=transformed;
        { vec4 w=vec4(transformed,1.);
          #ifdef USE_INSTANCING
          w=instanceMatrix*w;
          #endif
          vFxW=(modelMatrix*w).xyz; }`);
      let f = `varying vec3 vFxW,vFxL; uniform float uSnow,uNoise,uRough2,uNormal,uSSS,uRim,uDay; uniform vec3 uSunV,uSunC;\n${NOISE}\n` + s.fragmentShader;
      if (ground) f = f.replace('#include <color_fragment>', `#include <color_fragment>
        float fxD=length(vViewPosition);
        float fxWet=${floor ? '0.' : '1.-smoothstep(.35,1.25,vFxW.y+(fxn(vFxW*.7)-.5)*.8)'}; // 실내 바닥은 젖지 않는다
        if(uNoise>.5){
          float big=fxn(vFxW*.11), mid=fxn(vFxW*.75), fine=fxn(vFxW*5.5);
          diffuseColor.rgb*=1.+(big-.5)*.42+(mid-.5)*.22+(fine-.5)*.18*(1.-smoothstep(12.,45.,fxD));
          diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.08,1.,.86),smoothstep(.5,.75,big)); }
        if(uRough2>.5) diffuseColor.rgb*=1.-.3*fxWet;`);
      // 작은 삼각 면마다 기울기를 조금씩 달리해, 각진 그림체에 맞는 요철을 낸다
      if (ground || rock) f = f.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        { float fd=length(vViewPosition);
          if(uNormal>.5 && fd<45.){
            vec2 q=vFxW.xz/${ground ? '.9' : '.55'}; q.x+=q.y*.5;
            vec2 i=floor(q), fr=fract(q);
            float h00=fxh(vec3(i,1.)), h10=fxh(vec3(i+vec2(1,0),1.)), h01=fxh(vec3(i+vec2(0,1),1.)), h11=fxh(vec3(i+vec2(1,1),1.));
            vec2 g=fr.x+fr.y<1. ? vec2(h10-h00,h01-h00) : vec2(h11-h01,h11-h10);
            g=vec2(g.x, g.x*.5+g.y);
            vec3 tilt=(viewMatrix*vec4(g.x,0.,g.y,0.)).xyz;
            normal=normalize(normal-tilt*${ground ? '.11' : '.14'}*(1.-smoothstep(22.,45.,fd))); } }`);
      const add = ground ? `if(uRough2>.5){
          float sp=pow(max(dot(normal,normalize(uSunV+V)),0.),90.);
          outgoingLight+=uSunC*sp*fxWet*.55 + uSunC*pow(1.-clamp(dot(normal,V),0.,1.),4.)*fxWet*.08; }`
        : rock ? `if(uRough2>.5){
          float gloss=smoothstep(.55,.8,fxn(vFxW*1.4))*.5;
          outgoingLight+=uSunC*pow(max(dot(normal,normalize(uSunV+V)),0.),90.)*gloss*.55; }`
        : kind === 'leaf' ? `if(uSSS>.5){
          float back=pow(max(dot(-V,uSunV),0.),3.);
          float thin=.25+.75*(1.-abs(dot(normal,V)));
          outgoingLight+=diffuseColor.rgb*(uSunC*.6+vec3(.5,.55,.05))*back*thin*1.2*uDay; }`
        : `if(uRim>.5){
          float fr=pow(1.-clamp(dot(normal,V),0.,1.),2.6);
          float side=.35+.65*smoothstep(-.4,.8,dot(normal,uSunV));
          outgoingLight+=vec3(1.,.62,.28)*fr*side*1.5; }`;
      // 위를 보는 면일수록 눈이 덮고, 경계는 흐트러뜨리고, 작게 반짝인다
      const white = snow ? `if(uSnow>0.){
          vec3 nn=normalize(cross(dFdx(vFxW),dFdy(vFxW))), q=${snow === 'ship' ? 'vFxL*3.' : 'vFxW'};
          float top=abs(nn.y)+(fxn(q*1.7)-.5)*.5+(fxn(q*6.)-.5)*.2, late=fxn(q*.45)*.7;
          float k=smoothstep(.52,.72,top)*step(.12,vFxW.y)*smoothstep(late,late+.3,uSnow);
          float lum=clamp(dot(outgoingLight,vec3(.3,.5,.2))/max(dot(diffuseColor.rgb,vec3(.3,.5,.2)),.08),.25,1.15);
          outgoingLight=mix(outgoingLight,vec3(.86,.9,.97)*lum+step(.985,fxh(floor(q*14.)))*.5*lum,k); }` : '';
      s.fragmentShader = f.replace('#include <opaque_fragment>', `{ vec3 V=normalize(vViewPosition); ${add} }
        ${white}
        #include <opaque_fragment>`);
    };
    mat.customProgramCacheKey = () => 'fx-' + kind + (snow || '');
    mat.needsUpdate = true;
  };

  const create = (gl, scene, cam, { sea, sky, sunL, isl, ship }) => {
    const T = THREE, steps = ladder();
    SEA.uRefMat.value = new T.Matrix4();
    // 중간 화면을 그릴 수 없는 기기에서는 예전처럼 바로 그린다
    let able = gl.capabilities.isWebGL2 && (gl.extensions.has('EXT_color_buffer_float') || gl.extensions.has('EXT_color_buffer_half_float'));
    const U = { uNoise: { value: 0 }, uRough2: { value: 0 }, uNormal: { value: 0 }, uSSS: { value: 0 }, uRim: { value: 0 },
      uSunV: { value: new T.Vector3() }, uSunC: { value: new T.Color() }, uDay: { value: 1 } };

    const full = new T.Scene(), ortho = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new T.Mesh(new T.PlaneGeometry(2, 2));
    quad.frustumCulled = false; full.add(quad);
    const vs = 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }';
    const sh = (frag, uniforms) => new T.ShaderMaterial({ vertexShader: vs, fragmentShader: frag, uniforms, depthTest: false, depthWrite: false });
    // 원래 화면과 같은 색 공간(sRGB)에 그려야 반투명한 것이 예전과 똑같이 섞인다.
    // three r160 은 XR 대상에만 이렇게 그려 주므로 그 표시를 빌린다.
    const target = (w, h, o = {}) => {
      const t = new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, ...o });
      t.isXRRenderTarget = true; t.texture.colorSpace = T.SRGBColorSpace;
      return t;
    };
    const size = new T.Vector2();
    let W = 0, H = 0, rt, ref, mips = [];
    let samples = 4;
    const complete = t => { const x = gl.getContext(); gl.setRenderTarget(t); return x.checkFramebufferStatus(x.FRAMEBUFFER) === x.FRAMEBUFFER_COMPLETE; };
    const alloc = () => {
      gl.getDrawingBufferSize(size);
      if (size.x === W && size.y === H) return;
      W = size.x; H = size.y;
      [rt, ref, ...mips.flat()].forEach(t => t && t.dispose());
      rt = target(W, H, { samples: W * H > 2.5e6 ? Math.min(2, samples) : samples, depthTexture: new T.DepthTexture(W, H, T.UnsignedIntType) });
      ref = target(Math.max(1, W >> 1), Math.max(1, H >> 1));
      SEA.uRef.value = ref.texture;
      mips = [1, 2, 3, 4].map(i => [0, 1].map(() => new T.WebGLRenderTarget(Math.max(1, W >> i), Math.max(1, H >> i), { type: T.HalfFloatType, depthBuffer: false })));
      if (!complete(rt) || !complete(ref)) { if (samples) { samples = 0; W = 0; alloc(); } else fail(); }
    };
    const pass = (mat, to) => { quad.material = mat; gl.setRenderTarget(to); gl.render(full, ortho); };
    const bright = sh('varying vec2 v; uniform sampler2D t; void main(){ vec3 c=pow(max(texture2D(t,v).rgb,0.),vec3(2.2)); float l=max(c.r,max(c.g,c.b)); gl_FragColor=vec4(min(c*max(l-1.05,0.)/max(l,1e-4),vec3(4.)),1.); }', { t: { value: null } });
    const blur = sh(`varying vec2 v; uniform sampler2D t; uniform vec2 d;
      void main(){ vec3 c=texture2D(t,v).rgb*.227; c+=(texture2D(t,v+d*1.385).rgb+texture2D(t,v-d*1.385).rgb)*.316; c+=(texture2D(t,v+d*3.23).rgb+texture2D(t,v-d*3.23).rgb)*.07; gl_FragColor=vec4(c,1.); }`, { t: { value: null }, d: { value: new T.Vector2() } });
    const C = { t: { value: null }, z: { value: null }, b0: { value: null }, b1: { value: null }, b2: { value: null }, b3: { value: null },
      ip: { value: new T.Matrix4() }, pr: { value: new T.Matrix4() }, vm: { value: new T.Matrix4() }, px: { value: new T.Vector2() },
      uAO: { value: 0 }, uBloom: { value: 0 }, uFogOn: { value: 0 },
      uHor: World.skyU.uHor, uTop: World.skyU.uTop, uSun: World.skyU.uSun, uSunCol: World.skyU.uSunCol, uNight: World.skyU.uNight };
    // 휴대폰에서 깊이를 낮은 정밀도로 읽으면 구석 그늘과 안개가 얼룩진다
    const comp = sh(`varying vec2 v; uniform highp sampler2D z; uniform sampler2D t,b0,b1,b2,b3; uniform mat4 ip,pr,vm; uniform vec2 px;
      uniform float uAO,uBloom,uFogOn,uNight; uniform vec3 uHor,uTop,uSun,uSunCol;
      vec3 pos(vec2 u){ vec4 p=ip*vec4(u*2.-1.,texture2D(z,u).x*2.-1.,1.); return p.xyz/p.w; }
      void main(){
        vec3 c=pow(max(texture2D(t,v).rgb,0.),vec3(2.2)); float dz=texture2D(z,v).x; vec3 p=pos(v); float d=length(p);
        if(uAO>.5 && dz<.99999 && d<90.){
          vec3 xa=pos(v+vec2(px.x,0.))-p, xb=p-pos(v-vec2(px.x,0.)), ya=pos(v+vec2(0.,px.y))-p, yb=p-pos(v-vec2(0.,px.y));
          vec3 dx=abs(xa.z)<abs(xb.z)?xa:xb, dy=abs(ya.z)<abs(yb.z)?ya:yb;
          vec3 n=normalize(cross(dx,dy));
          float rad=clamp(1.4*pr[1][1]/(-p.z)*.5,4.*px.y,.09), ang=fract(sin(dot(v,vec2(12.98,78.23)))*43758.5)*6.283, o=0.;
          for(int i=0;i<16;i++){ float k=(float(i)+.5)/16.; ang+=2.399;
            vec2 u=v+vec2(cos(ang)*px.x/px.y,sin(ang))*rad*k; vec3 q=pos(u)-p; float l=length(q);
            o+=max(dot(n,q/max(l,1e-4))-.12,0.)*smoothstep(2.4,.6,l); }
          c*=1.-clamp(o/16.*2.3,0.,.62)*(1.-smoothstep(50.,90.,d)); }
        if(uFogOn>.5 && dz<.99999){
          vec3 ray=normalize((vec4(p,0.)*vm).xyz);
          float s=pow(max(dot(normalize(vec3(ray.x,0.,ray.z)),normalize(vec3(uSun.x,0.,uSun.z))),0.),5.);
          vec3 fc=mix(mix(uHor,uTop,.3),uSunCol*.95+.05,s*.6*(1.-uNight));
          float a=(1.-exp(-max(d-220.,0.)*.0008))*mix(1.,.45,clamp(ray.y*5.,0.,1.));
          c=mix(c,fc,clamp(a,0.,.85)); }
        if(uBloom>.5) c+=(texture2D(b0,v).rgb+texture2D(b1,v).rgb+texture2D(b2,v).rgb+texture2D(b3,v).rgb)*.32;
        gl_FragColor=vec4(pow(c,vec3(1./2.2)),1.);
      }`, C);

    // 바다에 비칠 모습: 수면 아래로 뒤집은 카메라로 한 번 더 그린다
    const mirror = new T.PerspectiveCamera(), fwd = new T.Vector3(), up = new T.Vector3(), tv = new T.Vector3(), keep = new T.Vector3();
    const plane = new T.Plane(), clip = new T.Vector4(), q = new T.Vector4();
    const reflect = () => {
      mirror.copy(cam); mirror.position.y = -cam.position.y;
      cam.getWorldDirection(fwd); fwd.y = -fwd.y; up.set(0, 1, 0).applyQuaternion(cam.quaternion); up.y = -up.y;
      mirror.up.copy(up); mirror.lookAt(tv.copy(mirror.position).add(fwd)); mirror.updateMatrixWorld(true);
      SEA.uRefMat.value.multiplyMatrices(mirror.projectionMatrix, mirror.matrixWorldInverse);
      // 수면 아래 것이 비치지 않게 가까운 면을 수면에 맞춘다
      plane.set(tv.set(0, 1, 0), 0.15).applyMatrix4(mirror.matrixWorldInverse);
      clip.set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant);
      const m = mirror.projectionMatrix.elements;
      q.set((Math.sign(clip.x) + m[8]) / m[0], (Math.sign(clip.y) + m[9]) / m[5], -1, (1 + m[10]) / m[14]);
      clip.multiplyScalar(2 / clip.dot(q));
      m[2] = clip.x; m[6] = clip.y; m[10] = clip.z + 1; m[14] = clip.w;
      keep.copy(sky.position); sky.position.y = -keep.y; sea.visible = false;
      const skip = scene.children.filter(o => o.userData.noReflect && o.visible);
      skip.forEach(o => { o.visible = false; });
      gl.setRenderTarget(ref); gl.render(scene, mirror);
      sea.visible = true; sky.position.copy(keep);
      skip.forEach(o => { o.visible = true; });
    };

    // 한 번 훑으면서 재질 손보기, 그림자 켜기, 빛나는 것 모으기를 같이 한다
    const done = new WeakSet(), lit = new Set();
    let wide = false;
    // 집 안과 비밀 공간의 바닥: 넓고 윗면이 땅 높이인 것
    let indoor = false;
    const box = new T.Box3(), dim = new T.Vector3();
    const floorish = o => { box.setFromObject(o).getSize(dim); return box.max.y < 0.15 && box.max.y > -0.3 && dim.x > 4 && dim.z > 4; };
    const walk = (o, hero, onLand, onShip) => {
      hero = hero || !!o.userData.hero; onLand = onLand || o === isl; onShip = onShip || o === ship.root;
      const m = o.isMesh && o.material;
      if (m && m.isMeshLambertMaterial) {
        if (able && !done.has(m)) {
          done.add(m);
          const c = m.color;
          if (indoor && !hero && floorish(o)) {
            // 벽과 같이 쓰는 재질이라 바닥 것만 따로 떼어 손본다
            o.material = m.clone(); done.add(o.material); patch(o.material, 'floor', U);
          } else {
          const kind = hero ? 'hero' : indoor ? null : o.userData.ground ? 'ground' : o.userData.rock ? 'rock'
            : o.userData.leaf || (onLand && c.g > c.r * 1.15 && c.g > c.b * 1.1) ? 'leaf' : null;
          // 온천·연못 같은 물과 김처럼 비치는 것에는 눈이 쌓이지 않는다
          const snow = !hero && !indoor && !m.transparent && !WATER.includes(c.getHex()) && (onLand ? 'land' : onShip ? 'ship' : null);
          if (kind || snow) patch(m, kind, U, snow);
          }
        }
        if (m.emissiveIntensity > 0.5 && m.emissive.r > 0.5 && m.emissive.b < 0.5) lit.add(m);
        // 배는 원래 그림자가 있다. 땅은 받기만 하고 드리우지 않아 넓은 면이 얼룩지지 않는다
        if (!onShip && (onLand || hero)) { o.receiveShadow = wide; o.castShadow = wide && !o.userData.ground; }
      }
      for (const c of o.children) walk(c, hero, onLand, onShip);
    };

    const lm = new T.Matrix4(), inv = new T.Matrix4(), dir = new T.Vector3(), at = new T.Vector3(), zero = new T.Vector3(), Y = new T.Vector3(0, 1, 0);
    const SPAN = 38, MAP = 2048;
    const shadows = focus => {
      const c = sunL.shadow.camera, s = wide ? { l: -SPAN, r: SPAN, t: SPAN, b: -SPAN, far: 160, size: MAP } : { l: -9, r: 9, t: 11, b: -9, far: 90, size: 1024 };
      if (c.right !== s.r) {
        Object.assign(c, { left: s.l, right: s.r, top: s.t, bottom: s.b, far: s.far }); c.updateProjectionMatrix();
        sunL.shadow.mapSize.set(s.size, s.size); sunL.shadow.map?.dispose(); sunL.shadow.map = null;
      }
      if (!wide) return;
      dir.copy(sunL.position).sub(sunL.target.position).normalize();
      // 그림자 한 칸 단위로 맞춰, 카메라나 배가 움직여도 가장자리가 떨리지 않게 한다
      lm.lookAt(dir, zero, Y); inv.copy(lm).invert();
      const texel = SPAN * 2 / MAP;
      at.set(focus.x, 3, focus.z).applyMatrix4(inv);
      at.x = Math.round(at.x / texel) * texel; at.y = Math.round(at.y / texel) * texel; at.applyMatrix4(lm);
      sunL.target.position.copy(at); sunL.position.copy(at).addScaledVector(dir, 80); sunL.target.updateMatrixWorld();
    };

    // 효과를 모두 걷어 낸다. 집 안과 항해일지 그림은 이 상태로 그린다
    const plain = () => {
      for (const k of ['uNoise', 'uRough2', 'uNormal', 'uSSS', 'uRim']) U[k].value = 0;
      SEA.uRefOn.value = SEA.uCaus.value = SNOW.uSnow.value = 0;
      wide = false; walk(scene, false, false, false); shadows();
      gl.setRenderTarget(null);
    };
    // 이 기기에서 못 그리면 효과를 버리고 예전처럼 바로 그린다
    const unpatch = root => root.traverse(o => { const m = o.material; if (o.isMesh && done.has(m)) { delete m.onBeforeCompile; delete m.customProgramCacheKey; m.needsUpdate = true; } });
    const fail = () => {
      if (!able) return;
      able = false; plain();
      unpatch(scene);
      console.warn('화면 효과를 끕니다.');
    };
    let broken = false; // 그리는 중에 알게 되므로 다음 화면에서 끈다
    gl.debug.onShaderError = (x, program, vertex, fragment) => { broken = true; console.error(x.getProgramInfoLog(program), x.getShaderInfoLog(vertex), x.getShaderInfoLog(fragment)); };

    const finish = (view, has, outside) => {
      if (has('bloom')) {
        bright.uniforms.t.value = rt.texture; pass(bright, mips[0][0]);
        mips.forEach(([a, b], i) => {
          if (i) { blur.uniforms.t.value = mips[i - 1][0].texture; blur.uniforms.d.value.set(0, 0); pass(blur, a); }
          blur.uniforms.t.value = a.texture; blur.uniforms.d.value.set(1 / a.width, 0); pass(blur, b);
          blur.uniforms.t.value = b.texture; blur.uniforms.d.value.set(0, 1 / a.height); pass(blur, a);
        });
      }
      C.t.value = rt.texture; C.z.value = rt.depthTexture; mips.forEach(([a], i) => { C['b' + i].value = a.texture; });
      C.ip.value.copy(view.projectionMatrixInverse); C.pr.value.copy(view.projectionMatrix); C.vm.value.copy(view.matrixWorldInverse); C.px.value.set(1 / W, 1 / H);
      C.uAO.value = +has('ao'); C.uBloom.value = +has('bloom'); C.uFogOn.value = +(outside && has('fog'));
      pass(comp, null);
    };

    const boosted = [], lights = [], flames = [];
    // focus: 그림자를 모을 곳 (바다에서는 배, 섬에서는 뱃사공)
    const render = focus => {
      if (broken) fail();
      if (able) alloc();
      if (!able) { gl.setRenderTarget(null); gl.render(scene, cam); return; }
      const has = steps.has, night = World.skyU.uNight.value;
      wide = has('shadow'); lit.clear(); walk(scene, false, false, false);
      U.uNoise.value = +has('noise'); U.uRough2.value = +has('rough'); U.uNormal.value = +has('normal'); U.uSSS.value = +has('sss'); U.uRim.value = +has('rim');
      cam.updateMatrixWorld();
      U.uSunV.value.copy(World.skyU.uSun.value).transformDirection(cam.matrixWorldInverse);
      U.uSunC.value.copy(World.skyU.uSunCol.value).multiplyScalar(1 - night * 0.75);
      U.uDay.value = 1 - night;
      SEA.uRefOn.value = +has('reflect'); SEA.uCaus.value = +has('caustic');
      shadows(focus);
      // 낮은 해의 그림자가 보이도록, 넓은 그림자를 켰을 때는 주변광을 줄이고 햇빛을 올린다
      lights.length = 0;
      const low = 1 - THREE.MathUtils.smoothstep(World.skyU.uSun.value.y, 0.35, 0.75); // 한낮에는 올리지 않아야 모래와 눈이 하얗게 날아가지 않는다
      if (wide) for (const o of scene.children) if (o === sunL || o.isHemisphereLight) { lights.push([o, o.intensity]); o.intensity *= o === sunL ? 1 + 0.25 * low : 1 - 0.28 * low; }
      boosted.length = 0;
      if (has('bloom')) for (const m of lit) { boosted.push([m, m.emissiveIntensity]); m.emissiveIntensity *= 1 + 2.6 * night; }

      // three 는 화면이 아닌 곳에 그릴 때 안개 색을 바꿔 주지 않으므로 직접 화면 색 공간으로 바꾼다
      const fog = scene.fog, tint = fog && fog.color.clone();
      fog?.color.convertLinearToSRGB();
      const auto = gl.shadowMap.autoUpdate;
      if (has('reflect')) { reflect(); gl.shadowMap.autoUpdate = false; }
      gl.setRenderTarget(rt); gl.render(scene, cam);
      gl.shadowMap.autoUpdate = auto;
      for (const [m, v] of boosted) m.emissiveIntensity = v;
      for (const [o, v] of lights) o.intensity = v;
      fog?.color.copy(tint);

      finish(cam, has, true);
    };
    // 집 안과 비밀 공간. 비침, 물 빛무늬, 안개, 젖은 반짝임, 잎 역광은 바다와 해가 있어야 해서 쓰지 않는다
    const renderRoom = (room, view, sun) => {
      if (broken) { fail(); unpatch(room); }
      if (able) alloc();
      if (!able) { plain(); sun.castShadow = false; gl.render(room, view); return; }
      const has = steps.has;
      wide = has('shadow'); lit.clear();
      room.updateMatrixWorld(true);
      indoor = true; walk(room, false, false, false); indoor = false;
      room.traverse(o => { if (o.isMesh && o.material.isMeshLambertMaterial) o.castShadow = o.receiveShadow = wide; });
      sun.castShadow = wide;
      const c = sun.shadow.camera;
      if (wide && c.right !== 9) {
        Object.assign(c, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 30 }); c.updateProjectionMatrix();
        sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.002; sun.shadow.normalBias = 0.05;
      }
      U.uNoise.value = +has('noise'); U.uNormal.value = +has('normal'); U.uRim.value = +has('rim'); U.uRough2.value = U.uSSS.value = 0;
      view.updateMatrixWorld();
      U.uSunV.value.copy(sun.position).normalize().transformDirection(view.matrixWorldInverse);
      lights.length = 0;
      if (wide) for (const o of room.children) if (o === sun || o.isHemisphereLight) { lights.push([o, o.intensity]); o.intensity *= o === sun ? 1.15 : 0.82; }
      // 등불과 불씨가 번지게 잠깐 밝게 한다
      boosted.length = 0; flames.length = 0;
      if (has('bloom')) room.traverse(o => {
        const m = o.material; if (!o.isMesh) return;
        if (m.isMeshLambertMaterial && m.emissiveIntensity > 0.2 && m.emissive.r + m.emissive.g + m.emissive.b > 0.3) { if (!boosted.some(b => b[0] === m)) boosted.push([m, m.emissiveIntensity]); }
        else if (m.isMeshBasicMaterial && m.color.r > 0.8 && m.color.b < 0.6 && m.color.g > 0.08 && !flames.some(f => f[0] === m)) flames.push([m, m.color.clone()]);
      });
      for (const [m] of boosted) m.emissiveIntensity *= 3;
      for (const [m] of flames) m.color.multiplyScalar(2.2);
      // 안개 색처럼 배경색도 화면 색 공간으로 바꿔야 예전 색이 나온다
      const bg = room.background, was = bg && bg.clone();
      bg?.convertLinearToSRGB();
      gl.setRenderTarget(rt); gl.render(room, view);
      bg?.copy(was);
      for (const [m, v] of boosted) m.emissiveIntensity = v;
      for (const [m, v] of flames) m.color.copy(v);
      for (const [o, v] of lights) o.intensity = v;
      finish(view, has, false);
    };
    return { render, renderRoom, reset: steps.reset, plain, set: steps.set, on: steps.on, has: steps.has, lower: () => able && steps.lower(), raise: () => able && steps.raise(), get able() { return able; }, get left() { return able && steps.left; }, get tier() { return steps.tier; } };
  };
  return { NAMES, HEAVY, ladder, create, SEA, SNOW };
})();
if (typeof module !== 'undefined') module.exports = FX;
