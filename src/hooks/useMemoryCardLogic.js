/** Custom Hook for MemoryCard */
import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { toggleMemoryFavorite, addNewMoment, deleteEntireMemory } from "./useMemoryActions";

export function useMemoryCardLogic({ memory }) {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const storedUser = JSON.parse(localStorage.getItem("basma_user"));
  const currentUserId = storedUser?.id || "";
  const currentUserFullName = storedUser?.fullName || "Anonymous";

  const [isFavorite, setIsFavorite] = useState(false);
  const [favoritesCount, setFavoritesCount] = useState(0);
  const [momentsCount, setMomentsCount] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newMomentInput, setNewMomentInput] = useState("");
  const [savingMoment, setSavingMoment] = useState(false);
  const [momentImageFile, setMomentImageFile] = useState(null);
  const [momentImagePreview, setMomentImagePreview] = useState(null);

  useEffect(() => {
    if (memory.favorites) {
      setIsFavorite(memory.favorites.includes(currentUserId));
      setFavoritesCount(memory.favorites.length);
    }
    if (memory.moments) {
      setMomentsCount(memory.moments.length);
    }
  }, [memory.favorites, memory.moments, currentUserId]);

  const handleDeleteMemory = async (e) => {
    e.stopPropagation(); 
    const memoryId = memory.id || memory.docId; 
    if (!memoryId) {
      alert("Error: Memory ID is missing. Check your data fetch! ⚠️");
      return;
    }
    const success = await deleteEntireMemory(memoryId);
    if (success) {
      window.location.reload(); 
    }
  };

  const handleFavoriteClick = async (e) => {
    e.stopPropagation();
    const res = await toggleMemoryFavorite(memory.id, currentUserId, isFavorite);
    if (res && res.success) {
      setIsFavorite(res.newState);
      setFavoritesCount(prev => prev + res.change);
    }
  };

  const handleShareMomentClick = (e) => {
    e.stopPropagation();
    if (!currentUserId) {
      alert("Please log in to share a moment! 🙏");
      return;
    }
    setIsModalOpen(true);
  };

  const handleMomentImageChange = (e) => {
    const file = e.target.files;
    if (file) {
      setMomentImageFile(file);
      setMomentImagePreview(URL.createObjectURL(file));
    }
  };

  const removeSelectedMomentImage = () => {
    setMomentImageFile(null);
    setMomentImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleAddMomentSubmit = async (e) => {
    e.preventDefault();
    if (!newMomentInput.trim()) return;
    setSavingMoment(true);
    
    const momentObject = await addNewMoment(memory.id, newMomentInput, momentImageFile, currentUserId, currentUserFullName);
    
    if (momentObject) {
      setMomentsCount(prev => prev + 1);
      setNewMomentInput("");
      setMomentImageFile(null);
      setMomentImagePreview(null);
      setIsModalOpen(false);
    }
    setSavingMoment(false);
  };

  return {
    navigate,
    fileInputRef,
    currentUserId,
    currentUserFullName,
    isFavorite,
    favoritesCount,
    momentsCount,
    isModalOpen,
    setIsModalOpen,
    newMomentInput,
    setNewMomentInput,
    savingMoment,
    momentImagePreview,
    handleDeleteMemory,
    handleFavoriteClick,
    handleShareMomentClick,
    handleMomentImageChange,
    removeSelectedMomentImage,
    handleAddMomentSubmit
  };
}
