import { Environment, OrbitControls, useTexture } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import React, { useContext } from "react";
import { Jaka } from "./Jaka";
import { Sopia } from "./Sopia"; 
import { Angel } from "./Angel";
import { Walid } from "./Walid";
import { dataContext } from "../Context/user_context";

export const Experience = () => {
  // Ambil selectedCharacterName dari context
  const { selectedCharacterName, selectedBackground, animation } = useContext(dataContext);
  const texture = useTexture(selectedBackground || "textures/room1.jpg");
  const viewport = useThree((state) => state.viewport);

  return (
    <>
      <OrbitControls />
      {selectedCharacterName === "Jaka" && <Jaka position={[0, -5, 2]} scale={3.6} animation={animation} />}
      {selectedCharacterName === "Angel" && <Angel position={[0, -5, 2]} scale={3.6} animation={animation} />}
      {selectedCharacterName === "Bu Sopia" && <Sopia position={[0, -5, 2]} scale={3.6} animation={animation} />}
      {selectedCharacterName === "Pak Walid" && <Walid position={[0.1, -5, 3]} scale={3.6} animation={animation} />}
      
      <Environment preset="sunset" />
      <mesh>
        <planeGeometry args={[viewport.width, viewport.height]} />
        <meshBasicMaterial map={texture} />
      </mesh>
    </>
  );
};