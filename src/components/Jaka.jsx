import React, { useRef, useEffect, useContext } from "react";
import { useGLTF, useFBX, useAnimations } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { dataContext } from "../Context/user_context";

const talkAnimations = ["Talking", "Talking2", "Talking3"];

export function Jaka(props) {
  const { nodes, materials } = useGLTF("/models/jaka.glb");
  const { animations: idleClips } = useFBX("/animations/Idlelaki.fbx");
  const { animations: talkingClips } = useFBX("/animations/Talking.fbx");
  const { animations: talkingClips2 } = useFBX("/animations/Talking2.fbx");
  const { animations: talkingClips3 } = useFBX("/animations/Talking3.fbx");
  const { animations: listeningClips } = useFBX("/animations/Listening.fbx");

  
  const { speaking, isListening } = useContext(dataContext);
  idleClips[0].name = "Idlelaki";
  talkingClips[0].name = "Talking";
  talkingClips2[0].name = "Talking2";
  talkingClips3[0].name = "Talking3";
  listeningClips[0].name = "Listening";

  const group = useRef();
  const { actions } = useAnimations(
    [
      idleClips[0],
      talkingClips[0],
      talkingClips2[0],
      talkingClips3[0],
      listeningClips[0],
    ],
    nodes.Hips
  );

  useEffect(() => {
    if (isListening) {
      actions["Listening"].reset().fadeIn(0.5).play();
      return () => {
        actions["Listening"].fadeOut(0.5);
      };
    } else if (speaking) {
      const randomTalkAnim =
        talkAnimations[Math.floor(Math.random() * talkAnimations.length)];
      actions[randomTalkAnim].reset().fadeIn(0.5).play();

      return () => {
        actions[randomTalkAnim].fadeOut(0.5);
      };
    } else {
      actions["Idlelaki"].reset().fadeIn(0.5).play();

      return () => {
        actions["Idlelaki"].fadeOut(0.5);
      };
    }
  }, [isListening, speaking, actions]);

  useFrame((state) => {
    const headFollow = true;
    if (headFollow && group.current) {
      const headBone = group.current.getObjectByName("Head");
      if (headBone) {
        headBone.lookAt(state.camera.position);
      }
    }

    const bodyFollow = true;
    if (bodyFollow && group.current) {
      const hipsBone = group.current.getObjectByName("Body");
      if (hipsBone) {
        hipsBone.lookAt(state.camera.position);
      }
    }
  });
  return (
    <group {...props} dispose={null} ref={group}>
      <primitive object={nodes.Hips} />
      <skinnedMesh
        geometry={nodes.Wolf3D_Hair.geometry}
        material={materials.Wolf3D_Hair}
        skeleton={nodes.Wolf3D_Hair.skeleton}
      />
      <skinnedMesh
        geometry={nodes.Wolf3D_Glasses.geometry}
        material={materials.Wolf3D_Glasses}
        skeleton={nodes.Wolf3D_Glasses.skeleton}
      />
      <skinnedMesh
        geometry={nodes.Wolf3D_Outfit_Top.geometry}
        material={materials.Wolf3D_Outfit_Top}
        skeleton={nodes.Wolf3D_Outfit_Top.skeleton}
      />
      <skinnedMesh
        geometry={nodes.Wolf3D_Outfit_Bottom.geometry}
        material={materials.Wolf3D_Outfit_Bottom}
        skeleton={nodes.Wolf3D_Outfit_Bottom.skeleton}
      />
      <skinnedMesh
        geometry={nodes.Wolf3D_Outfit_Footwear.geometry}
        material={materials.Wolf3D_Outfit_Footwear}
        skeleton={nodes.Wolf3D_Outfit_Footwear.skeleton}
      />
      <skinnedMesh
        geometry={nodes.Wolf3D_Body.geometry}
        material={materials.Wolf3D_Body}
        skeleton={nodes.Wolf3D_Body.skeleton}
      />
      <skinnedMesh
        name="EyeLeft"
        geometry={nodes.EyeLeft.geometry}
        material={materials.Wolf3D_Eye}
        skeleton={nodes.EyeLeft.skeleton}
        morphTargetDictionary={nodes.EyeLeft.morphTargetDictionary}
        morphTargetInfluences={nodes.EyeLeft.morphTargetInfluences}
      />
      <skinnedMesh
        name="EyeRight"
        geometry={nodes.EyeRight.geometry}
        material={materials.Wolf3D_Eye}
        skeleton={nodes.EyeRight.skeleton}
        morphTargetDictionary={nodes.EyeRight.morphTargetDictionary}
        morphTargetInfluences={nodes.EyeRight.morphTargetInfluences}
      />
      <skinnedMesh
        name="Wolf3D_Head"
        geometry={nodes.Wolf3D_Head.geometry}
        material={materials.Wolf3D_Skin}
        skeleton={nodes.Wolf3D_Head.skeleton}
        morphTargetDictionary={nodes.Wolf3D_Head.morphTargetDictionary}
        morphTargetInfluences={nodes.Wolf3D_Head.morphTargetInfluences}
      />
      <skinnedMesh
        name="Wolf3D_Teeth"
        geometry={nodes.Wolf3D_Teeth.geometry}
        material={materials.Wolf3D_Teeth}
        skeleton={nodes.Wolf3D_Teeth.skeleton}
        morphTargetDictionary={nodes.Wolf3D_Teeth.morphTargetDictionary}
        morphTargetInfluences={nodes.Wolf3D_Teeth.morphTargetInfluences}
      />
    </group>
  );
}

useGLTF.preload("/models/Jaka.glb");
