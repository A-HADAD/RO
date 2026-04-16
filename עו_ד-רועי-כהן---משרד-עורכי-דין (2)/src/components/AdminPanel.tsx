import * as React from "react";
import { useState, useEffect } from "react";
import { 
  collection, 
  addDoc, 
  getDocs, 
  updateDoc, 
  deleteDoc, 
  doc, 
  query, 
  orderBy,
  serverTimestamp 
} from "firebase/firestore";
import { db, auth, signOut } from "@/src/lib/firebase";
import { Button } from "@/src/components/ui/button";
import { Input } from "@/src/components/ui/input";
import { Textarea } from "@/src/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/src/components/ui/card";
import { motion } from "motion/react";
import { 
  Plus, 
  Trash2, 
  Edit, 
  LogOut, 
  Settings as SettingsIcon, 
  FileText,
  Save,
  X,
  ShieldCheck,
  Mail,
  Phone
} from "lucide-react";

const handleFirestoreError = (error: any, operation: string, path: string) => {
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous
    },
    operationType: operation,
    path
  };
  console.error("Firestore Error:", JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
};

export default function AdminPanel({ onLogout }: { onLogout: () => void }) {
  const [posts, setPosts] = useState<any[]>([]);
  const [contacts, setContacts] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<"posts" | "settings" | "contacts">("posts");
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    title: "",
    content: "",
    category: "נדל\"ן",
    imageUrl: ""
  });

  const [settings, setSettings] = useState({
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
  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "success">("idle");

  useEffect(() => {
    fetchPosts();
    fetchSettings();
    fetchContacts();
  }, []);

  const fetchContacts = async () => {
    try {
      const q = query(collection(db, "contacts"), orderBy("createdAt", "desc"));
      const snapshot = await getDocs(q);
      setContacts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    } catch (error) {
      handleFirestoreError(error, "GET", "contacts");
    }
  };

  const fetchSettings = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, "settings"));
      const generalSettings = querySnapshot.docs.find(d => d.id === "general");
      if (generalSettings) {
        setSettings(prev => ({ ...prev, ...generalSettings.data() }));
      }
    } catch (error) {
      handleFirestoreError(error, "GET", "settings");
    }
  };

  const handleSaveSettings = async () => {
    setSaveStatus("saving");
    try {
      await updateDoc(doc(db, "settings", "general"), settings);
      setSaveStatus("success");
      setTimeout(() => setSaveStatus("idle"), 3000);
    } catch (error) {
      try {
        const { setDoc } = await import("firebase/firestore");
        await setDoc(doc(db, "settings", "general"), settings);
        setSaveStatus("success");
        setTimeout(() => setSaveStatus("idle"), 3000);
      } catch (e) {
        handleFirestoreError(e, "WRITE", "settings/general");
      }
    }
  };

  const fetchPosts = async () => {
    try {
      const q = query(collection(db, "posts"), orderBy("createdAt", "desc"));
      const snapshot = await getDocs(q);
      setPosts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    } catch (error) {
      handleFirestoreError(error, "GET", "posts");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) {
        await updateDoc(doc(db, "posts", editingId), {
          ...formData,
          updatedAt: serverTimestamp()
        });
      } else {
        await addDoc(collection(db, "posts"), {
          ...formData,
          createdAt: serverTimestamp(),
          authorId: auth.currentUser?.uid || "admin-user"
        });
      }
      resetForm();
      fetchPosts();
    } catch (error) {
      console.error("Error saving post", error);
    }
  };

  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const handleDelete = async (id: string) => {
    try {
      await deleteDoc(doc(db, "posts", id));
      setDeleteConfirmId(null);
      fetchPosts();
    } catch (error) {
      console.error("Error deleting post", error);
    }
  };

  const resetForm = () => {
    setFormData({ title: "", content: "", category: "נדל\"ן", imageUrl: "" });
    setIsAdding(false);
    setEditingId(null);
  };

  return (
    <div className="min-h-screen bg-background p-4 md:p-8" dir="rtl">
      <div className="max-w-6xl mx-auto">
        <header className="flex justify-between items-center mb-12">
          <div>
            <h1 className="text-3xl font-bold font-serif">ממשק ניהול</h1>
            <p className="text-muted-foreground">עורך דין רועי כהן | ניהול תוכן</p>
          </div>
          <div className="flex gap-4">
            <Button variant="outline" onClick={onLogout}>
              <LogOut className="w-4 h-4 ml-2" />
              התנתק
            </Button>
          </div>
        </header>

        <div className="grid md:grid-cols-4 gap-8">
          {/* Sidebar */}
          <div className="space-y-2">
            <Button 
              variant={activeTab === "posts" ? "secondary" : "ghost"} 
              className="w-full justify-start"
              onClick={() => setActiveTab("posts")}
            >
              <FileText className="w-4 h-4 ml-2" />
              פוסטים בבלוג
            </Button>
            <Button 
              variant={activeTab === "settings" ? "secondary" : "ghost"} 
              className="w-full justify-start"
              onClick={() => setActiveTab("settings")}
            >
              <SettingsIcon className="w-4 h-4 ml-2" />
              הגדרות אתר
            </Button>
            <Button 
              variant={activeTab === "contacts" ? "secondary" : "ghost"} 
              className="w-full justify-start"
              onClick={() => setActiveTab("contacts")}
            >
              <Mail className="w-4 h-4 ml-2" />
              פניות לקוחות
            </Button>
          </div>

          {/* Main Content */}
          <div className="md:col-span-3 space-y-6">
            {activeTab === "posts" ? (
              <>
                <div className="flex justify-between items-center">
                  <h2 className="text-xl font-bold">ניהול פוסטים</h2>
                  {!isAdding && (
                    <Button onClick={() => setIsAdding(true)} className="gold-bg text-primary-foreground">
                      <Plus className="w-4 h-4 ml-2" />
                      פוסט חדש
                    </Button>
                  )}
                </div>
                {isAdding || editingId ? (
                  <Card>
                    <CardHeader>
                      <CardTitle>{editingId ? "עריכת פוסט" : "יצירת פוסט חדש"}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-2">
                          <label className="text-sm font-medium">כותרת</label>
                          <Input 
                            value={formData.title}
                            onChange={e => setFormData({...formData, title: e.target.value})}
                            required 
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-sm font-medium">קטגוריה</label>
                          <Input 
                            value={formData.category}
                            onChange={e => setFormData({...formData, category: e.target.value})}
                            required 
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-sm font-medium">כתובת תמונה</label>
                          <Input 
                            value={formData.imageUrl}
                            onChange={e => setFormData({...formData, imageUrl: e.target.value})}
                            placeholder="https://..."
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-sm font-medium">תוכן</label>
                          <Textarea 
                            value={formData.content}
                            onChange={e => setFormData({...formData, content: e.target.value})}
                            className="min-h-[300px]"
                            required 
                          />
                        </div>
                        <div className="flex gap-4 pt-4">
                          <Button type="submit" className="gold-bg text-primary-foreground">
                            <Save className="w-4 h-4 ml-2" />
                            שמור פוסט
                          </Button>
                          <Button type="button" variant="outline" onClick={resetForm}>
                            <X className="w-4 h-4 ml-2" />
                            ביטול
                          </Button>
                        </div>
                      </form>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="grid gap-4">
                    {posts.map(post => (
                      <Card key={post.id} className="hover:border-primary/30 transition-colors">
                        <CardContent className="p-6 flex justify-between items-center">
                          <div>
                            <h3 className="font-bold text-lg">{post.title}</h3>
                            <p className="text-sm text-muted-foreground">{post.category} | {post.createdAt?.toDate ? post.createdAt.toDate().toLocaleDateString('he-IL') : new Date(post.createdAt).toLocaleDateString('he-IL')}</p>
                          </div>
                          <div className="flex gap-2">
                            <Button variant="ghost" size="icon" onClick={() => {
                              setEditingId(post.id);
                              setFormData({
                                title: post.title,
                                content: post.content,
                                category: post.category,
                                imageUrl: post.imageUrl || ""
                              });
                            }}>
                              <Edit className="w-4 h-4 text-blue-500" />
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              onClick={() => deleteConfirmId === post.id ? handleDelete(post.id) : setDeleteConfirmId(post.id)}
                              className={deleteConfirmId === post.id ? "bg-red-50 text-red-600 animate-pulse" : ""}
                            >
                              <Trash2 className="w-4 h-4 text-red-500" />
                            </Button>
                            {deleteConfirmId === post.id && (
                              <Button 
                                variant="ghost" 
                                size="sm" 
                                className="text-xs text-muted-foreground"
                                onClick={() => setDeleteConfirmId(null)}
                              >
                                ביטול
                              </Button>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                    {posts.length === 0 && (
                      <div className="text-center py-12 text-muted-foreground border-2 border-dashed rounded-xl">
                        אין פוסטים להצגה. צור את הפוסט הראשון שלך!
                      </div>
                    )}
                  </div>
                )}
              </>
            ) : activeTab === "settings" ? (
              <Card>
                <CardHeader>
                  <CardTitle>הגדרות אתר ותוכן</CardTitle>
                </CardHeader>
                <CardContent className="space-y-8">
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <h3 className="font-bold border-b pb-2">פרטי התקשרות</h3>
                      <div className="space-y-2">
                        <label className="text-sm font-medium">טלפון</label>
                        <Input 
                          value={settings.phone}
                          onChange={e => setSettings({...settings, phone: e.target.value})}
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-medium">אימייל</label>
                        <Input 
                          value={settings.email}
                          onChange={e => setSettings({...settings, email: e.target.value})}
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-medium">כתובת</label>
                        <Input 
                          value={settings.address}
                          onChange={e => setSettings({...settings, address: e.target.value})}
                        />
                      </div>
                    </div>

                    <div className="space-y-4">
                      <h3 className="font-bold border-b pb-2">אבטחה</h3>
                      <div className="space-y-2">
                        <label className="text-sm font-medium">סיסמת ניהול (נוכחית: {settings.adminPassword})</label>
                        <Input 
                          type="text"
                          value={settings.adminPassword}
                          onChange={e => setSettings({...settings, adminPassword: e.target.value})}
                          placeholder="שנה סיסמה..."
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h3 className="font-bold border-b pb-2">תוכן דף הבית</h3>
                    <div className="grid md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-sm font-medium">כותרת ראשית (Hero)</label>
                        <Input 
                          value={settings.heroTitle}
                          onChange={e => setSettings({...settings, heroTitle: e.target.value})}
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-medium">שעות פעילות</label>
                        <Input 
                          value={settings.openingHours}
                          onChange={e => setSettings({...settings, openingHours: e.target.value})}
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">תת-כותרת (Hero)</label>
                      <Textarea 
                        value={settings.heroSubtitle}
                        onChange={e => setSettings({...settings, heroSubtitle: e.target.value})}
                      />
                    </div>
                    <div className="grid md:grid-cols-3 gap-6">
                      <div className="space-y-2">
                        <label className="text-sm font-medium">כתובת לוגו</label>
                        <Input 
                          value={settings.logoUrl}
                          onChange={e => setSettings({...settings, logoUrl: e.target.value})}
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-medium">תמונה ראשית (Hero)</label>
                        <Input 
                          value={settings.heroImageUrl}
                          onChange={e => setSettings({...settings, heroImageUrl: e.target.value})}
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-medium">תמונת אודות</label>
                        <Input 
                          value={settings.aboutImageUrl}
                          onChange={e => setSettings({...settings, aboutImageUrl: e.target.value})}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 pt-4">
                    <Button 
                      onClick={handleSaveSettings} 
                      disabled={saveStatus === "saving"}
                      className="gold-bg text-primary-foreground min-w-[140px]"
                    >
                      {saveStatus === "saving" ? "שומר..." : (
                        <>
                          <Save className="w-4 h-4 ml-2" />
                          שמור הגדרות
                        </>
                      )}
                    </Button>
                    {saveStatus === "success" && (
                      <motion.span 
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="text-green-600 font-bold flex items-center gap-2"
                      >
                        <ShieldCheck className="w-5 h-5" />
                        השינויים נשמרו בהצלחה!
                      </motion.span>
                    )}
                  </div>

                  <div className="mt-8 p-6 bg-blue-50 rounded-xl border border-blue-100 text-sm text-blue-900">
                    <h4 className="font-bold mb-3 flex items-center gap-2">
                      <FileText className="w-4 h-4" />
                      גישה ישירה למסד הנתונים (Firestore)
                    </h4>
                    <p className="mb-4">כדי לצפות, לערוך או לגבות את המידע ישירות מהשרתים של Firebase, בצעו את הצעדים הבאים:</p>
                    <ol className="list-decimal list-inside space-y-2 mb-4">
                      <li>היכנסו לקישור הישיר: <a href="https://console.firebase.google.com/project/gen-lang-client-0890579430/firestore/databases/ai-studio-aff1d31d-103b-4f49-aeb0-21e4accb9860/data" target="_blank" className="text-blue-600 underline font-mono">מסוף Firebase</a></li>
                      <li>התחברו עם חשבון הגוגל שלכם.</li>
                      <li>במסך שייפתח תראו שלוש תיקיות עיקריות:
                        <ul className="list-disc list-inside mr-6 mt-1 space-y-1">
                          <li><code className="bg-blue-100 px-1 rounded">posts</code> - כל המאמרים שכתבתם.</li>
                          <li><code className="bg-blue-100 px-1 rounded">settings</code> - הגדרות האתר והסיסמה.</li>
                          <li><code className="bg-blue-100 px-1 rounded">contacts</code> - כל פניות הלקוחות מהאתר.</li>
                        </ul>
                      </li>
                    </ol>
                    <p className="text-xs opacity-70 italic">* שימו לב: שינוי ידני במסד הנתונים עלול להשפיע על תצוגת האתר באופן מיידי.</p>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h2 className="text-xl font-bold">פניות לקוחות אחרונות</h2>
                  <Button variant="outline" size="sm" onClick={fetchContacts}>רענן פניות</Button>
                </div>
                <div className="grid gap-4">
                  {contacts.length > 0 ? contacts.map(contact => (
                    <Card key={contact.id} className="border-border/60">
                      <CardContent className="p-6">
                        <div className="flex flex-col md:flex-row justify-between gap-4">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <h3 className="font-bold text-lg">{contact.name}</h3>
                              <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full">
                                {contact.createdAt?.toDate ? contact.createdAt.toDate().toLocaleString('he-IL') : new Date(contact.createdAt).toLocaleString('he-IL')}
                              </span>
                            </div>
                            <p className="text-sm font-medium text-primary">{contact.subject || "ללא נושא"}</p>
                            <p className="text-sm text-muted-foreground mt-2 bg-secondary/30 p-3 rounded-lg border border-border/40 italic">
                              "{contact.message}"
                            </p>
                          </div>
                          <div className="flex flex-col gap-2 text-sm min-w-[200px]">
                            <a href={`tel:${contact.phone}`} className="flex items-center gap-2 hover:text-primary transition-colors">
                              <Phone className="w-4 h-4" />
                              {contact.phone}
                            </a>
                            <a href={`mailto:${contact.email}`} className="flex items-center gap-2 hover:text-primary transition-colors">
                              <Mail className="w-4 h-4" />
                              {contact.email}
                            </a>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  )) : (
                    <div className="text-center py-20 text-muted-foreground border-2 border-dashed rounded-2xl">
                      טרם התקבלו פניות מהאתר.
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
