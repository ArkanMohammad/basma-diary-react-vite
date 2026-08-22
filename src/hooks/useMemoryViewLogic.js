import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../services/firebase";
import { toggleMemoryFavorite, addNewMoment, toggleMomentLike, deleteMomentFromMemory, editMomentInMemory } from "./useMemoryActions";

export function useMemoryViewLogic() {
  const { id } = useParams();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const editFileInputRef = useRef(null);
  const storedUser = JSON.parse(localStorage.getItem("basma_user"));
  const currentUserId = storedUser?.id || "";
  const currentUserFullName = storedUser?.fullName || "Anonymous";

  const [loading, setLoading] = useState(true);
  const [savingMoment, setSavingMoment] = useState(false);
  const [memory, setMemory] = useState(null);
  const [isAccordionOpen, setIsAccordionOpen] = useState(true);
  const [isFavorite, setIsFavorite] = useState(false);
  const [favoritesCount, setFavoritesCount] = useState(0);
  const [newMomentInput, setNewMomentInput] = useState("");
  const [momentImageFile, setMomentImageFile] = useState(null);
  const [momentImagePreview, setMomentImagePreview] = useState(null);

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingMomentIndex, setEditingMomentIndex] = useState(null);
  const [editMomentInput, setEditMomentInput] = useState("");
  const [editMomentImageFile, setEditMomentImageFile] = useState(null);
  const [editMomentImagePreview, setEditMomentImagePreview] = useState(null);

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deletingMomentIndex, setDeletingMomentIndex] = useState(null);

  useEffect(() => {
    let isMounted = true;
    const fetchMemory = async () => {
      try {
        const docRef = doc(db, "memories", id);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists() && isMounted) {
          const data = docSnap.data();
          setMemory({ id: docSnap.id, ...data });
          setFavoritesCount(data.favorites?.length || 0);
          setIsFavorite(data.favorites?.includes(currentUserId) || false);
        } else if (isMounted) {
          navigate("/my-book");
        }
      } catch (error) {
        if (error.name !== "AbortError") {
          console.error("Error fetching memory details:", error);
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchMemory();
    return () => {
      isMounted = false;
    };
  }, [id, currentUserId, navigate]);

  const handleFavoriteClick = async () => {
    const res = await toggleMemoryFavorite(memory.id, currentUserId, isFavorite);
    if (res && res.success) {
      setIsFavorite(res.newState);
      setFavoritesCount(prev => prev + res.change);
    }
  };

  const handleMomentImageChange = (e) => {
    const file = e.target.files[0];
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
      setMemory(prev => ({
        ...prev,
        moments: prev.moments ? [...prev.moments, momentObject] : [momentObject]
      }));
      setNewMomentInput("");
      setMomentImageFile(null);
      setMomentImagePreview(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
    setSavingMoment(false);
  };

  const handleMomentLike = async (momentIndex) => {
    const result = await toggleMomentLike(memory.id, memory.moments, momentIndex, currentUserId);
    if (result) {
      setMemory(prev => ({ ...prev, moments: result }));
    }
  };

  const handleDeleteMoment = (momentIndex) => {
    setDeletingMomentIndex(momentIndex);
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDeleteSubmit = async () => {
    if (deletingMomentIndex === null) return;
    const result = await deleteMomentFromMemory(memory.id, memory.moments, deletingMomentIndex);
    if (result) {
      setMemory(prev => ({ ...prev, moments: result }));
      setIsDeleteModalOpen(false);
      setDeletingMomentIndex(null);
    }
  };

  const handleOpenEditModal = (momentIndex, currentText, currentImage) => {
    setEditingMomentIndex(momentIndex);
    setEditMomentInput(currentText);
    setEditMomentImageFile(null); 
    setEditMomentImagePreview(currentImage || null);
    setIsEditModalOpen(true);
  };

  const handleEditMomentImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setEditMomentImageFile(file);
      setEditMomentImagePreview(URL.createObjectURL(file));
    }
  };

  const removeEditMomentImage = () => {
    setEditMomentImageFile(null);
    setEditMomentImagePreview(null);
    if (editFileInputRef.current) editFileInputRef.current.value = "";
  };

  const handleEditMomentSubmit = async (e) => {
    e.preventDefault();
    if (!editMomentInput.trim()) return;

    const result = await editMomentInMemory(
      memory.id, 
      memory.moments, 
      editingMomentIndex, 
      editMomentInput, 
      editMomentImageFile, 
      editMomentImagePreview
    );

    if (result) {
      setMemory(prev => ({ ...prev, moments: result }));
      setIsEditModalOpen(false);
      setEditMomentImageFile(null);
      setEditMomentImagePreview(null);
    }
  };

  return {
    navigate,
    fileInputRef,
    editFileInputRef,
    currentUserId,
    currentUserFullName,
    loading,
    savingMoment,
    memory,
    isAccordionOpen,
    setIsAccordionOpen,
    isFavorite,
    favoritesCount,
    newMomentInput,
    setNewMomentInput,
    momentImagePreview,
    isEditModalOpen,
    setIsEditModalOpen,
    editMomentInput,
    setEditMomentInput,
    editMomentImagePreview,
    isDeleteModalOpen,
    setIsDeleteModalOpen,
    handleFavoriteClick,
    handleMomentImageChange,
    removeSelectedMomentImage,
    handleAddMomentSubmit,
    handleMomentLike,
    handleDeleteMoment,
    handleConfirmDeleteSubmit,
    handleOpenEditModal,
    handleEditMomentImageChange,
    removeEditMomentImage,
    handleEditMomentSubmit
  };
}