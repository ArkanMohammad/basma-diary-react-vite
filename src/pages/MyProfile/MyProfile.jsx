import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from "../../services/firebase";
import { BookOpen, Star, MessageCircle, ChevronRight, User } from "lucide-react";
import "./MyProfile.css";

function MyProfile() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    memoriesCount: 0,
    favoritesCount: 0,
    momentsCount: 0,
  });
  const [loading, setLoading] = useState(true);

  const storedUser = JSON.parse(localStorage.getItem("basma_user"));
  const currentUserId = storedUser?.id || "";
  const userFullName = storedUser?.fullName || "Guest User";
  const userEmail = storedUser?.email || "";
  const username = userEmail ? `@${userEmail.split("@")[0]}` : "@username";

  useEffect(() => {
    const fetchProfileStats = async () => {
      if (!currentUserId) {
        setLoading(false);
        return;
      }

      try {
        const memoriesRef = collection(db, "memories");

        const memoriesQuery = query(memoriesRef, where("authorId", "==", currentUserId));
        const memoriesSnapshot = await getDocs(memoriesQuery);
        const memoriesCount = memoriesSnapshot.size;

        // ✅ Calculate total moments count dynamically from all user memories
        let totalMomentsCount = 0;
        memoriesSnapshot.forEach((doc) => {
          const memoryData = doc.data();
          if (memoryData.moments && Array.isArray(memoryData.moments)) {
            totalMomentsCount += memoryData.moments.length;
          }
        });

        const favoritesQuery = query(memoriesRef, where("favorites", "array-contains", currentUserId));
        const favoritesSnapshot = await getDocs(favoritesQuery);
        const favoritesCount = favoritesSnapshot.size;

        setStats((prev) => ({
          ...prev,
          memoriesCount,
          favoritesCount,
          momentsCount: totalMomentsCount, // ✅ Updates the dynamic moments count
        }));


      } catch (error) {
        console.error("Error fetching profile stats:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProfileStats();
  }, [currentUserId]);

  if (loading) {
    return <div className="profileLoading">Loading profile...</div>;
  }

  return (
    <section className="profilePage">
      <header className="profilePageHeader">
        <h2>My Profile</h2>
      </header>

      <div className="profileInfoCard">
        <div className="profileAvatarContainer">
          <User size={32} className="avatarPlaceholderIcon" />
        </div>
        <div className="profileUserMetadata">
          <h3>{userFullName}</h3>
          <span className="userHandleText">{username}</span>
          <span className="basmaUserText">BasmaUser</span>
        </div>
      </div>

      <div className="profileStatsGrid">
        <div className="statBoxCard">
          <BookOpen size={20} className="statBoxIcon" />
          <span className="statValueNumber">{stats.memoriesCount}</span>
          <span className="statLabelLabel">Memories</span>
        </div>

        <div className="statBoxCard">
          <Star size={20} className="statBoxIcon" />
          <span className="statValueNumber">{stats.favoritesCount}</span>
          <span className="statLabelLabel">Favorites</span>
        </div>

        <div className="statBoxCard">
          <MessageCircle size={20} className="statBoxIcon" />
          <span className="statValueNumber">{stats.momentsCount}</span>
          <span className="statLabelLabel">Moments</span>
        </div>
      </div>

      <div className="profileNavigationList">
        <button type="button" className="navListItemBtn" onClick={() => navigate("/my-book")}>
          <div className="navListLeftSection">
            <BookOpen size={18} />
            <span>My Book</span>
          </div>
          <ChevronRight size={18} className="navListArrowIcon" />
        </button>

        <button type="button" className="navListItemBtn" onClick={() => navigate("/favorites")}>
          <div className="navListLeftSection">
            <Star size={18} />
            <span>Favorites</span>
          </div>
          <ChevronRight size={18} className="navListArrowIcon" />
        </button>
      </div>
    </section>
  );
}

export default MyProfile;
