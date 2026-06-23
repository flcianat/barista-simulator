/* eslint-disable @typescript-eslint/no-unused-vars */
import { useEffect, useRef } from "react";

const MenuScene = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number | null>(null);
  const isDisposedRef = useRef(false);

  const cleanupScene = () => {
    if (isDisposedRef.current) return;
    isDisposedRef.current = true;

    console.log("🧹 Cleaning up menu scene...");

    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
      animationRef.current = null;
    }

    console.log("✅ Menu scene cleanup complete");
  };

  useEffect(() => {
    console.log("📋 MenuScene mounted");
    isDisposedRef.current = false;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Set canvas size
    const resizeCanvas = () => {
      const parent = canvas.parentElement;
      if (!parent) return;

      canvas.width = parent.clientWidth;
      canvas.height = parent.clientHeight;
      drawBackground(ctx, canvas);
    };

    // Draw background image
    const drawBackground = (
      ctx: CanvasRenderingContext2D,
      canvas: HTMLCanvasElement,
    ) => {
      const img = new Image();
      img.src = "/cafe_background.jpg";

      img.onload = () => {
        // Clear canvas
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Calculate aspect ratio to cover the entire canvas
        const imgAspect = img.width / img.height;
        const canvasAspect = canvas.width / canvas.height;

        let drawWidth, drawHeight, offsetX, offsetY;

        if (canvasAspect > imgAspect) {
          // Canvas is wider than image
          drawHeight = canvas.height;
          drawWidth = canvas.height * imgAspect;
          offsetX = (canvas.width - drawWidth) / 2;
          offsetY = 0;
        } else {
          // Canvas is taller than image
          drawWidth = canvas.width;
          drawHeight = canvas.width / imgAspect;
          offsetX = 0;
          offsetY = (canvas.height - drawHeight) / 2;
        }

        // Draw image covering the entire canvas
        ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);

        // Optional: Add a subtle dark overlay for better text readability
        ctx.fillStyle = "rgba(0, 0, 0, 0.3)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      };

      img.onerror = () => {
        console.error("❌ Failed to load cafe_background.jpg");
        // Fallback gradient if image fails to load
        const gradient = ctx.createLinearGradient(
          0,
          0,
          canvas.width,
          canvas.height,
        );
        gradient.addColorStop(0, "#1a0e08");
        gradient.addColorStop(0.5, "#2c1810");
        gradient.addColorStop(1, "#1a0e08");
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      };
    };

    // Initial render
    resizeCanvas();

    // Resize handler
    const handleResize = () => {
      if (!isDisposedRef.current) {
        resizeCanvas();
      }
    };
    window.addEventListener("resize", handleResize);

    // Animation loop for subtle effects (optional)
    let time = 0;
    const animate = () => {
      if (isDisposedRef.current) return;

      // You can add subtle animations here if needed
      // For example, a slow pulsing vignette effect

      time += 0.01;
      animationRef.current = requestAnimationFrame(animate);
    };
    animate();

    return () => {
      console.log("📋 MenuScene unmounting...");
      cleanupScene();
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        width: "100%",
        height: "100%",
        position: "absolute",
        top: 0,
        left: 0,
        zIndex: 1,
        display: "block",
        outline: "none",
      }}
    />
  );
};

export default MenuScene;
