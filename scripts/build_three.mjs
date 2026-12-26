// Gói three.js cho mô phỏng 3D: chỉ lấy những lớp public/js/fig3d.js dùng, nén vào một file để trang tải một lần.
// Chạy lại khi nâng bản three hoặc cần thêm lớp: npm i && node scripts/build_three.mjs
import { build } from "esbuild";
import { readFileSync, copyFileSync } from "fs";
const ROOT = new URL("..", import.meta.url).pathname;
const CORE = "WebGLRenderer Scene Group PerspectiveCamera Vector3 Vector2 Matrix4 Quaternion Color Raycaster Plane Object3D Mesh InstancedMesh Points BufferGeometry BufferAttribute Float32BufferAttribute BoxGeometry SphereGeometry CylinderGeometry ConeGeometry CircleGeometry RingGeometry PlaneGeometry TorusGeometry TubeGeometry LatheGeometry CapsuleGeometry IcosahedronGeometry ExtrudeGeometry ShapeGeometry Shape CatmullRomCurve3 MeshStandardMaterial MeshPhysicalMaterial MeshBasicMaterial ShaderMaterial ShadowMaterial PointsMaterial HemisphereLight DirectionalLight PointLight AmbientLight CanvasTexture DataTexture SRGBColorSpace NoColorSpace RepeatWrapping FrontSide BackSide DoubleSide GreaterDepth LessEqualDepth AlwaysDepth PCFSoftShadowMap AdditiveBlending NormalBlending ACESFilmicToneMapping NoToneMapping MathUtils REVISION".split(" ");
const r = await build({
  stdin: { contents: `export { ${CORE.join(", ")} } from "three";\nexport { LineSegments2 } from "three/examples/jsm/lines/LineSegments2.js";\nexport { LineSegmentsGeometry } from "three/examples/jsm/lines/LineSegmentsGeometry.js";\nexport { LineMaterial } from "three/examples/jsm/lines/LineMaterial.js";`, resolveDir: ROOT },
  bundle: true, minify: true, format: "esm", target: "es2020", outfile: ROOT + "public/vendor/three/three.gs.min.js", legalComments: "eof", metafile: true,
});
copyFileSync(ROOT + "node_modules/three/LICENSE", ROOT + "public/vendor/three/LICENSE");
const v = JSON.parse(readFileSync(ROOT + "node_modules/three/package.json", "utf8")).version;
console.log(`three ${v}:`, Math.round(Object.values(r.metafile.outputs)[0].bytes / 1024), "KB");
