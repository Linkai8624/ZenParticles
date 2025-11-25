import { HandLandmarker, FilesetResolver } from "@mediapipe/tasks-vision";
import { HandStats } from "../types";

export class VisionService {
  private handLandmarker: HandLandmarker | undefined;
  private video: HTMLVideoElement | null = null;
  private lastVideoTime = -1;
  private animationId: number | null = null;
  private onStatsUpdate: (stats: HandStats) => void;

  constructor(onStatsUpdate: (stats: HandStats) => void) {
    this.onStatsUpdate = onStatsUpdate;
  }

  async initialize() {
    const vision = await FilesetResolver.forVisionTasks(
      "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.0/wasm"
    );
    
    this.handLandmarker = await HandLandmarker.createFromOptions(vision, {
      baseOptions: {
        modelAssetPath: "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task",
        delegate: "GPU"
      },
      runningMode: "VIDEO",
      numHands: 2
    });
  }

  async startCamera(videoElement: HTMLVideoElement) {
    this.video = videoElement;
    
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: 640,
          height: 480,
          facingMode: "user"
        }
      });
      this.video.srcObject = stream;
      await new Promise<void>((resolve) => {
        if (this.video) {
          this.video.onloadeddata = () => {
             this.video?.play();
             resolve();
          };
        }
      });
      this.detectLoop();
    } else {
      throw new Error("Camera not supported");
    }
  }

  private detectLoop = () => {
    if (this.video && this.handLandmarker && !this.video.paused && !this.video.ended) {
      // Only detect if video frame has changed
      if (this.video.currentTime !== this.lastVideoTime) {
        const startTimeMs = performance.now();
        const result = this.handLandmarker.detectForVideo(this.video, startTimeMs);
        this.lastVideoTime = this.video.currentTime;
        
        this.processResults(result);
      }
    }
    this.animationId = requestAnimationFrame(this.detectLoop);
  };

  private processResults(result: any) {
    const stats: HandStats = {
      isDetected: false,
      pinchDistance: 1, // Default open
      handDistance: 0.5, // Default medium scale
      centroid: { x: 0, y: 0 }
    };

    if (result.landmarks && result.landmarks.length > 0) {
      stats.isDetected = true;
      
      // Hand 1 (Primary) - Control Dispersion/Morph
      const hand1 = result.landmarks[0];
      const thumbTip = hand1[4];
      const indexTip = hand1[8];
      
      // Calculate Euclidian distance between thumb and index (approx 0 to 0.2 in normalized coord)
      const dist = Math.sqrt(
        Math.pow(thumbTip.x - indexTip.x, 2) + 
        Math.pow(thumbTip.y - indexTip.y, 2) + 
        Math.pow(thumbTip.z - indexTip.z, 2)
      );
      // Normalize somewhat: < 0.05 is closed, > 0.15 is open
      stats.pinchDistance = Math.min(Math.max((dist - 0.02) * 5, 0), 1); 

      // Hand 2 - If exists, control Scale via distance between hands
      if (result.landmarks.length > 1) {
        const hand2 = result.landmarks[1];
        const h1Wrist = hand1[0];
        const h2Wrist = hand2[0];
        
        const hDist = Math.sqrt(
          Math.pow(h1Wrist.x - h2Wrist.x, 2) + 
          Math.pow(h1Wrist.y - h2Wrist.y, 2)
        );
        stats.handDistance = Math.min(Math.max(hDist, 0), 1);
      }
    }

    this.onStatsUpdate(stats);
  }

  stop() {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
    }
    if (this.video && this.video.srcObject) {
      const stream = this.video.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
    }
  }
}
