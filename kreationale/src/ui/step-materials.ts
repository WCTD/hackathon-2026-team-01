export const vertex = `
  varying vec3 p;
  varying vec3 world;
  varying vec3 n;
  varying vec2 screenPos;
  void main() {
    p = position;
    n = normal;
    world = (modelMatrix * vec4(position, 1.)).xyz;
    gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.);
    screenPos = gl_Position.xy;
  }
`;

const studio = `
  varying vec3 p;
  varying vec3 n;
  varying vec3 world;
  uniform float night;

  float panel(vec3 d, vec3 normal, vec2 size, float softness) {
    vec3 side = normalize(cross(normal, vec3(0., 1., 0.)));
    vec3 up = cross(side, normal);
    float depth = dot(d, normal);
    vec2 q = abs(vec2(dot(d, side), dot(d, up))) / max(depth, .001) - size;
    return step(.0, depth) * (1. - smoothstep(-softness, softness, max(q.x, q.y)));
  }

  float studioLight(vec3 r) {
    return panel(r, normalize(vec3(-.9, .93, -.4)), vec2(.98, .24), .085)
      + panel(r, normalize(vec3(.72, .9, .62)), vec2(.33, .66), .055) * .94
      + panel(r, normalize(vec3(-.68, .08, .78)), vec2(.06, .98), .036) * .8
      + panel(r, normalize(vec3(.38, .17, -.87)), vec2(.18, 1.), .04) * .73
      + panel(r, normalize(vec3(-.5, -.76, -.27)), vec2(.9, .085), .04) * .58;
  }

  float sq(float x) { return x*x; }
  float band(float x, float size) { return exp(-sq(x/size)); }
`;

export const glass = studio + `
  uniform vec3 halfSize;
  uniform vec3 marble;
  uniform float level;
  uniform float selected;

  float edgeDistance(vec3 v) {
    return max(min(v.x, v.y), min(max(v.x, v.y), v.z));
  }

  void main() {
    vec3 eye = normalize(cameraPosition);
    vec3 N = normalize(n);
    vec3 R = reflect(-eye, N);
    vec3 T = refract(-eye, N, 1./1.47);
    vec3 lengths = (sign(T) * halfSize - p) / (T + .00001);
    float distanceInGlass = max(0.,min(lengths.x, min(lengths.y, lengths.z)));
    vec3 end = p + T * distanceInGlass;
    vec3 exitN = normalize(max(abs(end) - halfSize + .11, 0.) * sign(end));
    vec3 bounced = reflect(T, exitN);
    float incidence = clamp(dot(eye, N), 0., 1.);
    float fresnel = .048 + .952 * pow(1.-incidence, 4.);
    float depth = clamp(distanceInGlass * .86, 0., 1.);
    float edge = edgeDistance(halfSize - abs(p));
    float inside = edgeDistance(halfSize - abs(end));
    float cut = 1. - smoothstep(.036, .116, edge);
    float prism = band(inside - .064, .034);
    float seam = band(edge - .084, .014);
    float side = abs(N.z);
    float top = max(0., N.y);
    float h = p.y / (2. * halfSize.y) + .5;
    float z = p.z / (2. * halfSize.z) + .5;
    float x = p.x / (2. * halfSize.x) + .5;
    float sheen = smoothstep(-.5, 1.25, z - x * .26);
    float tone = smoothstep(.0, 1., level);
    vec3 ink = vec3(.012, .082, .52);
    vec3 blue = vec3(.025, .28, 1.);
    vec3 sky = vec3(.38, .74, 1.);
    vec3 ice = vec3(.88, .98, 1.);
    vec3 core = mix(sky, blue, .29 + .7*tone);
    vec3 tint = mix(ice, core, .19 + .73*tone + .12*night);
    vec3 body = mix(core, ink, clamp(.11 + depth*.61 + .22*tone, 0., 1.));
    vec3 face = mix(body, core, .14 + .54*sheen + .14*h);
    face = mix(face, tint, .16 * (1.-tone));
    vec3 wall = mix(ink, blue, .15 + .64*h + .18*x);
    wall = mix(wall, sky, (1.-tone)*.58 + .06*h);
    vec3 surface = mix(core, tint, clamp(.72 - x*.32 + z*.25 - night*.22, 0., 1.));
    surface += ice * (.046 * sheen + .045 * selected);
    surface *= 1. - .23 * smoothstep(.35, 1.,x+.18*(1.-z)) - .11 * (1.-sheen);
    surface += ice * .125 * band(z - x*.48 - .26, .23);
    vec3 col = mix(mix(face, wall, side), surface, top);
    float tir = 1. - smoothstep(.70, .78, abs(dot(T, exitN)));
    col = mix(col, mix(blue, ink, .6*tone), tir * (.38 + .21*depth));
    col += vec3(.11, .32, .32) * studioLight(bounced) * (.17 + tir*.38);
    col += sky * (.12 * band(inside-.16, .082) + .28*prism);
    col = mix(col, ink, .34 * band(inside - .026, .018));
    col += ice * band(inside - .011, .01) * .29;
    col += sky * (.19 * band(h - .16, .08) + .095 * band(z - .9, .04));
    col -= vec3(.035, .09, .105) * band(h - .24, .06);
    col += ice * band(z - .77 + h * .086, .04) * .08;
    col += ice * band(z - .33 - x*.18, .16) * .06;
    col += ice * band(z - .25 - x*.18, .022) * .075;
    float neighbor = (1. - step(.999,level)) * smoothstep(.48,1.,x);
    col *= 1. - neighbor * (.31 * top + .18*side);
    col += vec3(.1, .21, .25) * band(h - .83 + .27*x, .08) * side;
    vec3 reflection = mix(ink, ice, smoothstep(-.32, .98, R.y));
    reflection += vec3(studioLight(R + p*.11));
    col = mix(col, reflection, .64 * fresnel);
    col = mix(col, ink, cut * (.2 +.32*depth));
    float polish = studioLight(R + p*.22);
    col += (vec3(.4,.68,1.) * .12 + vec3(polish)*.75) * cut;
    col += vec3(.65,.83,1.) * ((.16+.22*polish)*seam + .11*band(edge-.1,.012) + .2*prism);
    col += vec3(.31,.65,1.) * band(edge-.032,.02) * .17;
    col = mix(col, ice, .7*pow(1.-incidence, 3.));
    vec3 delta = world - marble;
    float high = max(0., -delta.y - .56);
    float contact = length(delta.xz);
    float shadow = length(delta.xz + vec2(-.08,-.04) * (high + .4));
    col *= 1. - top * exp(-sq(shadow / (.5 + high*.2))) * .39 * exp(-high * 1.7);
    col *= 1. - top * band(contact, .28) * .64 * exp(-high * 7.);
    float t = max(0., dot(-delta,R));
    float imageDistance = length(delta + t*R);
    float shine = (1. - smoothstep(.19,.59,imageDistance)) * smoothstep(.0,.27,t);
    col = mix(col, vec3(1., .5, .09), shine*top*.46*exp(-high));
    col += vec3(.5,.16,0.) * top * exp(-high*3.) * band(contact, .43);
    if (side > .99) {
      vec2 q = p.xy;
      if (abs(level-.5)<.05) q = mat2(.7071,.7071,-.7071,.7071)*q;
      q = abs(q);
      float dash = max(q.x-.17, q.y-.025);
      float plus = min(dash, max(q.y-.17,q.x-.025));
      float divide = min(dash, length(q-vec2(.0,.102))-.035);
      float equals = max(q.x-.16,abs(q.y-.066)-.024);
      float glyph = level < .125 ? plus : level < .375 ? dash : level < .625 ? plus : level < .875 ? divide : equals;
      col = mix(col,ice,(1.-smoothstep(-.008,.008,glyph))*.93);
    }
    gl_FragColor = vec4(col, 1.);
  }
`;

