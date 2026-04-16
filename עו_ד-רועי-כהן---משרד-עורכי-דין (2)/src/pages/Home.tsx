import * as React from "react";
import { useState, useEffect } from "react";
import { 
  Scale, 
  ShieldCheck, 
  Handshake, 
  ChevronLeft, 
  Phone, 
  Mail, 
  MapPin,
  Building2,
  FileText,
  Gavel,
  Home as HomeIcon
} from "lucide-react";
import { Button } from "@/src/components/ui/button";
import { Input } from "@/src/components/ui/input";
import { Textarea } from "@/src/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/src/components/ui/card";
import { motion } from "motion/react";
import { Link } from "react-router-dom";
import { collection, addDoc, serverTimestamp, query, orderBy, limit, getDocs } from "firebase/firestore";
import { db } from "@/src/lib/firebase";

const expertise = [
  {
    title: "מקרקעין ונדל\"ן",
    description: "ליווי עסקאות מכר ורכישה, בדיקות נאותות, ורישום זכויות בטאבו.",
    icon: HomeIcon
  },
  {
    title: "התחדשות עירונית",
    description: "ייצוג דיירים ויזמים בפרויקטים של תמ\"א 38 ופינוי בינוי.",
    icon: Building2
  },
  {
    title: "מיסוי מקרקעין",
    description: "תכנון מס אופטימלי, הגשת שומות וטיפול בהחזרי מס שבח.",
    icon: FileText
  },
  {
    title: "ליטיגציה אזרחית",
    description: "ייצוג בבתי משפט בסכסוכי מקרקעין, חוזים ותביעות כספיות.",
    icon: Gavel
  }
];

