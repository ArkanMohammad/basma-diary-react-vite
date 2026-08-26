import { useEffect, useState , useContext } from "react";
import { useNavigate } from "react-router-dom";
import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from "../../services/firebase";
import { AuthContext } from "../../hooks/AuthContext"
import MemoryCard from "../../components/MemoryCard/MemoryCard";
import "./MyBook.css";

function MyBook() {
  const navigate = useNavigate();
  const [myMemories, setMyMemories] = useState([]);
  const [activeFilter, setActiveFilter] = useState("All");
  const [loading, setLoading] = useState(true);

  const { currentUserId } = useContext(AuthContext);

  useEffect(() => {
    const fetchMyMemories = async () => {
      if (!currentUserId) {
        return;
      }

      try {
        const memoriesRef = collection(db, "memories");
        const q = query(memoriesRef, where("authorId", "==", currentUserId));
        const querySnapshot = await getDocs(q);

        const fetchedMemories = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));

        setMyMemories(fetchedMemories);
      } catch (error) {
        console.error("Error fetching my memories:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchMyMemories();
  }, [currentUserId]);

  const filteredMemories = myMemories.filter((memory) => {
    if (activeFilter === "All") return true;
    return memory.privacy?.toLowerCase() === activeFilter.toLowerCase();
  });

  if (loading) {
    return <div className="myBookLoading">Loading your book...</div>;
  }
    const handleLocalDelete = (deletedId) => {
    setMyMemories(prevMemories => prevMemories.filter(m => (m.id || m.docId) !== deletedId));
  };
  return (
    <section className="myBookPage">
      <div className="myBookTopBar">
        <header className="myBookHeader">
          <h2>My Book</h2>
          <span>{filteredMemories.length} memories</span>
        </header>
        <button 
          type="button" 
          className="newMemoryBtn"
          onClick={() => navigate("/add-memory")}
        >
          + New Memory
        </button>
      </div>
        <div className="privacyChipsRow">
        {["All", "Private", "Public"].map((filter) => (
          <button
            key={filter}
            type="button"
            className={`privacyChip ${activeFilter === filter ? "active" : ""}`}
            onClick={() => setActiveFilter(filter)}
          >
            {filter}
          </button>
        ))}
      </div>
      <span className="tagline">"A beautiful book for your special memories, keeping your moments warm forever."</span>
        <br /><br />
      {filteredMemories.length > 0 ? (
        <div className="myMemoriesGrid">
          {filteredMemories.map((memory) => (
            <MemoryCard 
            key={memory.id} 
            memory={memory}
            onDeleteSuccess={handleLocalDelete}
            />
          ))}
        </div>
      ) : (
        <div className="emptyBookState">
          <p>Your memory book is empty for this category. Click "+ New Memory" to write your first story! ✨</p>
        </div>
      )}
    </section>
  );
}

export default MyBook;