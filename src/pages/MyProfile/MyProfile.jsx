import { useEffect, useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "../../services/firebase";
import { AuthContext } from "../../hooks/AuthContext"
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

const { currentUserId, currentUserFullName, user } = useContext(AuthContext);
const userFullName = currentUserFullName;
const userEmail = user?.email || "";  
const username = userEmail ? `@${userEmail.split("@")[0]}` : "@username";

    useEffect(() => {
    if (!currentUserId) {
      return;
    }
    setLoading(true);
    //fetch userProfile
    const memoriesRef = collection(db, "memories");
    const unsubscribe = onSnapshot(memoriesRef, (querySnapshot) => {
      let userMemoriesCount = 0;
      let totalMomentsCount = 0;
      let favoritesCount = 0;

      querySnapshot.forEach((doc) => {
        const memoryData = doc.data();

        // 1. Calculate user's created memories count
        if (memoryData.authorId === currentUserId) {
          userMemoriesCount++;
        }

        // 2. Scan every single memory in the app to find moments written by you
        if (memoryData.moments && Array.isArray(memoryData.moments)) {
          const matchingMoments = memoryData.moments.filter(moment => moment.userId === currentUserId);
          totalMomentsCount += matchingMoments.length;
        }

        // 3. Calculate user's favorites count
        if (memoryData.favorites && Array.isArray(memoryData.favorites) && memoryData.favorites.includes(currentUserId)) {
          favoritesCount++;
        }
      });

      setStats({
        memoriesCount: userMemoriesCount,
        favoritesCount: favoritesCount,
        momentsCount: totalMomentsCount,
      });
      setLoading(false);
    }, (error) => {
      console.error("Error listening to profile stats updates:", error);
      setLoading(false);
    });

    return () => unsubscribe();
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