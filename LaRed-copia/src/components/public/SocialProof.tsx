import React from 'react';
import { motion } from 'framer-motion';
import { Star } from 'lucide-react';

const GOOGLE_REVIEW_LINK = "https://www.google.com/search?q=generadores+la+red&oq=gener&gs_lcrp=EgZjaHJvbWUqBggDEEUYOzIGCAAQRRg8MgYIARBFGDkyCAgCEEUYJxg7MgYIAxBFGDsyBggEEEUYPDIGCAUQRRg8MgYIBhBFGDwyBggHEEUYPNIBCDY3ODJqMGo3qAIAsAIA&sourceid=chrome&source=chrome.ob&ie=UTF-8#lrd=0x95bcb644ab9c6bbf:0xf755fc934045ea99,3";

// Use actual Instagram Post IDs provided by user
const IG_POST_IDS = [
  "DcZZAzkhegM",
  "DTwPY-YDn48",
  "Cs4yh06Ala3"
];

export const SocialProof = () => {
  return (
    <section className="py-24 px-4 sm:px-6 bg-white border-t border-slate-100">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="font-display font-bold text-4xl lg:text-5xl text-slate-900">
            Conocé nuestros trabajos
          </h2>
        </motion.div>

        {/* Instagram Iframes Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          {IG_POST_IDS.map((postId, i) => (
            <motion.div
              key={postId}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="bg-white rounded-2xl overflow-hidden shadow-sm border border-slate-200"
            >
              <iframe
                src={`https://www.instagram.com/p/${postId}/embed`}
                width="100%"
                height="450"
                frameBorder="0"
                scrolling="no"

                allow="encrypted-media"
                title={`Instagram post ${postId}`}
                className="w-full"
              ></iframe>
            </motion.div>
          ))}
        </div>

        {/* Google Reviews CTA */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="bg-slate-50 border border-slate-200 rounded-3xl p-8 md:p-10 flex flex-col md:flex-row items-center justify-between gap-8 text-center md:text-left shadow-sm hover:shadow-md transition-shadow"
        >
          <div>
            <div className="flex justify-center md:justify-start gap-1 mb-4">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star key={star} className="w-6 h-6 text-yellow-400 fill-yellow-400" />
              ))}
            </div>
            <h3 className="font-display font-bold text-2xl lg:text-3xl text-slate-900 mb-2">
              ¿Ya confiaste en La Red Generadores?
            </h3>
            <p className="text-slate-600 text-lg">
              Ayudanos a seguir creciendo dejando tu opinión en Google.
            </p>
          </div>

          <a
            href={GOOGLE_REVIEW_LINK}
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 bg-white border-2 border-slate-200 hover:border-slate-300 text-slate-900 font-bold px-8 py-4 rounded-xl shadow-sm hover:shadow-md transition-all flex items-center justify-center gap-3"
          >
            <div className="w-6 h-6 flex items-center justify-center bg-blue-600 text-white rounded-full font-bold text-sm">G</div>
            Dejar opinión en Google
          </a>
        </motion.div>
      </div>
    </section>
  );
};
