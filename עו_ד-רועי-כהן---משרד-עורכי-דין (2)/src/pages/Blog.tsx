import * as React from "react";
import { useState, useEffect } from "react";
import { ChevronLeft, Search } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/src/components/ui/card";
import { Input } from "@/src/components/ui/input";
import { motion } from "motion/react";
import { Link } from "react-router-dom";
import { collection, query, orderBy, getDocs } from "firebase/firestore";
import { db } from "@/src/lib/firebase";

export default function Blog() {
  const [posts, setPosts] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetchPosts();
    window.scrollTo(0, 0);
  }, []);

  const fetchPosts = async () => {
    try {
      const q = query(collection(db, "posts"), orderBy("createdAt", "desc"));
      const snapshot = await getDocs(q);
      setPosts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    } catch (error) {
      console.error("Error fetching posts", error);
    }
  };

  const filteredPosts = posts.filter(post => 
    post.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    post.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
    post.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <main className="pt-32 pb-24 min-h-screen bg-secondary/10">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto mb-16 text-center">
          <h1 className="text-4xl md:text-6xl font-bold mb-6 font-serif">הבלוג המשפטי</h1>
          <p className="text-xl text-muted-foreground mb-10">
            כל המאמרים, העדכונים והמדריכים המקצועיים בעולם הנדל"ן והמשפט תחת קורת גג אחת.
          </p>
          
          <div className="relative max-w-xl mx-auto">
            <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5" />
            <Input 
              placeholder="חפש מאמרים..." 
              className="h-14 pr-12 text-lg bg-background border-primary/20 focus:border-primary shadow-lg"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredPosts.length > 0 ? filteredPosts.map((post) => (
            <motion.div
              key={post.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <Link to={`/post/${post.id}`}>
                <div className="bg-background border border-border/40 rounded-2xl overflow-hidden group cursor-pointer h-full flex flex-col shadow-sm hover:shadow-xl transition-all duration-300">
                  <div className="aspect-video overflow-hidden">
                    <img 
                      src={post.imageUrl || `https://picsum.photos/seed/${post.id}/600/400`} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      alt={post.title}
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div className="p-6 flex-grow flex flex-col">
                    <div className="text-xs text-primary font-bold uppercase tracking-wider mb-2">{post.category}</div>
                    <h3 className="text-xl font-bold group-hover:text-primary transition-colors font-serif mb-4">{post.title}</h3>
                    <p className="text-muted-foreground line-clamp-3 text-sm leading-relaxed mb-6">
                      {post.content}
                    </p>
                    <div className="mt-auto flex items-center gap-2 text-primary text-sm font-bold">
                      קרא עוד
                      <ChevronLeft className="w-4 h-4" />
                    </div>
                  </div>
                </div>
              </Link>
            </motion.div>
          )) : (
            <div className="col-span-full text-center py-20 text-muted-foreground">
              לא נמצאו מאמרים התואמים את החיפוש שלך.
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