export default function Home({ siteSettings }: any) {
  const [latestPosts, setLatestPosts] = useState<any[]>([]);
  const [isSubmittingContact, setIsSubmittingContact] = useState(false);
  const [contactSuccess, setContactSuccess] = useState(false);

  useEffect(() => {
    fetchLatestPosts();
    // Handle hash scroll on mount
    if (window.location.hash) {
      const id = window.location.hash.substring(1);
      const element = document.getElementById(id);
      if (element) {
        setTimeout(() => {
          element.scrollIntoView({ behavior: 'smooth' });
        }, 100);
      }
    }
  }, []);

  const fetchLatestPosts = async () => {
    try {
      const q = query(collection(db, "posts"), orderBy("createdAt", "desc"), limit(3));
      const snapshot = await getDocs(q);
      setLatestPosts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    } catch (error) {
      console.error("Error fetching latest posts", error);
    }
  };

  const handleContactSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmittingContact(true);
    const formData = new FormData(e.currentTarget);
    const data = {
      name: formData.get("name"),
      phone: formData.get("phone"),
      email: formData.get("email"),
      subject: formData.get("subject"),
      message: formData.get("message"),
      createdAt: serverTimestamp()
    };

    try {
      await addDoc(collection(db, "contacts"), data);
      setContactSuccess(true);
      (e.target as HTMLFormElement).reset();
    } catch (error) {
      console.error("Error submitting contact form", error);
    } finally {
      setIsSubmittingContact(false);
    }
  };

  return (
    <main>
      {/* Hero Section */}
      <section id="home" className="relative pt-32 pb-20 md:pt-48 md:pb-32 overflow-hidden">
        <div className="container mx-auto px-4 relative">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
            >
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-bold mb-6">
                <Scale className="w-3 h-3" />
                אסטרטגיה משפטית מנצחת
              </div>
              <h1 className="text-5xl md:text-7xl font-bold leading-tight mb-6 font-serif">
                {siteSettings.heroTitle.split(". ").map((part: string, i: number, arr: string[]) => (
                  <React.Fragment key={i}>
                    {i === arr.length - 1 ? (
                      <span className="gold-gradient">{part}</span>
                    ) : (
                      <>{part}. </>
                    )}
                    {i === 1 && <br />}
                  </React.Fragment>
                ))}
              </h1>
              <p className="text-xl text-muted-foreground mb-8 max-w-lg leading-relaxed">
                {siteSettings.heroSubtitle}
              </p>
              <div className="flex flex-wrap gap-4">
                <Button 
                  size="lg" 
                  className="gold-bg text-primary-foreground font-bold px-8 h-14 text-lg"
                  onClick={() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })}
                >
                  ייעוץ ראשוני חינם
                </Button>
                <Button 
                  size="lg" 
                  variant="outline" 
                  className="px-8 h-14 text-lg border-primary/30"
                  onClick={() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })}
                >
                  למידע נוסף
                </Button>
              </div>
            </motion.div>
            
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="relative"
            >
              <div className="aspect-[4/5] rounded-2xl overflow-hidden border border-primary/20 shadow-2xl shadow-primary/10 relative group">
                <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent opacity-60" />
                <img 
                  src={siteSettings.heroImageUrl} 
                  alt="עורך דין רועי כהן" 
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="absolute -bottom-6 -right-6 bg-secondary p-6 rounded-xl border border-border shadow-xl hidden md:block">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-primary/10 rounded-full">
                    <ShieldCheck className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">ערך עליון</p>
                    <p className="font-bold">אמינות ללא פשרות</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Expertise Section */}
      <section id="expertise" className="py-24 bg-secondary/30 relative">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4 font-serif">תחומי התמחות</h2>
            <div className="h-1 w-20 bg-primary mx-auto mb-6" />
            <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
              אני מתמחה במתן פתרונות משפטיים מקיפים בעולם המקרקעין, תוך דגש על אסטרטגיה חכמה ושקיפות מלאה.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {expertise.map((item, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <Card className="bg-background border-border/50 hover:border-primary/50 transition-all group h-full relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-16 h-16 bg-primary/5 rounded-bl-full -mr-8 -mt-8 group-hover:bg-primary/10 transition-all" />
                  <CardHeader>
                    <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                      <item.icon className="w-7 h-7 text-primary" />
                    </div>
                    <CardTitle className="text-xl font-serif">{item.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground leading-relaxed">
                      {item.description}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-24">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
            >
              <img 
                src={siteSettings.logoUrl} 
                alt="Logo" 
                className="w-48 mb-8 opacity-50"
                referrerPolicy="no-referrer"
              />
              <h2 className="text-4xl font-bold mb-6 font-serif">אודותיי</h2>
              <p className="text-lg text-muted-foreground mb-6 leading-relaxed">
                אני מאמין כי ליווי משפטי איכותי מתחיל בהבנה עמוקה של צרכי הלקוח ומסתיים בתוצאה המדויקת ביותר עבורו.
              </p>
              <p className="text-lg text-muted-foreground mb-8 leading-relaxed">
                כעורך דין עצמאי, אני מעניק לכל לקוח יחס אישי וזמינות גבוהה, תוך שימוש בניסיון שצברתי בליווי פרויקטים מורכבים של התחדשות עירונית ועסקאות נדל"ן רחבות היקף. עבורי, כל תיק הוא עולם ומלואו הדורש תכנון אסטרטגי קפדני.
              </p>
              <div className="grid grid-cols-2 gap-8">
                <div className="flex items-center gap-3">
                  <Handshake className="text-primary w-5 h-5" />
                  <span className="font-medium">ליווי אישי צמוד</span>
                </div>
                <div className="flex items-center gap-3">
                  <ShieldCheck className="text-primary w-5 h-5" />
                  <span className="font-medium">אמינות ושקיפות</span>
                </div>
              </div>
            </motion.div>
            
            <div className="relative">
              <div className="aspect-square rounded-full border-2 border-primary/20 p-4">
                <div className="w-full h-full rounded-full overflow-hidden grayscale hover:grayscale-0 transition-all duration-700">
                  <img 
                    src={siteSettings.aboutImageUrl} 
                    alt="רועי כהן" 
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>
              </div>
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] border border-primary/10 rounded-full -z-10 animate-pulse" />
            </div>
          </div>
        </div>
      </section>

      {/* Blog Preview Section */}
      <section id="blog" className="py-24 bg-secondary/10">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-6">
            <div>
              <h2 className="text-4xl font-bold mb-4 font-serif">הבלוג המשפטי</h2>
              <p className="text-muted-foreground text-lg">עדכונים, מאמרים וטיפים מעולם הנדל"ן והמשפט.</p>
            </div>
            <Button 
              variant="outline" 
              className="border-primary/30 group"
              asChild
            >
              <Link to="/blog">
                לכל המאמרים
                <ChevronLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
              </Link>
            </Button>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {latestPosts.length > 0 ? latestPosts.map((post) => (
              <motion.div
                key={post.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
              >
                <Link to={`/post/${post.id}`}>
                  <Card className="bg-background border-border/40 overflow-hidden group cursor-pointer h-full flex flex-col">
                    <div className="aspect-video overflow-hidden">
                      <img 
                        src={post.imageUrl || `https://picsum.photos/seed/${post.id}/600/400`} 
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        alt={post.title}
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <CardHeader>
                      <div className="text-xs text-primary font-bold uppercase tracking-wider mb-2">{post.category}</div>
                      <CardTitle className="text-xl group-hover:text-primary transition-colors font-serif">{post.title}</CardTitle>
                    </CardHeader>
                    <CardContent className="flex-grow">
                      <p className="text-muted-foreground line-clamp-3 text-sm leading-relaxed">
                        {post.content}
                      </p>
                      <div className="mt-6 flex items-center gap-2 text-primary text-sm font-bold">
                        קרא עוד
                        <ChevronLeft className="w-4 h-4" />
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              </motion.div>
            )) : (
              [1, 2, 3].map((i) => (
                <Card key={i} className="bg-background border-border/40 overflow-hidden group cursor-pointer opacity-50">
                  <div className="aspect-video bg-secondary animate-pulse" />
                  <CardHeader>
                    <div className="h-4 w-20 bg-secondary animate-pulse mb-2" />
                    <div className="h-6 w-full bg-secondary animate-pulse" />
                  </CardHeader>
                </Card>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-24 bg-secondary/30 relative overflow-hidden">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            <div className="grid md:grid-cols-2 gap-16">
              <div>
                <h2 className="text-4xl font-bold mb-6 font-serif">צרו קשר</h2>
                <p className="text-lg text-muted-foreground mb-10 leading-relaxed">
                  אשמח לעמוד לרשותכם לכל שאלה או התייעצות משפטית. השאירו פרטים ואחזור אליכם בהקדם האפשרי.
                </p>
                
                <div className="space-y-8">
                  <div className="flex items-center gap-5 group">
                    <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center group-hover:bg-primary group-hover:text-primary-foreground transition-all duration-300">
                      <Phone className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground uppercase tracking-widest mb-1">טלפון</p>
                      <p className="text-xl font-bold">{siteSettings.phone}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-5 group">
                    <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center group-hover:bg-primary group-hover:text-primary-foreground transition-all duration-300">
                      <Mail className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground uppercase tracking-widest mb-1">אימייל</p>
                      <p className="text-xl font-bold">{siteSettings.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-5 group">
                    <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center group-hover:bg-primary group-hover:text-primary-foreground transition-all duration-300">
                      <MapPin className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground uppercase tracking-widest mb-1">משרד</p>
                      <p className="text-xl font-bold">{siteSettings.address}</p>
                    </div>
                  </div>
                </div>
              </div>
              
              <Card className="bg-background border-border shadow-2xl relative">
                <div className="absolute top-0 left-0 w-full h-1 bg-primary" />
                <CardContent className="pt-10 p-8">
                  {contactSuccess ? (
                    <div className="text-center py-12 space-y-4">
                      <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto">
                        <ShieldCheck className="w-8 h-8" />
                      </div>
                      <h3 className="text-2xl font-bold">הודעתך נשלחה בהצלחה!</h3>
                      <p className="text-muted-foreground">תודה על פנייתך, אחזור אליך בהקדם האפשרי.</p>
                      <Button variant="outline" onClick={() => setContactSuccess(false)}>שלח הודעה נוספת</Button>
                    </div>
                  ) : (
                    <form onSubmit={handleContactSubmit} className="space-y-6">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        <div className="space-y-2">
                          <label className="text-sm font-bold">שם מלא</label>
                          <Input name="name" required placeholder="ישראל ישראלי" className="bg-secondary/30 h-12 border-border/50 focus:border-primary" />
                        </div>
                        <div className="space-y-2">
                          <label className="text-sm font-bold">טלפון</label>
                          <Input name="phone" required placeholder="050-0000000" className="bg-secondary/30 h-12 border-border/50 focus:border-primary" />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-bold">אימייל</label>
                        <Input name="email" type="email" required placeholder="email@example.com" className="bg-secondary/30 h-12 border-border/50 focus:border-primary" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-bold">נושא הפנייה</label>
                        <Input name="subject" placeholder="למשל: ייצוג בעסקת מכר" className="bg-secondary/30 h-12 border-border/50 focus:border-primary" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-bold">הודעה</label>
                        <Textarea name="message" required placeholder="כיצד אוכל לעזור?" className="bg-secondary/30 min-h-[150px] border-border/50 focus:border-primary resize-none" />
                      </div>
                      <Button 
                        type="submit" 
                        disabled={isSubmittingContact}
                        className="w-full gold-bg text-primary-foreground font-bold h-14 text-lg shadow-lg shadow-primary/20 hover:scale-[1.02] transition-transform"
                      >
                        {isSubmittingContact ? "שולח..." : "שליחת הודעה"}
                      </Button>
                    </form>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
