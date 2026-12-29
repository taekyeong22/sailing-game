// 바다, 하늘, 섬, 유리병, 생물
const World = (() => {
  const T = THREE, { clamp, lerp, smooth } = Sim;
  const C = h => new T.Color(h);
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const lambert = (color, o = {}) => new T.MeshLambertMaterial({ color, flatShading: true, ...o });

  const ISLANDS = [
    { name: '등대섬', x: 70, z: 215, r: 40, h: 12, kind: 'light', text: '늘 같은 자리에서, 늘 같은 빛으로.' },
    { name: '솔섬', x: -210, z: 130, r: 52, h: 26, kind: 'pine', text: '솔바람 소리가 파도보다 먼저 닿는다.' },
    { name: '초가섬', x: 290, z: 40, r: 56, h: 13, kind: 'village', text: '굴뚝 연기 사이로 밥 짓는 냄새.' },
    { name: '문바위섬', x: -130, z: -200, r: 38, h: 9, kind: 'arch', text: '바위 문 너머로 해가 진다.' },
    { name: '꽃섬', x: 190, z: -250, r: 50, h: 19, kind: 'flower', text: '꽃잎이 바다까지 마중을 나왔다.' },
    { name: '불뫼섬', x: -430, z: -70, r: 74, h: 58, kind: 'volcano', text: '산은 아직 낮은 숨을 쉰다.' },
    { name: '모래톱섬', x: 400, z: 310, r: 46, h: 2, kind: 'sand', text: '밀물이 들면 사라질지도 모르는 섬.' },
    { name: '갈매기섬', x: -170, z: 440, r: 42, h: 22, kind: 'gull', text: '섬의 주인은 깃털이 하얗다.' },
  ];
  ISLANDS.forEach((s, i) => { s.i = i; s.seed = i * 2.3 + 0.7; });

  const BOTTLES = [
    [25, 95, '첫 번째 편지. 어디로 가는지 몰라도 괜찮아요. 바람은 알고 있으니까요.'],
    [-75, 60, '[시] 파도는 왔다가 / 발자국만 데려가고 / 나는 남겨 두었다.'],
    [160, 130, '[수수께끼] 닦을수록 젖는 것은? …답은 수건. 바다에선 잘 안 말라요.'],
    [180, -90, '[항해일지] 47일째. 돛을 조금 내리니 물고기 뛰는 소리가 들렸다. 저녁은 또 고등어.'],
    [-20, -120, '[보물지도] 바위 문이 있는 섬에 가면, 해 지는 쪽을 보고 앉아 보게.'],
    [-300, 20, '고래를 봤다고 했더니 아무도 믿지 않았다. 너는 믿어 줄래?'],
    [40, -330, '[요리법] 모닥불, 소금, 갓 잡은 생선 하나. 그리고 서두르지 않는 마음.'],
    [-300, -240, '[별 안내] 불을 끄고 누우면 별이 세 배로 늘어납니다. 직접 세어 봤어요.'],
    [350, 170, '[속보] 갈매기섬 갈매기, 뱃사공의 주먹밥을 훔치고 시치미.'],
    [-20, 370, '[악보] 솔 미 미, 파 레 레. 기타가 있다면 섬에 앉아 쳐 보세요.'],
    [230, 400, '[할머니의 말] 비 온 뒤 바다는 말이 많고, 달밤의 바다는 말을 아낀단다.'],
    [-370, 260, '여기까지 온 당신은 이미 좋은 뱃사람입니다. 답장 대신 한숨 푹 쉬어요.'],
  ].map(([x, z, text], i) => ({ x, z, text, i }));

  // 섬 안쪽으로 얼마나 들어왔는지. 0이면 물가, 음수면 바다.
  const inland = (s, x, z) => {
    const dx = x - s.x, dz = z - s.z, a = Math.atan2(dz, dx);
    const wob = 1 + 0.14 * Math.sin(a * 3 + s.seed) + 0.08 * Math.sin(a * 5 + s.seed * 2);
    return 1 - Math.hypot(dx, dz) / (s.r * wob);
  };
  const ground = (s, x, z) => {
    const e = inland(s, x, z);
    if (e < 0) return e * 14;
    const n = Math.sin(x * 0.17 + s.seed) * Math.cos(z * 0.21 - s.seed) * 0.5 + Math.sin(x * 0.41 + z * 0.33) * 0.25;
    let y = 1.9 * smooth(0, 0.22, e) + s.h * smooth(0.12, 1, e) * (0.85 + 0.3 * n);
    if (s.kind === 'volcano') y -= 26 * smooth(0.84, 1, e);
    return y;
  };
  const groundAt = (x, z) => {
    let y = -20;
    for (const s of ISLANDS) if (Math.hypot(x - s.x, z - s.z) < s.r * 1.4) y = Math.max(y, ground(s, x, z));
    return y;
  };

  // ---------- 하늘 ----------
  const skyU = { uCloud: { value: 0 },
    uTop: { value: C(0) }, uHor: { value: C(0) }, uSun: { value: new T.Vector3(0, 1, 0) },
    uSunCol: { value: C(0) }, uNight: { value: 0 }, uT: { value: 0 },
  };
  const makeSky = () => new T.Mesh(new T.SphereGeometry(1500, 48, 32), new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false, depthTest: false, uniforms: skyU,
    vertexShader: 'varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec3 d; uniform vec3 uTop,uHor,uSun,uSunCol; uniform float uNight,uT,uCloud;
      float h(vec3 p){ return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5); }
      float h2(vec2 q){ q=fract(q*vec2(.1031,.1030)); q+=dot(q,q.yx+33.33); return fract((q.x+q.y)*q.x*43.); }
      float n2(vec2 q){ vec2 i=floor(q),f=fract(q); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
      float fbm(vec2 q){ float s=0.,a=.5; for(int i=0;i<4;i++){ s+=a*n2(q); q=mat2(1.6,1.2,-1.2,1.6)*q; a*=.5; } return s; }
      void main(){ vec3 n=normalize(d); float y=max(n.y,0.);
        vec3 c=mix(uHor,uTop,1.-pow(1.-y,3.2));
        float s=max(dot(n,uSun),0.);
        c+=uSunCol*(pow(s,7.)*.22+pow(s,60.)*.3)*(1.-uNight);
        c=mix(c,uSunCol*1.6+.25,smoothstep(.9986,.999,s)*(1.-uNight));
        float m=max(dot(n,normalize(vec3(-uSun.x,abs(uSun.y)*.8+.18,-uSun.z))),0.);
        float disc=smoothstep(.9990,.9993,m);
        c+=uNight*(vec3(.9,.92,.8)*disc+vec3(.25,.33,.5)*pow(m,60.)*.35);
        vec3 g=n*150.; vec3 id=floor(g); vec3 f=fract(g)-.5; float r=h(id);
        float st=step(.988,r)*smoothstep(.32,.0,length(f))*(.6+.4*sin(uT*2.+r*900.));
        c+=st*uNight*smoothstep(.02,.25,n.y)*(1.-disc)*1.5;
        c=mix(c,mix(vec3(.62,.67,.72),vec3(.07,.09,.13),uNight),uCloud*.8);
        if(n.y>0.){ vec2 q=n.xz/(n.y+.22)*2.1+vec2(uT*.006,0.);
          float wp=fbm(q*2.1)*.55, base=fbm(q+wp), d=smoothstep(.5-uCloud*.34,.66-uCloud*.3,base)*smoothstep(.01,.09,n.y);
          float lit=clamp((base-fbm(q+uSun.xz*.16+wp))*4.+.65,0.,1.);
          vec3 cc=mix(mix(uHor,uTop,.25)*.95, vec3(1.)*mix(vec3(1.),uSunCol,.45)*1.08, lit);
          cc=mix(cc,uHor*.55+uTop*.3,uNight); cc=mix(cc,vec3(.45,.5,.56)*(1.-uNight*.75)*(.75+.4*lit),uCloud*.85);
          c=mix(c,cc,d*.93);
          float ci=smoothstep(.45,.9,fbm(vec2(q.x*.5,q.y*2.6)+7.))*smoothstep(.2,.5,n.y);
          c=mix(c,mix(vec3(1.),uTop*1.6,uNight),ci*.22*(1.-d)); }
        c=mix(c,uHor,min(uCloud*1.5,1.)*(1.-smoothstep(0.,.3,y)));
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`,
  }));

  // ---------- 바다 ----------
  const seaU = {
    ...skyU, uAmp: { value: 1 }, uDeep: { value: C(0) }, uLit: { value: C(0) }, uFog: { value: new T.Vector2(250, 950) },
    uBoat: { value: new T.Vector4() }, uGlow: { value: 0 }, uRough: { value: 0 },
    uW: { value: Sim.WAVES.map(w => new T.Vector4(w.x * w.k, w.z * w.k, w.amp, w.w)) },
    uIsl: { value: ISLANDS.map(s => new T.Vector4(s.x, s.z, s.r, s.seed)) },
  };
  const makeSea = () => {
    const R = 170, S = 200, pos = [], idx = [];
    for (let i = 0; i <= R; i++) for (let j = 0; j < S; j++) {
      const r = 1450 * (i / R) ** 2.6, a = j / S * Math.PI * 2;
      pos.push(Math.cos(a) * r, 0, Math.sin(a) * r);
    }
    for (let i = 0; i < R; i++) for (let j = 0; j < S; j++) {
      const a = i * S + j, b = i * S + (j + 1) % S;
      idx.push(a, b, a + S, b, b + S, a + S);
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
    const m = new T.Mesh(g, new T.ShaderMaterial({
      uniforms: seaU,
      vertexShader: `uniform vec4 uW[4]; uniform float uT,uAmp; varying vec3 p;
        void main(){ vec4 w=modelMatrix*vec4(position,1.); float y=0.;
          for(int i=0;i<4;i++) y+=uW[i].z*sin(dot(w.xz,uW[i].xy)+uT*uW[i].w);
          w.y+=y*uAmp; p=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
      fragmentShader: `uniform vec4 uW[4],uIsl[${ISLANDS.length}],uBoat; uniform float uT,uAmp,uNight,uGlow;
        uniform vec3 uTop,uHor,uSun,uSunCol,uDeep,uLit; uniform float uRough; uniform vec2 uFog; varying vec3 p;
        float h(vec2 q){ q=fract(q*vec2(.1031,.1030)); q+=dot(q,q.yx+33.33); return fract((q.x+q.y)*q.x*43.); }
        float n(vec2 q){ vec2 i=floor(q),f=fract(q); f=f*f*(3.-2.*f);
          return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
        float fz(vec2 q){ return n(q)*.55+n(q*2.3+4.1)*.3+n(q*5.1+9.)*.15; }
        // 거품 속 잔 방울 무늬
        float lace(vec2 q){ float a=abs(n(q+vec2(uT*.25,0.))*2.-1.), b=abs(n(q*2.1-vec2(0.,uT*.35))*2.-1.); return 1.-smoothstep(.08,.42,min(a,b)); }
        float rip(vec2 q){ return n(q*.55+uT*vec2(.5,.3))*.6+n(q*1.3-uT*vec2(.4,.7))*.3; }
        void main(){
          vec3 V=cameraPosition-p; float dist=length(V); V/=dist;
          vec2 g=vec2(0.);
          for(int i=0;i<4;i++) g+=uW[i].xy*uW[i].z*cos(dot(p.xz,uW[i].xy)+uT*uW[i].w)*uAmp;
          float near=exp(-dist*.011), e=.35, r0=rip(p.xz);
          g+=vec2(rip(p.xz+vec2(e,0))-r0,rip(p.xz+vec2(0,e))-r0)/e*(.1+.5*near);
          g*=.25+.75*exp(-dist*.006); // 먼 곳의 잔물결이 어른거리지 않게
          { float e2=.12, f0=n(p.xz*2.7+uT*vec2(.9,-.6));
            g+=vec2(n((p.xz+vec2(e2,0))*2.7+uT*vec2(.9,-.6))-f0, n((p.xz+vec2(0,e2))*2.7+uT*vec2(.9,-.6))-f0)/e2*.09*near; }
          vec3 N=normalize(vec3(-g.x*1.25,1.,-g.y*1.25));
          float sh=0.,foam=0.,wob=-1.;
          for(int i=0;i<${ISLANDS.length};i++){ vec2 q=p.xz-uIsl[i].xy; float a=atan(q.y,q.x), s=uIsl[i].w;
            float ed=(length(q)/(uIsl[i].z*(1.+.14*sin(a*3.+s)+.08*sin(a*5.+s*2.)))-1.)*uIsl[i].z;
            if(ed<45.){ sh=max(sh,smoothstep(30.,0.,ed));
              if(wob<0.) wob=fz(p.xz*.35)*5.;
              float b=sin(ed*.8+uT*1.3+wob);
              float surf=smoothstep(.45,.95,b)*smoothstep(17.,1.,ed), wash=smoothstep(4.5,.4,ed+wob*.6-2.+sin(uT*.8+wob)*1.2);
              foam=max(foam,max(surf*(.35+.75*lace(p.xz*1.5)),wash*(.55+.6*lace(p.xz*2.4)))); } }
          float hgt=p.y/(1.6*uAmp);
          vec3 c=mix(uDeep,uLit,clamp(.36+hgt*.36+N.x*.3+sh*.55,0.,1.));
          c=mix(c,uLit*1.5+vec3(.02,.06,.04)*(1.-uNight),sh*.6);
          float crest=smoothstep(-.15,.9,hgt), thru=pow(max(dot(V,-normalize(vec3(uSun.x,0.,uSun.z))),0.),2.);
          c+=uLit*vec3(.5,1.25,1.)*crest*(.12+.55*thru)*(1.-uNight)*(1.-sh);
          float fr=.02+.95*pow(1.-max(dot(N,V),0.),4.);
          vec3 Rf=reflect(-V,N); vec3 sky=mix(uHor,uTop,1.-pow(1.-max(Rf.y,0.),3.));
          { vec2 w=p.xz*.42+N.xz*1.6; w+=vec2(n(w*.9+uT*.35),n(w*.9+7.-uT*.3))*1.3;
            float k1=1.-abs(n(w+uT*vec2(.22,.1))*2.-1.), k2=1.-abs(n(w*1.7-uT*vec2(.1,.26))*2.-1.);
            float caus=pow(k1*k2,5.), clear=exp(-dist*.028)*(1.-uNight);
            float bed=n(p.xz*.16+N.xz*2.)*.65+n(p.xz*.55+N.xz*3.)*.35;
            c=mix(c,mix(uDeep*.9,uLit*1.25+vec3(.09,.09,.02),smoothstep(.35,.72,bed)),clear*.55);
            c=mix(c,vec3(.55,.78,.62),sh*sh*.55*(1.-uNight));
            c+=vec3(.75,1.,.92)*caus*(clear*.75+sh*.5*(1.-uNight)); }
          c=mix(c,sky,clamp(fr,0.,.9));
          vec3 L=uNight>.5?normalize(vec3(-uSun.x,abs(uSun.y)*.8+.18,-uSun.z)):uSun;
          float sp=max(dot(Rf,L),0.);
          vec3 lc=uNight>.5?vec3(.55,.65,.85):uSunCol;
          c+=lc*(pow(sp,600.)*5.+pow(sp,120.)*.9+pow(sp,18.)*.2)*abs(uNight*2.-1.);
          // 햇빛(달빛)이 드리운 길 위의 윤슬
          float lane=pow(max(dot(normalize(-V.xz),normalize(L.xz)),0.),24.);
          float tw=n(p.xz*2.2+uT*vec2(1.3,.4))*n(p.xz*3.1-uT*vec2(.5,1.6));
          c+=lc*smoothstep(.5,.72,tw)*lane*3.*smoothstep(8.,45.,dist)*exp(-dist*.003)*abs(uNight*2.-1.);
          float cap=smoothstep(.42,.95,hgt+r0*.75-.28)*smoothstep(.56,.72,n(p.xz*vec2(1.5,1.1)+uT*.3))*near;
          // 잘게 부서지는 흰 파도: 마루를 따라 생겼다 흩어진다
          vec2 wd=normalize(uW[0].xy), side=vec2(-wd.y,wd.x);
          vec2 sq=vec2(dot(p.xz,wd)*.75-uT*1.3, dot(p.xz,side)*.24);
          sq+=vec2(n(p.xz*.5),n(p.xz*.5+7.))*.9;
          float m=fz(sq), patchy=smoothstep(.35,.62,n(p.xz*.045-uT*.05));
          float head=smoothstep(.63-uRough*.08,.72-uRough*.07,m), br=head*1.05;
          if(dist<130.){ // 먼 곳은 거품 머리만 그려 계산을 줄인다
            float tail=smoothstep(.48,.66,fz(sq-vec2(.55,0.)))*(1.-head);
            float spray=smoothstep(.45,.6,m);
            if(spray>0.) spray*=smoothstep(.55,.95,lace(p.xz*3.2));
            br=head*(.8+.5*lace(p.xz*2.6))+tail*lace(p.xz*1.9)*.7+spray*.5; }
          foam=max(foam,br*patchy*(.35+.65*exp(-dist*.007))*(.9+uRough*.4));
          foam=max(foam,cap*.5);
          vec2 q=p.xz-uBoat.xy; float cs=cos(uBoat.z),sn=sin(uBoat.z);
          vec2 l=vec2(q.x*cs-q.y*sn,q.x*sn+q.y*cs);
          c*=1.-.5*smoothstep(1.35,.6,length(l/vec2(1.9,5.)));
          c+=vec3(1.,.5,.16)*uGlow*exp(-length(q)*.2)*(.12+.5*pow(max(N.y,0.),3.)*r0);
          c=mix(c,mix(vec3(.93,.97,.95),vec3(.2,.27,.36),uNight)*mix(vec3(1.),uHor*1.1+.15,.35),clamp(foam,0.,1.)*.85);
          c=mix(c,uHor,smoothstep(uFog.x,uFog.y,dist));
          gl_FragColor=vec4(c,1.);
          #include <colorspace_fragment>
        }`,
    }));
    m.frustumCulled = false;
    return m;
  };

  // ---------- 섬 ----------
  const glow = new T.MeshLambertMaterial({ color: 0x6b4a2a, emissive: 0xffa63d, emissiveIntensity: 0 });
  const PAL = {
    base: ['#e6d8b4', '#8fb35a', '#5f9150', '#8a8378'],
    flower: ['#f0dfb4', '#a5c265', '#7dab58', '#9a9184'],
    volcano: ['#5b5350', '#6d8a4a', '#5a5049', '#463c3a'],
    sand: ['#f3e2b0', '#f0dba2', '#e8cf90', '#e8cf90'],
    gull: ['#d9cfb2', '#9aa67a', '#a39d92', '#c9c4ba'],
    arch: ['#e0cd9c', '#93a860', '#9b8f80', '#8a7d70'],
  };
  const terrain = s => {
    const N = 22, M = 56, pos = [], col = [], P = (PAL[s.kind] || PAL.base).map(C);
    const pt = (i, j) => { const r = s.r * 1.45 * i / N, a = (j + (i % 2) * 0.5) / M * Math.PI * 2; const x = s.x + Math.cos(a) * r, z = s.z + Math.sin(a) * r; return [x, ground(s, x, z), z]; };
    const tri = (a, b, c) => {
      const y = (a[1] + b[1] + c[1]) / 3, span = Math.max(a[1], b[1], c[1]) - Math.min(a[1], b[1], c[1]);
      const k = y < 1.7 ? 0 : span > (s.kind === 'pine' ? 6 : 4.6) ? 3 : y < 2 + s.h * 0.45 ? 1 : 2, q = P[k].clone().multiplyScalar(0.93 + rnd() * 0.14);
      for (const p of [a, b, c]) { pos.push(...p); col.push(q.r, q.g, q.b); }
    };
    for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) {
      const a = pt(i, j), b = pt(i, j + 1), c = pt(i + 1, j), d = pt(i + 1, j + 1);
      if (i % 2) { tri(a, b, d); tri(a, d, c); } else { tri(a, b, c); tri(b, d, c); }
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
    g.computeVertexNormals();
    return new T.Mesh(g, new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }));
  };
  const add = (p, geo, mat, x, y, z, f) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); if (f) f(m); p.add(m); return m; };
  const rockGeo = new T.DodecahedronGeometry(1, 0);

  const makeIslands = () => {
    const G = new T.Group(), trunks = [], pines = [], balls = [], rocks = [], anim = [];
    const spot = (s, lo, hi) => { for (let k = 0; k < 60; k++) { const a = rnd() * 6.283, r = Math.sqrt(rnd()) * s.r, x = s.x + Math.cos(a) * r, z = s.z + Math.sin(a) * r, e = inland(s, x, z); if (e > lo && e < hi) return [x, ground(s, x, z), z]; } return [s.x, ground(s, s.x, s.z), s.z]; };
    const tree = (s, kind, colors, lo = 0.18, hi = 0.95) => {
      const [x, y, z] = spot(s, lo, hi), k = 0.8 + rnd() * 0.7, c = colors[Math.floor(rnd() * colors.length)];
      trunks.push([x, y + 1.2 * k, z, k, k, k, '#7a5638']);
      if (kind === 'pine') for (let j = 0; j < 3; j++) pines.push([x, y + (2.6 + j * 1.35) * k, z, (2.1 - j * 0.5) * k, 2.2 * k, (2.1 - j * 0.5) * k, c]);
      else for (let j = 0; j < 3; j++) balls.push([x + (rnd() - 0.5) * 1.8 * k, y + (3 + rnd()) * k, z + (rnd() - 0.5) * 1.8 * k, 1.5 * k, 1.3 * k, 1.5 * k, c]);
    };
    const GREEN = ['#2f6b4a', '#3b7a4c', '#285c46'], LEAF = ['#6fa04a', '#86ad4e', '#5a9150'];
    for (const s of ISLANDS) {
      G.add(terrain(s));
      const many = (n, f) => { for (let i = 0; i < n; i++) f(i); };
      many(9, () => { const a = rnd() * 6.283, d = s.r * (0.95 + rnd() * 0.15), k = 0.8 + rnd() * 1.8; const x = s.x + Math.cos(a) * d, z = s.z + Math.sin(a) * d; rocks.push([x, Math.max(-0.4, ground(s, x, z)), z, k * 1.2, k, k, '#8b8279']); });
      const top = ground(s, s.x, s.z);
      if (s.kind === 'light') {
        many(16, () => tree(s, 'pine', GREEN, 0.2, 0.7));
        const g = new T.Group(); g.position.set(s.x, top - 0.6, s.z); G.add(g);
        for (let j = 0; j < 5; j++) add(g, new T.CylinderGeometry(2.5 - j * 0.28 - 0.28, 2.5 - j * 0.28, 3.4, 14), lambert(j % 2 ? 0xd8412f : 0xf7f1e3), 0, 1.7 + j * 3.4, 0);
        add(g, new T.CylinderGeometry(1.9, 1.9, 0.4, 14), lambert(0x39414a), 0, 17.2, 0);
        add(g, new T.CylinderGeometry(0.95, 0.95, 1.8, 10), glow, 0, 18.2, 0);
        add(g, new T.ConeGeometry(1.6, 1.6, 14), lambert(0xd8412f), 0, 19.9, 0);
        add(g, new T.BoxGeometry(5, 3, 4), lambert(0xf7f1e3), 4.5, 0.4, 1.5);
        add(g, new T.ConeGeometry(4, 2, 4), lambert(0xc4563a), 4.5, 2.9, 1.5, m => { m.rotation.y = Math.PI / 4; });
        const beam = new T.Group(); beam.position.y = 18.2; g.add(beam);
        const bm = new T.MeshBasicMaterial({ color: 0xffe2a0, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false });
        for (const k of [1, -1]) add(beam, new T.CylinderGeometry(0.5, 7, 110, 14, 1, true), bm, 55 * k, 0, 0, m => { m.rotation.z = Math.PI / 2 * k; });
        anim.push((t, n) => { beam.rotation.y = t * 0.5; bm.opacity = n * 0.16; beam.visible = n > 0.03; });
      } else if (s.kind === 'pine') many(85, () => tree(s, 'pine', GREEN));
      else if (s.kind === 'flower') many(75, () => tree(s, 'ball', ['#f2a0b5', '#ee7f9c', '#f8c4cf', '#e4577d', '#86ad4e']));
      else if (s.kind === 'village') {
        many(26, () => tree(s, 'ball', LEAF, 0.45, 1)); many(8, () => tree(s, 'pine', GREEN, 0.6, 1));
        many(11, i => {
          const a = i / 11 * 6.283 + rnd() * 0.2, d = s.r * (0.55 + (i % 3) * 0.08), x = s.x + Math.cos(a) * d, z = s.z + Math.sin(a) * d, g = new T.Group();
          g.position.set(x, ground(s, x, z), z); g.rotation.y = -a + Math.PI / 2; G.add(g);
          add(g, new T.BoxGeometry(6, 3.4, 4), lambert(0xe9d9b6), 0, 0.9, 0);
          add(g, new T.SphereGeometry(1, 12, 6, 0, 6.3, 0, 1.6), lambert(i % 3 ? 0xd0a24f : 0xbd8e42), 0, 2.4, 0, m => m.scale.set(4.3, 2.2, 3.2));
          for (const k of [1, -1]) for (const w of [-1.6, 1.6]) add(g, new T.BoxGeometry(1.1, 1.2, 0.1), glow, w, 1.3, 2.02 * k);
          add(g, new T.BoxGeometry(1.1, 2, 0.1), lambert(0x7a5638), 0, 0.9, 2.03);
        });
        const a = 2.6, dx = Math.cos(a), dz = Math.sin(a);
        many(6, i => add(G, new T.BoxGeometry(4.4, 0.35, 2.4), lambert(0x9a7048), s.x + dx * (s.r + i * 4 - 5), 1.7, s.z + dz * (s.r + i * 4 - 5), m => { m.rotation.y = -a; }));
      } else if (s.kind === 'arch') {
        many(12, () => tree(s, 'pine', GREEN, 0.3, 0.8));
        const m = lambert(0x9d8c7b);
        for (let j = 0; j <= 14; j++) { const a = j / 14 * Math.PI; add(G, rockGeo, m, s.x + Math.cos(a) * 15, top - 5 + Math.sin(a) * 23, s.z, q => { const k = 4.6 + Math.cos(a) ** 2 * 2.4; q.scale.set(k, k * 1.15, k * 1.2); q.rotation.set(j, j * 2, j * 3); }); }
      } else if (s.kind === 'volcano') {
        many(60, () => tree(s, 'pine', GREEN, 0.12, 0.42));
        const ps = [...Array(9)].map((_, j) => add(G, new T.IcosahedronGeometry(1, 1), lambert(0xe8e2dc, { transparent: true, opacity: 0.6 }), s.x, 0, s.z, q => { q.userData.o = j / 9; }));
        add(G, new T.CircleGeometry(13, 20), new T.MeshBasicMaterial({ color: 0xff5a24 }), s.x, top + 5, s.z, q => { q.rotation.x = -Math.PI / 2; });
        anim.push(t => ps.forEach(q => { const k = (q.userData.o + t * 0.025) % 1; q.position.set(s.x + k * 26 + Math.sin(k * 9) * 3, s.h * 0.85 + k * 60, s.z + k * 12); q.scale.setScalar(4 + k * 13); q.material.opacity = 0.6 * (1 - k) * smooth(0, 0.12, k); }));
      } else if (s.kind === 'sand') {
        for (let j = 0; j < 7; j++) {
          const [x, y, z] = spot(s, 0.3, 0.9), g = new T.Group(); g.position.set(x, y, z); g.rotation.y = rnd() * 6; G.add(g);
          for (let q = 0; q < 6; q++) add(g, new T.CylinderGeometry(0.28, 0.36, 1.6, 6), lambert(0x9a7048), q * q * 0.07, 0.6 + q * 1.4, 0, m => { m.rotation.z = -q * 0.09; });
          for (let q = 0; q < 8; q++) { const h = new T.Group(); h.position.set(1.95, 8.2, 0); h.rotation.y = q * 0.785; g.add(h); add(h, new T.ConeGeometry(0.75, 4.8, 4), lambert(q % 2 ? 0x5a9150 : 0x6fa04a), 2.2, -0.5, 0, m => { m.rotation.z = -Math.PI / 2 - 0.35; m.scale.z = 0.25; }); }
        }
        const x = s.x, z = s.z, u = new T.Group(); u.position.set(x, top, z); G.add(u);
        add(u, new T.CylinderGeometry(0.1, 0.1, 5, 6), lambert(0xf7f1e3), 0, 2, 0);
        for (let j = 0; j < 8; j++) add(u, new T.ConeGeometry(3.2, 1.4, 1, 1, true, j * Math.PI / 4, Math.PI / 4), lambert(j % 2 ? 0xd8412f : 0xf7f1e3, { side: T.DoubleSide }), 0, 4.6, 0);
      } else if (s.kind === 'gull') {
        many(14, () => tree(s, 'ball', LEAF, 0.3, 0.7));
        many(12, () => { const [x, y, z] = spot(s, 0.3, 0.9), k = 2 + rnd() * 3; rocks.push([x, y, z, k, k * 1.5, k, '#d6d1c6']); });
      }
    }
    const inst = (geo, list) => {
      const m = new T.InstancedMesh(geo, lambert(0xffffff), list.length), o = new T.Object3D();
      list.forEach(([x, y, z, a, b, c, col], i) => { o.position.set(x, y, z); o.scale.set(a, b, c); o.rotation.y = i * 1.7; o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, C(col).multiplyScalar(0.92 + rnd() * 0.16)); });
      m.frustumCulled = false; G.add(m);
    };
    inst(new T.CylinderGeometry(0.22, 0.34, 3.4, 5), trunks); inst(new T.ConeGeometry(1, 1.25, 7), pines);
    inst(new T.IcosahedronGeometry(1, 0), balls); inst(rockGeo, rocks);
    return { group: G, update: (t, night) => { glow.emissiveIntensity = night * 1.6; anim.forEach(f => f(t, night)); } };
  };

  // ---------- 유리병 ----------
  // 위로 갈수록 옅어지는 빛줄기 (가산 혼합이라 검정은 투명해진다)
  const beamGeo = new T.CylinderGeometry(1.1, 0.6, 26, 12, 8, true);
  { const y = beamGeo.attributes.position, c = []; for (let i = 0; i < y.count; i++) { const k = (0.5 - y.getY(i) / 26) ** 1.6; c.push(k, k, k); } beamGeo.setAttribute('color', new T.Float32BufferAttribute(c, 3)); }
  const makeBottles = () => BOTTLES.map(b => {
    const g = new T.Group(), glass = lambert(0x5fc9a8, { transparent: true, opacity: 0.8, emissive: 0x1f7a62, emissiveIntensity: 0.6 });
    const tilt = new T.Group(); tilt.rotation.z = 0.5; g.add(tilt);
    add(tilt, new T.CylinderGeometry(0.5, 0.5, 1.5, 10), glass, 0, 0.4, 0); add(tilt, new T.CylinderGeometry(0.18, 0.45, 0.5, 10), glass, 0, 1.4, 0);
    add(tilt, new T.CylinderGeometry(0.18, 0.18, 0.5, 10), glass, 0, 1.8, 0); add(tilt, new T.CylinderGeometry(0.2, 0.17, 0.3, 8), lambert(0xb07a45), 0, 2.15, 0);
    add(tilt, new T.CylinderGeometry(0.2, 0.2, 1.1, 8), lambert(0xfff3d6, { emissive: 0xfff3d6, emissiveIntensity: 0.3 }), 0, 0.4, 0);
    const beam = add(g, beamGeo, new T.MeshBasicMaterial({ color: 0xffe9a0, vertexColors: true, fog: false, transparent: true, opacity: 0.2, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending }), 0, 13, 0);
    b.mesh = g; b.beam = beam; g.position.set(b.x, 0, b.z);
    return b;
  });

  // ---------- 갈매기와 돌고래 ----------
  const makeGulls = () => {
    const g = new T.Group(), white = lambert(0xffffff, { side: T.DoubleSide }), grey = lambert(0xbcc4c9, { side: T.DoubleSide }), list = [];
    const wing = new T.BufferGeometry(); wing.setAttribute('position', new T.Float32BufferAttribute([0, 0, 0.4, 0, 0, -0.3, 1.1, 0.12, 0.1, 1.1, 0.12, 0.1, 0, 0, -0.3, 2.1, 0, -0.35], 3)); wing.computeVertexNormals();
    for (let i = 0; i < 12; i++) {
      const b = new T.Group(); add(b, new T.SphereGeometry(1, 8, 6), white, 0, 0, 0, m => m.scale.set(0.24, 0.22, 0.75)); add(b, new T.ConeGeometry(0.08, 0.3, 5), lambert(0xf0a030), 0, 0.05, 0.85, m => { m.rotation.x = Math.PI / 2; });
      const l = add(b, wing, grey, 0, 0.08, 0), r = add(b, wing, grey, 0, 0.08, 0); r.scale.x = -1; g.add(b);
      list.push({ b, l, r, o: rnd() * 6.283, d: 12 + rnd() * 26, y: 9 + rnd() * 12, s: 0.22 + rnd() * 0.15, home: i > 3 });
    }
    const home = ISLANDS[7];
    return { group: g, update: (t, boat) => list.forEach(q => {
      const a = q.o + t * q.s, cx = q.home ? home.x : boat.x, cz = q.home ? home.z : boat.z;
      q.b.position.set(cx + Math.cos(a) * q.d, q.y + (q.home ? 20 : 0) + Math.sin(t * 0.7 + q.o), cz + Math.sin(a) * q.d); q.b.rotation.set(0, -a, 0.3, 'YXZ');
      const f = Math.sin(t * 7 + q.o * 5) * 0.5 * smooth(-0.3, 0.5, Math.sin(t * 0.6 + q.o)); q.l.rotation.z = f; q.r.rotation.z = -f;
    }) };
  };
  const makeDolphins = () => {
    const g = new T.Group(), skin = lambert(0x5f7f96, { flatShading: false }), belly = lambert(0xdfe9ec, { flatShading: false });
    const pod = [0, 1, 2].map(i => {
      const d = new T.Group(); add(d, new T.SphereGeometry(1, 14, 10), skin, 0, 0, 0, m => m.scale.set(0.5, 0.55, 1.7)); add(d, new T.SphereGeometry(1, 12, 8), belly, 0, -0.14, 0.1, m => m.scale.set(0.42, 0.45, 1.45));
      add(d, new T.ConeGeometry(0.2, 0.9, 8), skin, 0, -0.06, 1.8, m => { m.rotation.x = Math.PI / 2; }); add(d, new T.ConeGeometry(0.3, 0.8, 4), skin, 0, 0.7, -0.2, m => { m.scale.x = 0.25; m.rotation.x = -0.5; });
      add(d, new T.ConeGeometry(0.75, 0.8, 3), skin, 0, 0, -1.85, m => { m.scale.z = 0.2; m.rotation.x = Math.PI / 2; });
      d.visible = false; g.add(d); return { d, side: i === 1 ? -1 : 1, off: i * 0.9, ahead: i * 3 };
    });
    let until = 0, next = 25;
    return { group: g, get active() { return until > 0; }, update: (t, dt, boat) => {
      next -= dt; until -= dt;
      if (next < 0 && boat.speed > 6) { until = 16; next = 55; }
      const sn = Math.sin(boat.heading), cs = Math.cos(boat.heading);
      pod.forEach(p => {
        const k = (t * 0.36 + p.off * 0.37) % 1, y = Math.sin(k * 6.283) * 3.4 - 1.2, x = p.side * (6.5 + p.off * 1.5), z = 2 + p.ahead + k * 4;
        p.d.visible = until > 0 && y > -2.4; p.d.position.set(boat.x + x * cs + z * sn, y, boat.z - x * sn + z * cs); p.d.rotation.set(-Math.cos(k * 6.283) * 0.9, boat.heading, 0, 'YXZ');
      });
    } };
  };

  // ---------- 하루의 빛 ----------
  // 해 높이에 따른 색: 밤, 노을, 낮
  const LIGHT = {
    top: ['#0a1838', '#3f5f9e', '#3a86cc'], hor: ['#1f3a5c', '#f6ad7b', '#b7daef'], sun: ['#7f9bd0', '#ff9a4d', '#fff0cf'],
    deep: ['#06182c', '#17506a', '#056a92'], lit: ['#12405a', '#3f9a9b', '#22b9b4'], amb: ['#5b78ab', '#c9a7a8', '#cfe6ee'],
  };
  for (const k in LIGHT) LIGHT[k] = LIGHT[k].map(C);
  const mix3 = (out, [n, d, y], e) => e < 0.08 ? out.lerpColors(n, d, smooth(-0.24, 0.04, e)) : out.lerpColors(d, y, smooth(0.08, 0.42, e));
  const sun = new T.Vector3(), col = {};
  for (const k in LIGHT) col[k] = new T.Color();
  const daylight = day => {
    const a = (day - 0.25) * Math.PI * 2, e = Math.sin(a);
    sun.set(-Math.cos(a) * 0.9, e * 0.9, -0.35).normalize(); // 동(-x)에서 떠서 남쪽을 지나 서(+x)로
    for (const k in LIGHT) mix3(col[k], LIGHT[k], e);
    const night = 1 - smooth(-0.22, 0.0, e);
    skyU.uTop.value.copy(col.top); skyU.uHor.value.copy(col.hor); skyU.uSunCol.value.copy(col.sun); skyU.uSun.value.copy(sun); skyU.uNight.value = night;
    seaU.uDeep.value.copy(col.deep); seaU.uLit.value.copy(col.lit);
    return { e, night, sun, col };
  };

  return { ISLANDS, BOTTLES, inland, ground, groundAt, skyU, seaU, makeSky, makeSea, makeIslands, makeBottles, makeGulls, makeDolphins, daylight, add, lambert };
})();
