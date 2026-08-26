import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../../services/firebase";

import { CATEGORIES } from "../../utils/memoriesData";
import MemoryCard from "../../components/MemoryCard/MemoryCard";
import "./Discover.css";

function Discover() {
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [memories, setMemories] = useState([]);
  const [loading, setLoading] = useState(true);

  /* Fetch Initial Memories,Memories from Firebase Firestore */
  useEffect(() => {
    const fetchMemories = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, "memories"));
        const memoriesData = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setMemories(memoriesData);
      } catch (error) {
        console.error("Error fetching memories:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchMemories();
  }, []);

  /* Filter Memories by Category and Search Term */
  const filteredMemories = memories.filter((memory) => {
    const memoryTitle = memory.title || ""; 
    const matchesCategory = activeCategory === "All" || memory.category === activeCategory;
    const matchesSearch = memory.title.toLowerCase().includes(query.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  if (loading) {
    return <div>Loading memories...</div>;
  }
  
const handleLocalDelete = (deletedId) => {
  setMemories(prevMemories => 
    prevMemories.filter(m => {
      const currentId = m.id || m.docId;
      return currentId !== deletedId;
    })
  );
};
  return (
    <section className="discover">

      {/* Search Input Bar */}
      <div className="searchBar">
        <Search size={20} />
        <input
          type="search"
          placeholder="Search memories..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      {/* Category Filter Chips */}
      <div className="chips">
        {CATEGORIES.map((category) => (
          <button
            key={category}
            type="button"
            className={category === activeCategory ? "chip active" : "chip"}
            onClick={() => setActiveCategory(category)}
          >
            {category}
          </button>
        ))}
      </div>

      {/* Section Header */}
      <div className="sectionHead">
        <h2>Public Memories</h2>
        <span>{filteredMemories.length} memories</span>
      </div>
      <span className="tagline">"Beautiful moments are meant to be shared. Explore the footprints left by friends."</span>

      {/* Memories Grid List */}
      <div className="grid">
        {filteredMemories.map((memory) => (
          <MemoryCard 
          key={memory.id} 
          memory={memory} 
          onDeleteSuccess={handleLocalDelete}
          />
        ))}
      </div>

    </section>
  );
}

export default Discover;