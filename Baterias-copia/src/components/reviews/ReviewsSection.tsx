import React from 'react';
import { motion } from 'framer-motion';
import { Star, ExternalLink } from 'lucide-react';

const GOOGLE_REVIEWS_URL = 'https://www.google.com/search?q=generadores+las+red&oq=generadores+las+red&gs_lcrp=EgZjaHJvbWUyBggAEEUYOTIICAEQABgWGB4yCAgCEAAYFhgeMgoIAxAAGIAEGKIEMgcIBBAAGO8FMgcIBRAAGO8FMgoIBhAAGIAEGKIE0gEJNDU1OWowajE1qAIIsAIB8QVfD-qS1hB02_EFXw_qktYQdNs&sourceid=chrome&source=chrome.rb&ie=UTF-8';

const ReviewsSection: React.FC = () => {
  return (
    <section id="reseñas" className="py-24 bg-white overflow-hidden">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="bg-gradient-to-br from-slate-50 to-blue-50/50 rounded-3xl p-8 md:p-14 border border-slate-200/60 shadow-xl shadow-blue-900/5 text-center flex flex-col items-center"
        >
          {/* Header Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-50 border border-amber-200 mb-8">
            <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
            <span className="text-amber-700 font-bold text-xs uppercase tracking-widest">Google Reviews</span>
          </div>

          <h2 className="text-4xl md:text-5xl font-black text-[#0b1c44] mb-6 tracking-tight max-w-2xl">
            Tu opinión nos impulsa a seguir mejorando.
          </h2>
          
          <p className="text-slate-500 text-lg leading-relaxed font-medium max-w-2xl mb-10">
            Déjanos tu reseña sobre GENERADORES GENERAC - EKO, Ceretti 2241 PB 3, C1431 Cdad. Autónoma de Buenos Aires, Argentina.
          </p>

          {/* 5 Stars */}
          <div className="flex gap-1.5 mb-10">
            {[1, 2, 3, 4, 5].map((_, i) => (
              <Star key={i} className="w-8 h-8 md:w-10 md:h-10 text-amber-400 fill-amber-400 drop-shadow-sm" />
            ))}
          </div>

          {/* CTA Google */}
          <a
            href={GOOGLE_REVIEWS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-3 px-8 py-5 rounded-2xl bg-white border-2 border-slate-200 hover:border-blue-300 hover:bg-blue-50 text-slate-700 font-black text-base transition-all hover:shadow-xl hover:shadow-blue-900/10 hover:-translate-y-1"
          >
            <img
              src="https://upload.wikimedia.org/wikipedia/commons/2/2f/Google_2015_logo.svg"
              alt="Google"
              className="h-6"
            />
            Dejanos tu opinión en Google
            <ExternalLink className="w-5 h-5 text-slate-400 ml-1" />
          </a>
        </motion.div>

      </div>
    </section>
  );
};

export default ReviewsSection;