export const brass = studio + `
  void main() {
    vec3 N = normalize(n);
    vec3 eye = normalize(cameraPosition);
    vec3 R = reflect(-eye,N);
    float facing = max(0., dot(eye,N));
    vec3 key = normalize(vec3(-.65,.82,.7));
    float glow = max(0.,dot(N,key));
    float bounce = 1.-smoothstep(-1.,-.65,N.y);
    float rim = pow(1.-facing,2.8);
    vec3 col = mix(vec3(.85,.26,.025),vec3(1.,.61,.016),smoothstep(-.57,.62,N.y));
    col = mix(col, vec3(1.,.88,.43), pow(glow,4.) * .53);
    col += vec3(.2,.11,.05)*pow(glow,8.);
    col *= .8 + .2*smoothstep(-.52,.14,R.y);
    col += vec3(.21,.11,.008) * band(R.y+.38, .16);
    col += vec3(.35,.13,.03) * smoothstep(.05, .89, R.y);
    col = mix(col, vec3(.74,.2,.026),.45*bounce);
    col += vec3(.36,.34,.38)*bounce*band(N.y+.9,.047);
    col += vec3(.32,.43,.26)*smoothstep(.4,.99,N.x)*.64;
    col += vec3(.3,.28,.13)*rim;
    col += vec3(.28,.32,.39)*studioLight(R)*(.36+.35*glow)*(.3+.7*smoothstep(-.25,.72,R.y));
    col += vec3(.22,.36,.68)*panel(R, normalize(vec3(-.9,.87,-.12)), vec2(.41,.14), .065);
    col += vec3(.27,.4,.64)*pow(max(dot(R,normalize(vec3(-.8,.56,-.02))),.0),145.);
    col += vec3(.23,.38,.63)*pow(max(dot(R,normalize(vec3(.065,.65,.75))),.0),98.);
    col = mix(col, vec3(1.,.84,.35), pow(1.-facing,8.)*.72);
    gl_FragColor = vec4(col, 1.);
  }
`;

export const floor = `
  varying vec3 world;
  varying vec2 screenPos;
  uniform float night;
  uniform vec2 stride;
  void main() {
    vec2 pt = world.xz;
    float mask = 1. - smoothstep(.66, .998, max(abs(screenPos.x),abs(screenPos.y)));
    float contact = 0.;
    float light = 0.;
    for(int i=0; i<5; ++i) {
      float index = float(i);
      float height = index * stride.y;
      vec2 offset = pt - vec2((index-2.)*stride.x + .27*height, -.17*height);
      vec2 q = max(abs(offset)-vec2(.37,.99), 0.);
      float shadow = exp(-dot(q,q)/(.19+.56*height)) / (1.+height);
      contact += shadow;
      float streak = (length(q)-.35-.21*height)/(.13+.08*index);
      light += exp(-streak*streak) * (.6/(1.+height));
    }
    float haze = exp(-dot(pt*vec2(.3,.49),pt*vec2(.3,.49)));
    float opacity = .29*contact + .21*light + .093*haze;
    vec3 color = mix(vec3(.19,.39,.87),vec3(.07,.33,1.),night);
    color = mix(color,vec3(.05,.17,.42),min(1.,contact*contact*.48)*(1.-night));
    gl_FragColor = vec4(color, opacity * mask);
  }
`;
