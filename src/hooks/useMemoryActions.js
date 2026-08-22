/*Custom hook for Memory Actions*/
import { doc, updateDoc, arrayUnion, arrayRemove, deleteDoc } from "firebase/firestore";
import { db } from "../services/firebase"; // Double-check this matches your firebase configuration path
// Shared Big Memory Favorite Toggle
export const toggleMemoryFavorite = async (memoryId, currentUserId, isFavorite) => {
  if (!currentUserId) {
    alert("Please log in to add to favorites! 🙏");
    return { success: false };
  }
  const memoryRef = doc(db, "memories", memoryId);
  try {
    if (isFavorite) {
      await updateDoc(memoryRef, { favorites: arrayRemove(currentUserId) });
      return { success: true, change: -1, newState: false };
    } else {
      await updateDoc(memoryRef, { favorites: arrayUnion(currentUserId) });
      return { success: true, change: 1, newState: true };
    }
  } catch (error) {
    console.error("Error updating memory favorites:", error);
    return { success: false, error };
  }
};
//Shared Image Compressor Utility (Prevents Firebase Document Size limits)
export const compressMomentImage = async (imageFile) => {
  if (!imageFile) return "";
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(imageFile);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target.result;
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const MAX_WIDTH = 800;
        const scaleSize = MAX_WIDTH / img.width;
        canvas.width = img.width > MAX_WIDTH ? MAX_WIDTH : img.width;
        canvas.height = img.width > MAX_WIDTH ? img.height * scaleSize : img.height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.7));
      };
      img.onerror = (error) => reject(error);
    };
    reader.onerror = (error) => reject(error);
  });
};
//Shared Add New Moment Handler
export const addNewMoment = async (memoryId, momentText, imageFile, currentUserId, currentUserFullName) => {
  if (!currentUserId) {
    alert("Please log in to share a moment! 🙏");
    return null;
  }
  const memoryRef = doc(db, "memories", memoryId);
  try {
    const compressedImgUrl = await compressMomentImage(imageFile);
    const momentObject = {
      text: momentText.trim(),
      userId: currentUserId,
      userFullName: currentUserFullName,
      createdAt: new Date().toISOString(),
      image: compressedImgUrl,
      likes: []
    };
    await updateDoc(memoryRef, { moments: arrayUnion(momentObject) });
    const storedUser = JSON.parse(localStorage.getItem("basma_user"));
    if (storedUser) {
      storedUser.momentsCount = (storedUser.momentsCount || 0) + 1; 
      localStorage.setItem("basma_user", JSON.stringify(storedUser));
    }    
    return momentObject;
  } catch (error) {
    console.error("Error saving new moment:", error);
    return null;
  }
};
//Shared Moment Like Toggle (The small heart interaction)
export const toggleMomentLike = async (memoryId, currentMoments, momentIndex, currentUserId) => {
  if (!currentUserId) {
    alert("Please log in to like this moment! 🙏");
    return null;
  }
  const memoryRef = doc(db, "memories", memoryId);
  const updatedMoments = [...currentMoments];
  const targetMoment = updatedMoments[momentIndex];

  if (!targetMoment.likes) targetMoment.likes = [];

  if (targetMoment.likes.includes(currentUserId)) {
    targetMoment.likes = targetMoment.likes.filter(uid => uid !== currentUserId);
  } else {
    targetMoment.likes.push(currentUserId);
  }

  try {
    await updateDoc(memoryRef, { moments: updatedMoments });
    return updatedMoments;
  } catch (error) {
    console.error("Error updating moment likes:", error);
    return null;
  }
};
//Shared Delete Individual Moment Handler
export const deleteMomentFromMemory = async (memoryId, currentMoments, momentIndex) => {
  const memoryRef = doc(db, "memories", memoryId);
  const updatedMoments = currentMoments.filter((_, idx) => idx !== momentIndex);
  try {
    await updateDoc(memoryRef, { moments: updatedMoments });
    return updatedMoments;
  } catch (error) {
    console.error("Error deleting moment:", error);
    return null;
  }
};
//Shared Edit Moment Payload Handler
export const editMomentInMemory = async (memoryId, currentMoments, momentIndex, newText, newImageFile, currentPreviewUrl) => {
  const memoryRef = doc(db, "memories", memoryId);
  const updatedMoments = [...currentMoments];
  try {
    let finalImageUrl = currentPreviewUrl;
    if (newImageFile) {
      finalImageUrl = await compressMomentImage(newImageFile);
    }
    updatedMoments[momentIndex] = {
      ...updatedMoments[momentIndex],
      text: newText.trim(),
      image: finalImageUrl,
      updatedAt: new Date().toISOString()
    };
    await updateDoc(memoryRef, { moments: updatedMoments });
    return updatedMoments;
  } catch (error) {
    console.error("Error updating moment:", error);
    return null;
  }
};
//Shared Complete Memory Document Deletion Handler
export const deleteEntireMemory = async (memoryId) => {
  try {
    await deleteDoc(doc(db, "memories", memoryId));
    return true;
  } catch (error) {
    console.error("Error deleting complete document:", error);
    return false;
  }
};