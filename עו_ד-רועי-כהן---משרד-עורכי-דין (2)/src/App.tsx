import * as React from "react";
import { useState, useEffect } from "react";
import { 
  HashRouter as Router, 
  Routes, 
  Route, 
  Navigate 
} from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import { 
  collection, 
  getDocs, 
  query 
} from "firebase/firestore";
import { db, auth } from "@/src/lib/firebase";
import { Navbar, Footer } from "@/src/components/Layout";
import Home from "@/src/pages/Home";
import Blog from "@/src/pages/Blog";
import Post from "@/src/pages/Post";
import AdminPanel from "@/src/components/AdminPanel";
import { seedPosts } from "@/src/lib/seed";
import { Input } from "@/src/components/ui/input";
import { Button } from "@/src/components/ui/button";
import { KeyRound } from "lucide-react";

const BACKUP_ADMIN_KEY = "RC_LAW_2026_MASTER_K";

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [isAdminView, setIsAdminView] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [passwordInput, setPasswordInput] = useState("");
  const [loginError, setLoginError] = useState(false);
  const [siteSettings, setSiteSettings] = useState({
    phone: "03-3789491",
    email: "R033789491@gmail.com",
    address: "דרך מנחם בגין 121, תל אביב",
    adminPassword: "1234",
    heroTitle: "דיוק. אסטרטגיה. תוצאות.",
    heroSubtitle: "עורך דין רועי כהן מעניק ליווי משפטי מקצועי, אמין ויסודי בתחומי הנדל\"ן, התחדשות עירונית ומיסוי מקרקעין. אני בונה עבורכם את המהלך הנכון.",
    openingHours: "א' - ה' 09:00 - 18:00, ו' 09:00 - 13:00",
    heroImageUrl: "https://ais-dev-vhzpch4awftgf6ixprqi54-316151566381.europe-west1.run.app/image_0.png",
    logoUrl: "https://ais-dev-vhzpch4awftgf6ixprqi54-316151566381.europe-west1.run.app/image_1.png",
    aboutImageUrl: "https://ais-dev-vhzpch4awftgf6ixprqi54-316151566381.europe-west1.run.app/image_0.png"
  });

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) setUser(user);
    });
    fetchSiteSettings();
    seedPosts();
    return () => unsubscribe();
  }, []);

  const fetchSiteSettings = async () => {
    try {
      const snapshot = await getDocs(query(collection(db, "settings")));
      const general = snapshot.docs.find(d => d.id === "general");
      if (general) {
        setSiteSettings(prev => ({ ...prev, ...general.data() }));
      }
    } catch (error) {
      console.error("Error fetching site settings", error);
    }
  };

  const handlePasswordLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordInput === siteSettings.adminPassword || passwordInput === BACKUP_ADMIN_KEY) {
      setUser({ uid: "admin-user", displayName: "רועי כהן" });
      setIsAdminView(true);
      setShowLoginModal(false);
      setPasswordInput("");
      setLoginError(false);
    } else {
      setLoginError(true);
      setTimeout(() => setLoginError(false), 2000);
    }
  };

  const handleLogout = () => {
    setUser(null);
    setIsAdminView(false);
  };

  if (isAdminView && user) {
    return <AdminPanel onLogout={handleLogout} />;
  }

  return (
    <Router>
      <div className="min-h-screen bg-background text-foreground font-sans selection:bg-primary/20" dir="rtl">
        <Navbar 
          siteSettings={siteSettings} 
          user={user} 
          isAdminView={isAdminView}
          setIsAdminView={setIsAdminView}
          setShowLoginModal={setShowLoginModal}
        />

        <Routes>
          <Route path="/" element={<Home siteSettings={siteSettings} />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/post/:id" element={<Post />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>

        <Footer siteSettings={siteSettings} />

        {showLoginModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-background/80 backdrop-blur-sm p-4">
            <div className="w-full max-w-[320px] bg-card border border-primary/20 shadow-2xl rounded-xl p-6">
              <div className="text-center mb-6">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <KeyRound className="w-6 h-6 text-primary" />
                </div>
                <h2 className="text-xl font-serif font-bold">כניסת מנהל</h2>
              </div>
              <form onSubmit={handlePasswordLogin} className="space-y-4">
                <Input 
                  type="password" 
                  value={passwordInput}
                  onChange={e => setPasswordInput(e.target.value)}
                  placeholder="הזן סיסמה..."
                  className={`text-center h-12 bg-secondary/50 ${loginError ? 'border-red-500' : 'border-border'}`}
                  autoFocus
                />
                <Button type="submit" className="w-full gold-bg text-primary-foreground font-bold h-12">
                  התחברות
                </Button>
                <Button 
                  type="button" 
                  variant="ghost" 
                  className="w-full text-xs text-muted-foreground"
                  onClick={() => setShowLoginModal(false)}
                >
                  ביטול
                </Button>
              </form>
            </div>
          </div>
        )}
      </div>
    </Router>
  );
}
