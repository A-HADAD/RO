import * as React from "react";
import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { ChevronRight, Calendar, User, Tag, ArrowRight } from "lucide-react";
import { Button } from "@/src/components/ui/button";
import { Separator } from "@/src/components/ui/separator";
import { motion } from "motion/react";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/src/lib/firebase";

export default function Post() {
  const { id } = useParams();
  const [post, setPost] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPost();
    window.scrollTo(0, 0);
  }, [id]);

  const fetchPost = async () => {
    if (!id) return;
    try {
      const docRef = doc(db, "posts", id);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        setPost({ id: docSnap.id, ...docSnap.data() });
      }
    } catch (error) {
      console.error("Error fetching post", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4 text-center">
        <h1 className="text-4xl font-bold mb-4 font-serif">המאמר לא נמצא</h1>
        <p className="text-muted-foreground mb-8">מצטערים, אך המאמר שחיפשת אינו קיים או שהוסר.</p>
        <Button asChild className="gold-bg text-primary-foreground">
          <Link to="/blog">חזרה לבלוג</Link>
        </Button>
      </div>
    );
  }

  return (
    <main className="pt-32 pb-24">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
          {/* Breadcrumbs */}
          <nav className="flex items-center gap-2 text-sm text-muted-foreground mb-8">
            <Link to="/" className="hover:text-primary transition-colors">בית</Link>
            <ChevronRight className="w-4 h-4" />
            <Link to="/blog" className="hover:text-primary transition-colors">בלוג</Link>
            <ChevronRight className="w-4 h-4" />
            <span className="text-foreground font-medium line-clamp-1">{post.title}</span>
          </nav>

          <motion.article
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="mb-8">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold mb-6">
                <Tag className="w-3 h-3" />
                {post.category}
              </div>
              <h1 className="text-4xl md:text-6xl font-bold mb-6 font-serif leading-tight">
                {post.title}
              </h1>
              
              <div className="flex flex-wrap items-center gap-6 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  {post.createdAt?.toDate ? post.createdAt.toDate().toLocaleDateString('he-IL') : new Date(post.createdAt).toLocaleDateString('he-IL')}
                </div>
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4" />
                  עו"ד רועי כהן
                </div>
              </div>
            </div>

            <div className="aspect-video rounded-3xl overflow-hidden mb-12 border border-border/40 shadow-xl">
              <img 
                src={post.imageUrl || `https://picsum.photos/seed/${post.id}/1200/800`} 
                alt={post.title} 
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>

            <div className="prose prose-lg max-w-none prose-primary rtl">
              <div className="text-xl leading-relaxed text-foreground/90 whitespace-pre-wrap font-serif">
                {post.content}
              </div>
            </div>

            <Separator className="my-16" />

            <div className="bg-secondary/30 p-8 md:p-12 rounded-3xl border border-border/40">
              <div className="grid md:grid-cols-2 gap-8 items-center">
                <div>
                  <h3 className="text-2xl font-bold mb-4 font-serif">זקוקים לייעוץ משפטי בנושא?</h3>
                  <p className="text-muted-foreground mb-6">
                    אני כאן כדי לעזור לכם לנווט במורכבות המשפטית ולהגן על הזכויות שלכם.
                  </p>
                  <Button asChild className="gold-bg text-primary-foreground h-12 px-8 font-bold">
                    <Link to="/#contact">צרו קשר עכשיו</Link>
                  </Button>
                </div>
                <div className="hidden md:block">
                  <div className="w-32 h-32 rounded-full overflow-hidden mx-auto border-4 border-white shadow-lg">
                    <img 
                      src="https://ais-dev-vhzpch4awftgf6ixprqi54-316151566381.europe-west1.run.app/image_0.png" 
                      alt="רועי כהן" 
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-12 flex justify-center">
              <Button variant="ghost" asChild className="group">
                <Link to="/blog" className="flex items-center gap-2">
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  חזרה לכל המאמרים
                </Link>
              </Button>
            </div>
          </motion.article>
        </div>
      </div>
    </main>
  );
}
