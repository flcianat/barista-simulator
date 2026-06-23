import { useEffect, useRef } from "react";
import {
  Engine,
  Scene,
  ArcRotateCamera,
  //   HemisphericLight,
  MeshBuilder,
  Vector3,
  StandardMaterial,
  Color3,
} from "@babylonjs/core";
import "@babylonjs/inspector";

const BabylonScene = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!canvasRef.current) return;

    const engine = new Engine(canvasRef.current, true);
    const scene = new Scene(engine);

    // Camera
    const camera = new ArcRotateCamera(
      "camera",
      -Math.PI / 2,
      Math.PI / 3,
      10,
      Vector3.Zero(),
      scene,
    );
    camera.attachControl(canvasRef.current, true);

    // Light
    // const light = new HemisphericLight("light", new Vector3(0, 1, 0), scene);

    // Coffee Shop Counter
    const counter = MeshBuilder.CreateBox(
      "counter",
      {
        width: 4,
        height: 0.2,
        depth: 2,
      },
      scene,
    );
    counter.position.y = -0.5;

    // Coffee Machine
    const machine = MeshBuilder.CreateBox(
      "machine",
      {
        width: 1,
        height: 1.5,
        depth: 0.8,
      },
      scene,
    );
    machine.position.set(-0.5, 0.3, -0.5);

    const machineMat = new StandardMaterial("machineMat", scene);
    machineMat.diffuseColor = new Color3(0.2, 0.2, 0.2);
    machine.material = machineMat;

    // Coffee Cup
    const cup = MeshBuilder.CreateCylinder(
      "cup",
      {
        height: 0.5,
        diameterTop: 0.3,
        diameterBottom: 0.25,
      },
      scene,
    );
    cup.position.set(0.5, 0.05, -0.5);

    const cupMat = new StandardMaterial("cupMat", scene);
    cupMat.diffuseColor = new Color3(1, 1, 1);
    cup.material = cupMat;

    // Inspector (development only)
    scene.debugLayer.show();

    engine.runRenderLoop(() => {
      scene.render();
    });

    window.addEventListener("resize", () => {
      engine.resize();
    });

    return () => {
      engine.dispose();
    };
  }, []);

  return <canvas ref={canvasRef} style={{ width: "100%", height: "100%" }} />;
};

export default BabylonScene;
