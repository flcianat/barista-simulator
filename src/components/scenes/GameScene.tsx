import { useEffect, useRef } from "react";
import {
  Engine,
  Scene,
  UniversalCamera,
  HemisphericLight,
  PointLight,
  Vector3,
  MeshBuilder,
  StandardMaterial,
  Color3,
  Color4,
  SceneLoader,
} from "@babylonjs/core";
import "@babylonjs/loaders";

interface GameSceneProps {
  onSceneReady?: (scene: Scene) => void;
}

const GameScene = ({ onSceneReady }: GameSceneProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!canvasRef.current) return;

    const engine = new Engine(canvasRef.current, true, {
      preserveDrawingBuffer: true,
      stencil: true,
    });

    const scene = new Scene(engine);
    scene.clearColor = new Color4(0.95, 0.9, 0.82, 1);

    // ===== FIRST PERSON CAMERA (BARISTA POV) =====
    const camera = new UniversalCamera(
      "fpsCamera",
      new Vector3(0, 1.6, -2),
      scene,
    );

    camera.setTarget(new Vector3(0, 1.6, 0));
    camera.attachControl(canvasRef.current, true);

    camera.keysUp.push(87);
    camera.keysDown.push(83);
    camera.keysLeft.push(65);
    camera.keysRight.push(68);

    camera.speed = 0.1;
    camera.inertia = 0.2;
    camera.fov = 1.1;
    camera.minZ = 0.1;

    let bobTime = 0;
    scene.onBeforeRenderObservable.add(() => {
      bobTime += 0.01;
      camera.position.y = 1.6 + Math.sin(bobTime * 2) * 0.015;

      if (camera.position.z > -0.5) camera.position.z = -0.5;
      if (camera.position.z < -3) camera.position.z = -3;
      if (camera.position.x > 3) camera.position.x = 3;
      if (camera.position.x < -3) camera.position.x = -3;
    });

    // ===== LIGHTING =====
    const ambientLight = new HemisphericLight(
      "ambient",
      new Vector3(0, 1, 0),
      scene,
    );
    ambientLight.intensity = 0.6;
    ambientLight.diffuse = new Color3(1, 0.95, 0.85);

    const pointLight = new PointLight(
      "pointLight",
      new Vector3(0, 3, 0),
      scene,
    );
    pointLight.intensity = 0.8;
    pointLight.diffuse = new Color3(1, 0.9, 0.7);

    // ===== LINGKUNGAN KEDAI KOPI =====

    const floor = MeshBuilder.CreateGround(
      "floor",
      { width: 10, height: 12 },
      scene,
    );
    const floorMat = new StandardMaterial("floorMat", scene);
    floorMat.diffuseColor = new Color3(0.3, 0.2, 0.15);
    floor.material = floorMat;

    const backWall = MeshBuilder.CreateBox(
      "backWall",
      { width: 10, height: 4, depth: 0.2 },
      scene,
    );
    backWall.position = new Vector3(0, 2, -3.5);
    const wallMat = new StandardMaterial("wallMat", scene);
    wallMat.diffuseColor = new Color3(0.2, 0.3, 0.3);
    backWall.material = wallMat;

    const menuBoard = MeshBuilder.CreatePlane(
      "menuBoard",
      { width: 3, height: 1.5 },
      scene,
    );
    menuBoard.position = new Vector3(0, 2.5, -3.39);
    const boardMat = new StandardMaterial("boardMat", scene);
    boardMat.diffuseColor = new Color3(0.1, 0.1, 0.1);
    menuBoard.material = boardMat;

    // ===== MEJA BAR =====
    const counterMat = new StandardMaterial("counterMat", scene);
    counterMat.diffuseColor = new Color3(0.8, 0.8, 0.8);

    const counterBaseMat = new StandardMaterial("counterBaseMat", scene);
    counterBaseMat.diffuseColor = new Color3(0.4, 0.25, 0.15);

    const counterTop = MeshBuilder.CreateBox(
      "counterTop",
      { width: 6, height: 0.1, depth: 1.2 },
      scene,
    );
    counterTop.position = new Vector3(0, 1.05, 0);
    counterTop.material = counterMat;

    const counterBody = MeshBuilder.CreateBox(
      "counterBody",
      { width: 5.8, height: 1, depth: 1 },
      scene,
    );
    counterBody.position = new Vector3(0, 0.5, 0);
    counterBody.material = counterBaseMat;

    // ===== PERALATAN BARISTA =====

    // MATERIAL UNTUK PERALATAN LAINNYA
    const posMat = new StandardMaterial("posMat", scene);
    posMat.diffuseColor = new Color3(0.1, 0.1, 0.1);

    // ===== LOAD POS TABLET =====
    SceneLoader.ImportMeshAsync("", "/models/", "pos_tablet.glb", scene)
      .then((result) => {
        const posMesh = result.meshes[0];
        posMesh.position = new Vector3(-0.3, 1.1, -0.2);
        posMesh.normalizeToUnitCube();
        posMesh.scaling.scaleInPlace(0.6);
        posMesh.rotationQuaternion = null;
        posMesh.rotation = new Vector3(0, Math.PI / -2, 0);
      })
      .catch((err) => {
        console.error("Gagal memuat pos_tablet.glb:", err);
      });

    // ===== LOAD ESPRESSO MACHINE =====
    SceneLoader.ImportMeshAsync("", "/models/", "espresso_machine.glb", scene)
      .then((result) => {
        const machine = result.meshes[0];

        // Posisi di atas meja (sebelah kanan barista)
        machine.position = new Vector3(0.8, 1.1, -0.3);

        // Normalisasi dan skala
        machine.normalizeToUnitCube();
        machine.scaling.scaleInPlace(0.8); // Sesuaikan ukuran

        // Reset rotation
        machine.rotationQuaternion = null;

        // Sesuaikan rotasi agar menghadap barista
        // Coba nilai ini, sesuaikan jika perlu
        machine.rotation = new Vector3(0, Math.PI / 2, 0);
        // Atau coba: machine.rotation = new Vector3(0, Math.PI, 0);
        // Atau: machine.rotation = new Vector3(0, Math.PI / 2, 0);

        console.log("✅ Espresso machine berhasil dimuat!");
      })
      .catch((err) => {
        console.error("❌ Gagal memuat espresso_machine.glb:", err);
      });

    // ===== LOAD COFFEE GRINDER =====
    SceneLoader.ImportMeshAsync("", "/models/", "coffee_grinder.glb", scene)
      .then((result) => {
        const grinder = result.meshes[0];

        // Posisi di atas meja (sebelah kanan mesin espresso)
        grinder.position = new Vector3(1.5, 1.6, -0.4);

        // Normalisasi dan skala
        grinder.normalizeToUnitCube();
        grinder.scaling.scaleInPlace(0.9); // Sesuaikan ukuran

        // Reset rotation
        grinder.rotationQuaternion = null;

        // Sesuaikan rotasi agar menghadap barista
        grinder.rotation = new Vector3(0, 0, 0);
        // Atau coba: grinder.rotation = new Vector3(0, Math.PI, 0);
        // Atau: grinder.rotation = new Vector3(0, Math.PI / 2, 0);

        console.log("✅ Coffee grinder berhasil dimuat!");
      })
      .catch((err) => {
        console.error("❌ Gagal memuat coffee_grinder.glb:", err);
      });

    // ===== AREA PELANGGAN =====

    const customerTable = MeshBuilder.CreateCylinder(
      "customerTable",
      { height: 0.05, diameter: 1.5 },
      scene,
    );
    customerTable.position = new Vector3(-2, 0.8, 3);
    customerTable.material = counterBaseMat;

    const tableLeg = MeshBuilder.CreateCylinder(
      "tableLeg",
      { height: 0.8, diameter: 0.1 },
      scene,
    );
    tableLeg.position = new Vector3(-2, 0.4, 3);
    tableLeg.material = counterMat;

    const chair = MeshBuilder.CreateBox(
      "chair",
      { width: 0.5, height: 0.5, depth: 0.5 },
      scene,
    );
    chair.position = new Vector3(-2, 0.25, 4);
    chair.material = posMat;

    const pot = MeshBuilder.CreateCylinder(
      "pot",
      { height: 0.5, diameterTop: 0.6, diameterBottom: 0.4 },
      scene,
    );
    pot.position = new Vector3(3, 0.25, 4);
    const plant = MeshBuilder.CreateSphere("plant", { diameter: 1 }, scene);
    plant.position = new Vector3(3, 0.8, 4);
    const plantMat = new StandardMaterial("plantMat", scene);
    plantMat.diffuseColor = new Color3(0.1, 0.5, 0.2);
    plant.material = plantMat;

    onSceneReady?.(scene);

    engine.runRenderLoop(() => scene.render());

    const handleResize = () => engine.resize();
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      engine.stopRenderLoop();
      scene.dispose();
      engine.dispose();
    };
  }, [onSceneReady]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        width: "100%",
        height: "100%",
        display: "block",
        position: "absolute",
        top: 0,
        left: 0,
        zIndex: 1,
        cursor: "crosshair",
      }}
    />
  );
};

export default GameScene;
