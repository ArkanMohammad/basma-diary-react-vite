import { useEffect, useState, useContext } from "react";
import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from "../../services/firebase";
import MemoryCard from "../../components/MemoryCard/MemoryCard";
import { AuthContext } from "../../hooks/AuthContext"

import "./Favorites.css";

function Favorites() {
  const [favoriteMemories, setFavoriteMemories] = useState([]);
  const [loading, setLoading] = useState(true);

  const { currentUserId } = useContext(AuthContext);

  useEffect(() => {
    const fetchFavorites = async () => {
      if (!currentUserId) {
        setLoading(false);
        return;
      }

      try {
        const memoriesRef = collection(db, "memories");
        //get all memories where the current user's ID is in the "favorites" array
        const q = query(memoriesRef, where("favorites", "array-contains", currentUserId));
        const querySnapshot = await getDocs(q);
        
        const fetchedMemories = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        
        setFavoriteMemories(fetchedMemories);
      } catch (error) {
        console.error("Error fetching favorite memories:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchFavorites();
  }, [currentUserId]);

  if (loading) {
    return <div className="loadingText">Loading your favorites...</div>;
  }
    const handleLocalDelete = (deletedId) => {
    setFavoriteMemories(prevMemories => prevMemories.filter(m => (m.id || m.docId) !== deletedId));
};
  return (
    <section className="favoritesPage">
      <header className="favoritesHeader">
        <h2>Favorites</h2>
        <span>{favoriteMemories.length} saved</span>
      </header>
      <span className="tagline">"The special moments that left the deepest mark on your heart."</span>
        <br /><br />
      {favoriteMemories.length > 0 ? (
        <div className="memoriesGrid">
          {favoriteMemories.map((memory) => (
            <MemoryCard 
            key={memory.id} 
            memory={memory}
            onDeleteSuccess={handleLocalDelete}
            />
          ))}
        </div>
      ) : (
        <div className="emptyState">
          <p>No saved memories yet. Start exploring and star your favorite ones! ✨</p>
        </div>
      )}
    </section>
  );
}

export default Favorites;
